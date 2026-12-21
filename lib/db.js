import mysql from "mysql2/promise";


const cache = (globalThis.__mysqlCache ??= { pool: null });
let schemaReady = false;

export function getPool() {
  try{
  if (!cache.pool) {
    cache.pool = mysql.createPool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      //  ssl: process.env.SSL === false ? {} : {
      //  minVersion: 'TLSv1.2',
      //  rejectUnauthorized: true,
      //  },
      waitForConnections: true,
      connectionLimit: 10,
    });
  }
}catch(error){
  console.log(error.message);
}
  return cache.pool;
}

// Runs a parameterised query and returns the rows (or the INSERT result).
export async function query(sql, params = []) {
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

const CREATE_USERS = `
CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  email VARCHAR(254) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_CONTACT_MESSAGES = `
CREATE TABLE IF NOT EXISTS contactMessages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NULL,
  phone VARCHAR(32) NULL,
  subject VARCHAR(100) NOT NULL,
  message TEXT NOT NULL,
  user_id INT UNSIGNED NULL,
  status ENUM('new', 'read', 'replied') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_contact_messages_user (user_id),
  KEY idx_contact_messages_status (status),
  CONSTRAINT fk_contact_messages_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_BUSINESS_SERVICE_INQUIRIES = `
CREATE TABLE IF NOT EXISTS business_service_inquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  business_status ENUM('existing', 'startup') NOT NULL,
  existing_business_name VARCHAR(150) NULL,
  years_in_operation VARCHAR(32) NULL,
  business_category VARCHAR(64) NULL,
  startup_name VARCHAR(150) NULL,
  target_sector VARCHAR(100) NULL,
  startup_guidance VARCHAR(100) NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  location VARCHAR(150) NOT NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_business_service_inquiries_email (email),
  KEY idx_business_service_inquiries_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_EDUCATION_SERVICE_INQUIRIES = `
CREATE TABLE IF NOT EXISTS education_service_inquiries (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  requested_service VARCHAR(100) NOT NULL,
  current_education_level VARCHAR(80) NOT NULL,
  applying_for VARCHAR(80) NOT NULL,
  preferred_destination VARCHAR(100) NULL,
  target_timeline VARCHAR(80) NULL,
  documents JSON NOT NULL,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  city_district VARCHAR(100) NOT NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_education_service_inquiries_email (email),
  KEY idx_education_service_inquiries_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_USER_AGREEMENTS = `
CREATE TABLE IF NOT EXISTS user_agreements (
  user_id INT UNSIGNED NOT NULL,
  agreement_text VARCHAR(255) NOT NULL,
  accepted_at DATETIME(3) NOT NULL,
  PRIMARY KEY (user_id),
  CONSTRAINT fk_user_agreements_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;


const CREATE_CATEGORIES = `
CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL,
  description TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_PRODUCTS = `
CREATE TABLE IF NOT EXISTS products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(200) NOT NULL,
  slug VARCHAR(220) NOT NULL,
  category_id INT UNSIGNED NULL,
  category_slug VARCHAR(140) NULL,
  summary TEXT NULL,
  description LONGTEXT NULL,
  thumbnail VARCHAR(500) NULL,
  status ENUM('draft', 'published') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_products_slug (slug),
  KEY idx_products_category (category_id),
  KEY idx_products_status (status),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_ARTICLES = `
CREATE TABLE IF NOT EXISTS articles (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  kind ENUM('blog', 'news') NOT NULL,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  summary TEXT NULL,
  author VARCHAR(120) NULL,
  category VARCHAR(120) NULL,
  thumbnail VARCHAR(500) NULL,
  content_json LONGTEXT NULL,
  seo_title VARCHAR(255) NULL,
  seo_description VARCHAR(500) NULL,
  seo_image VARCHAR(500) NULL,
  status ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
  published_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_articles_kind_slug (kind, slug),
  KEY idx_articles_listing (kind, status, published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_MEDIA = `
CREATE TABLE IF NOT EXISTS media (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  path VARCHAR(500) NOT NULL,
  type ENUM('blog', 'news', 'product', 'thumbnail') NOT NULL DEFAULT 'blog',
  mime VARCHAR(100) NOT NULL,
  size INT UNSIGNED NOT NULL DEFAULT 0,
  width INT UNSIGNED NULL,
  height INT UNSIGNED NULL,
  sha256 CHAR(64) NOT NULL,
  uploaded_by INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_media_type (type),
  UNIQUE KEY uq_media_sha_type (sha256, type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_BLOG_LIKES = `
CREATE TABLE IF NOT EXISTS blog_likes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  article_id INT UNSIGNED NOT NULL,
  visitor VARCHAR(190) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_blog_likes (article_id, visitor),
  KEY idx_blog_likes_article (article_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_BLOG_COMMENTS = `
CREATE TABLE IF NOT EXISTS blog_comments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  article_id INT UNSIGNED NOT NULL,
  author VARCHAR(100) NOT NULL,
  body TEXT NOT NULL,
  status ENUM('pending', 'approved') NOT NULL DEFAULT 'pending',
  user_id INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_blog_comments_article (article_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_BLOG_SHARES = `
CREATE TABLE IF NOT EXISTS blog_shares (
  article_id INT UNSIGNED NOT NULL,
  total INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (article_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

const CREATE_SERVICE_BANNERS = `
CREATE TABLE IF NOT EXISTS service_banners (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  image VARCHAR(600) NOT NULL,
  button_text VARCHAR(60) NOT NULL DEFAULT 'Contact Us',
  status ENUM('draft', 'published') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_service_banners_status (status, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;

// file in sql/schema.sql for manual import (phpMyAdmin).
export async function ensureSchema() {
  if (schemaReady) return;

  const pool = getPool();
  await pool.query(CREATE_USERS);
  await pool.query(CREATE_CONTACT_MESSAGES);
  await pool.query(CREATE_BUSINESS_SERVICE_INQUIRIES);
  await pool.query(CREATE_EDUCATION_SERVICE_INQUIRIES);
  await pool.query(CREATE_USER_AGREEMENTS);
  await pool.query(CREATE_CATEGORIES);
  await pool.query(CREATE_PRODUCTS);
  await pool.query(CREATE_ARTICLES);
  await pool.query(CREATE_MEDIA);
  await pool.query(CREATE_BLOG_LIKES);
  await pool.query(CREATE_BLOG_COMMENTS);
  await pool.query(CREATE_BLOG_SHARES);
  await pool.query(CREATE_SERVICE_BANNERS);
  schemaReady = true;
}

// Same name the routes used with MongoDB, so call sites barely change:
// await connectDB() before touching the database.
export async function connectDB() {
  await ensureSchema();
}


