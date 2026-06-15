-- Migration: add layout, banner, thumbnail to posts
-- Created: 2026-06-14

ALTER TABLE posts ADD COLUMN layout TEXT NOT NULL DEFAULT 'default';
ALTER TABLE posts ADD COLUMN banner_url TEXT;
ALTER TABLE posts ADD COLUMN thumbnail_url TEXT;
