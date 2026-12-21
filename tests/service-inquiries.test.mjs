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

const validBusiness = {
  type: "business",
  businessStatus: "existing",
  existingName: "Indus Traders",
  yearsOperating: "1-3",
  existingCategory: "retail",
  name: "Test User",
  email: "test@example.com",
  phone: "+92 300 1234567",
  location: "Khairpur",
  notes: "",
};

const validEducation = {
  type: "education",
  educationService: "Education Consultancy",
  educationLevel: "Intermediate / A-Level",
  applyingFor: "Undergraduate",
  destination: "China",
  timeline: "Within 6 months",
  documents: ["CV / Resume"],
  name: "Test Student",
  email: "student@example.com",
  phone: "+92 300 1234567",
  city: "Khairpur Mirs",
  notes: "",
};

test("service inquiry validators accept both form shapes and reject invalid options", () => {
  assert.deepEqual(validators.validateBusinessServiceInquiry(validBusiness), {});
  assert.deepEqual(validators.validateEducationServiceInquiry(validEducation), {});

  assert.ok(validators.validateBusinessServiceInquiry({
    ...validBusiness,
    businessStatus: "startup",
    existingName: "",
    startupSector: "not-a-sector",
  }).startupSector);
  assert.ok(validators.validateEducationServiceInquiry({
    ...validEducation,
    documents: ["unrecognized document"],
  }).documents);
});

test("service inquiry API saves each valid request through its dedicated model", async () => {
  const saved = [];
  let connectionCount = 0;
  const validatorsModule = validators;
  const route = await loadModule("app/api/service-inquiries/route.js", {
    "@/lib/db": { connectDB: async () => { connectionCount += 1; } },
    "@/lib/http": {
      fail: (message, status, extra) => ({ data: { message, ...extra }, status }),
      json: (data, status = 200) => ({ data, status }),
      readJson: async (request) => request.body,
      serverError: () => ({ status: 500 }),
      tooMany: () => ({ status: 429 }),
    },
    "@/lib/rateLimit": { rateLimit: () => ({ ok: true }) },
    "@/lib/validators": validatorsModule,
    "@/models/ServiceInquiry": {
      createBusinessServiceInquiry: async (inquiry) => saved.push(["business", inquiry]),
      createEducationServiceInquiry: async (inquiry) => saved.push(["education", inquiry]),
    },
  });

  const businessResponse = await route.POST({ body: validBusiness });
  const educationResponse = await route.POST({ body: validEducation });

  assert.equal(businessResponse.status, 201);
  assert.equal(educationResponse.status, 201);
  assert.equal(connectionCount, 2);
  assert.deepEqual(saved, [
    ["business", validBusiness],
    ["education", validEducation],
  ]);
});

test("service inquiry models insert structured fields into their dedicated tables", async () => {
  const inserts = [];
  const model = await loadModule("models/ServiceInquiry.js", {
    "@/lib/db": {
      query: async (sql, params) => { inserts.push({ sql, params }); },
    },
  });

  await model.createBusinessServiceInquiry(validBusiness);
  await model.createEducationServiceInquiry(validEducation);

  assert.match(inserts[0].sql, /INSERT INTO business_service_inquiries/);
  assert.deepEqual(inserts[0].params, [
    "existing", "Indus Traders", "1-3", "retail", null, null, null,
    "Test User", "test@example.com", "+92 300 1234567", "Khairpur", null,
  ]);
  assert.match(inserts[1].sql, /INSERT INTO education_service_inquiries/);
  assert.equal(inserts[1].params[5], JSON.stringify(["CV / Resume"]));
  assert.deepEqual(inserts[1].params.slice(6), [
    "Test Student", "student@example.com", "+92 300 1234567", "Khairpur Mirs", null,
  ]);
});
