import { defineHandler, defineHead, type InferProps } from 'void';
import { db, eq, desc } from 'void/db';
import { posts, categories } from '@schema';

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async () => {
  const allPosts = await db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      layout: posts.layout,
      thumbnailUrl: posts.thumbnailUrl,
      published: posts.published,
      createdAt: posts.createdAt,
      category: {
        name: categories.name,
        slug: categories.slug,
      },
    })
    .from(posts)
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .orderBy(desc(posts.createdAt));

  return { posts: allPosts };
});

export const head = defineHead<Props>(() => {
  return {
    title: 'Admin',
    meta: [
      { name: 'robots', content: 'noindex' },
    ],
  };
});
