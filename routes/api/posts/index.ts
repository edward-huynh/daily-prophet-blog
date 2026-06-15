import { defineHandler } from 'void';
import { db, eq, desc, and } from 'void/db';
import { posts, categories } from '@schema';
import * as v from 'valibot';

const createPostSchema = v.object({
  title: v.pipe(v.string(), v.minLength(1)),
  slug: v.pipe(v.string(), v.minLength(1)),
  content: v.pipe(v.string(), v.minLength(1)),
  categoryId: v.optional(v.nullable(v.number())),
  excerpt: v.optional(v.nullable(v.string())),
  layout: v.optional(v.string(), 'default'),
  bannerUrl: v.optional(v.nullable(v.string())),
  thumbnailUrl: v.optional(v.nullable(v.string())),
  published: v.optional(v.number(), 0),
});

export const GET = defineHandler(async (c) => {
  const categorySlug = c.req.query('category');

  let query = db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      excerpt: posts.excerpt,
      layout: posts.layout,
      bannerUrl: posts.bannerUrl,
      thumbnailUrl: posts.thumbnailUrl,
      published: posts.published,
      createdAt: posts.createdAt,
      category: {
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
      },
    })
    .from(posts)
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(
      categorySlug
        ? and(eq(posts.published, 1), eq(categories.slug, categorySlug))
        : eq(posts.published, 1)
    )
    .orderBy(desc(posts.createdAt));

  const allPosts = await query;
  return allPosts;
});

export const POST = defineHandler.withValidator({
  body: createPostSchema,
})(async (c, { body }) => {
  const now = new Date().toISOString();
  const [created] = await db
    .insert(posts)
    .values({ ...body, createdAt: now, updatedAt: now })
    .returning();

  return created;
});
