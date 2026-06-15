import { sqliteTable, text, integer } from 'void/schema-d1';
import { sql } from 'void/db';

export const categories = sqliteTable('categories', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
});

export const posts = sqliteTable('posts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  slug: text('slug').notNull().unique(),
  content: text('content').notNull(),
  categoryId: integer('category_id').references(() => categories.id),
  excerpt: text('excerpt'),
  layout: text('layout').notNull().default('default'),
  bannerUrl: text('banner_url'),
  thumbnailUrl: text('thumbnail_url'),
  published: integer('published').notNull().default(0),
  createdAt: text('created_at').notNull().default(sql`(datetime('now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(datetime('now'))`),
});
