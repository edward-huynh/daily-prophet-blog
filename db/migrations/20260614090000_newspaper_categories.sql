-- Migration: add categories and post relations
-- Created: 2026-06-14

CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT
);

-- Add new columns to posts
ALTER TABLE posts ADD COLUMN category_id INTEGER REFERENCES categories(id);
ALTER TABLE posts ADD COLUMN excerpt TEXT;

-- Seed categories
INSERT OR IGNORE INTO categories (name, slug, description) VALUES
  ('Product Updates', 'product-updates', 'New features and product announcements'),
  ('Engineering', 'engineering', 'Technical deep-dives and engineering stories'),
  ('Design', 'design', 'Design process, decisions, and inspiration'),
  ('Company', 'company', 'Team news, culture, and behind-the-scenes');
