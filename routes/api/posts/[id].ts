import { defineHandler } from 'void';
import { db, eq } from 'void/db';
import { posts } from '@schema';
import * as v from 'valibot';

const updatePostSchema = v.object({
  title: v.optional(v.pipe(v.string(), v.minLength(1))),
  slug: v.optional(v.pipe(v.string(), v.minLength(1))),
  content: v.optional(v.pipe(v.string(), v.minLength(1))),
  categoryId: v.optional(v.nullable(v.number())),
  excerpt: v.optional(v.nullable(v.string())),
  layout: v.optional(v.string()),
  bannerUrl: v.optional(v.nullable(v.string())),
  thumbnailUrl: v.optional(v.nullable(v.string())),
  published: v.optional(v.number()),
});

export const GET = defineHandler(async (c) => {
  const id = Number(c.req.param('id'));
  const post = await db.select().from(posts).where(eq(posts.id, id)).get();

  if (!post) {
    return c.json({ error: 'Post not found' }, 404);
  }

  return post;
});

export const PUT = defineHandler.withValidator({
  body: updatePostSchema,
})(async (c, { body }) => {
  const id = Number(c.req.param('id'));
  const existing = await db.select().from(posts).where(eq(posts.id, id)).get();

  if (!existing) {
    return c.json({ error: 'Post not found' }, 404);
  }

  const [updated] = await db
    .update(posts)
    .set({ ...body, updatedAt: new Date().toISOString() })
    .where(eq(posts.id, id))
    .returning();

  return updated;
});

export const DELETE = defineHandler(async (c) => {
  const id = Number(c.req.param('id'));
  const existing = await db.select().from(posts).where(eq(posts.id, id)).get();

  if (!existing) {
    return c.json({ error: 'Post not found' }, 404);
  }

  await db.delete(posts).where(eq(posts.id, id));

  return { deleted: true, id };
});
