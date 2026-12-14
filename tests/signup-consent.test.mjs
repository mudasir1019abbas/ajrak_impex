import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { SourceTextModule, SyntheticModule } from "node:vm";

async function loadModule(path, dependencies = {}) {
  const source = await readFile(new URL(`../${path}`, import.meta.url), "utf8");
  const sourceModule = new SourceTextModule(source);
  await sourceModule.link((specifier) => {
    assert.ok(Object.hasOwn(dependencies, specifier), `Unexpected dependency: ${specifier}`);
    const exports = dependencies[specifier];
    return new SyntheticModule(Object.keys(exports), function () {
      for (const [name, value] of Object.entries(exports)) this.setExport(name, value);
    });
  });
  await sourceModule.evaluate();
  return sourceModule.namespace;
}

const validators = await loadModule("lib/validators.js");
const validSignup = { name: "Test User", email: "test@example.com", password: "Password123!" };
const invalidAgreements = [undefined, false, null, 0, 1, "true", "false", {}, []];

test("signup requires literal true; login validation is unchanged", () => {
  for (const agree of invalidAgreements) {
    assert.ok(validators.validateRegister({ ...validSignup, agree }).agree);
  }
  assert.deepEqual(validators.validateRegister({ ...validSignup, agree: true }), {});
  assert.deepEqual(validators.validateLogin(validSignup), {});
  assert.ok(validators.validateRegister({ ...validSignup, password: "short", agree: true }).password);
});

async function loadRegister(overrides = {}) {
  return loadModule("app/api/auth/register/route.js", {
    bcryptjs: { default: { hash: async () => "password-hash" } },
    "@/lib/db": { connectDB: async () => {}, ...overrides.db },
    "@/lib/session": { createSession: async () => {}, ...overrides.session },
    "@/lib/http": {
      readJson: async (request) => request.body,
      json: (data, status = 200) => ({ data, status }),
      fail: (message, status, extra) => ({ data: { message, ...extra }, status }),
      serverError: () => ({ status: 500 }),
      tooMany: () => ({ status: 429 }),
    },
    "@/lib/rateLimit": { rateLimit: () => ({ ok: true }) },
    "@/lib/validators": { validateRegister: validators.validateRegister },
    "@/models/User": {
      userExistsByEmail: async () => false,
      createUser: async () => ({ id: 42 }),
      toPublicUser: (user) => user,
      ...overrides.user,
    },
  });
}

test("register API rejects invalid acceptance before any database call", async () => {
  const register = await loadRegister({
    db: { connectDB: async () => assert.fail("Database must not be accessed") },
    user: { createUser: async () => assert.fail("Account must not be created") },
  });
  for (const agree of invalidAgreements) {
    const response = await register.POST({ body: { ...validSignup, agree } });
    assert.equal(response.status, 422);
    assert.ok(response.data.errors.agree);
  }
});

test("register passes acceptance, normalizes identity, and keeps session behavior", async () => {
  let details;
  let sessionUser;
  const register = await loadRegister({
    user: { createUser: async (value) => { details = value; return { id: 42 }; } },
    session: { createSession: async (id) => { sessionUser = id; } },
  });
  const response = await register.POST({
    body: { ...validSignup, name: " Test User ", email: "TEST@example.com", agree: true },
  });
  assert.equal(response.status, 201);
  assert.deepEqual(details, {
    name: "Test User", email: "test@example.com", passwordHash: "password-hash", agree: true,
  });
  assert.equal(sessionUser, 42);
});

async function loadUserModel({ failAgreement = false } = {}) {
  const calls = [];
  const connection = {
    beginTransaction: async () => { calls.push("begin"); },
    execute: async (sql, params) => {
      calls.push({ sql, params });
      if (sql.startsWith("INSERT INTO user_agreements")) {
        if (failAgreement) throw new Error("Agreement insert failed");
        return [{ affectedRows: 1 }];
      }
      if (sql.startsWith("INSERT INTO users")) return [{ insertId: 42 }];
      return [[{ id: 42, name: validSignup.name, email: validSignup.email }]];
    },
    commit: async () => { calls.push("commit"); },
    rollback: async () => { calls.push("rollback"); },
    release: () => { calls.push("release"); },
  };
  const model = await loadModule("models/User.js", {
    "@/lib/db": {
      getPool: () => ({ getConnection: async () => { calls.push("connection"); return connection; } }),
      query: async () => assert.fail("Signup should use its transaction connection"),
    },
    "@/lib/adminConfig": { isAdminUserId: () => false },
    "@/lib/validators": { SIGNUP_AGREEMENT_TEXT: validators.SIGNUP_AGREEMENT_TEXT },
  });
  return { model, calls };
}

test("user and server-owned acceptance record commit together", async () => {
  const { model, calls } = await loadUserModel();
  const user = await model.createUser({ ...validSignup, passwordHash: "hash", agree: true });
  assert.equal(user.id, 42);
  assert.equal(calls[0], "connection");
  assert.equal(calls[1], "begin");
  assert.match(calls[2].sql, /^INSERT INTO users /);
  assert.deepEqual(calls[2].params, [validSignup.name, validSignup.email, "hash"]);
  assert.match(calls[3].sql, /^INSERT INTO user_agreements /);
  assert.match(calls[3].sql, /UTC_TIMESTAMP\(3\)/);
  assert.deepEqual(calls[3].params, [42, validators.SIGNUP_AGREEMENT_TEXT]);
  assert.match(calls[4].sql, /^SELECT /);
  assert.deepEqual(calls.slice(-2), ["commit", "release"]);
  assert.equal(calls.includes("rollback"), false);
  assert.deepEqual(Object.keys(model.toPublicUser(user)), ["id", "name", "email", "isAdmin"]);
});

test("failed agreement insert rolls back account creation and releases connection", async () => {
  const { model, calls } = await loadUserModel({ failAgreement: true });
  await assert.rejects(
    model.createUser({ ...validSignup, passwordHash: "hash", agree: true }),
    /Agreement insert failed/,
  );
  assert.deepEqual(calls.slice(-2), ["rollback", "release"]);
  assert.equal(calls.includes("commit"), false);
});

test("user model rejects missing acceptance without opening a connection", async () => {
  const { model, calls } = await loadUserModel();
  for (const agree of invalidAgreements) {
    await assert.rejects(
      model.createUser({ ...validSignup, passwordHash: "hash", agree }),
      /Please accept the terms and privacy policy/,
    );
  }
  assert.deepEqual(calls, []);
});

test("agreement schema is idempotent and does not alter existing users", async () => {
  const previousCache = globalThis.__mysqlCache;
  const statements = [];
  globalThis.__mysqlCache = { pool: { query: async (sql) => { statements.push(sql); } } };
  try {
    const db = await loadModule("lib/db.js", {
      "mysql2/promise": { default: { createPool: () => assert.fail("Never connect to a real database") } },
    });
    await db.connectDB();
    assert.equal(statements.length, 3);
    await db.connectDB();
    await db.connectDB();
    assert.equal(statements.length, 3);
    assert.match(statements[2], /CREATE TABLE IF NOT EXISTS user_agreements/);
    assert.match(statements[2], /accepted_at DATETIME\(3\) NOT NULL/);
    assert.match(statements[2], /ON DELETE CASCADE/);
    assert.equal(statements.some((sql) => /ALTER TABLE|UPDATE users/.test(sql)), false);
  } finally {
    if (previousCache === undefined) Reflect.deleteProperty(globalThis, "__mysqlCache");
    else globalThis.__mysqlCache = previousCache;
  }
});
