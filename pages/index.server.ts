import { defineHandler, defineHead, type InferProps } from 'void';
import { db, eq, desc } from 'void/db';
import { posts, categories } from '@schema';

export type PostProps = InferProps<typeof loader>;

export const loader = defineHandler(async () => {
  const allPosts = await db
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
    .where(eq(posts.published, 1))
    .orderBy(desc(posts.createdAt));

  const allCategories = await db
    .select()
    .from(categories)
    .orderBy(desc(categories.name));

  return { posts: allPosts, categories: allCategories };
});

export const head = defineHead<PostProps>(() => {
  return {
    title: 'Nhật Báo Mặt Trăng',
    meta: [
      { name: 'description', content: 'Transfigurations, potions, charms, and dark arts — chronicles from the wizarding world.' },
      { property: 'og:title', content: 'Nhật Báo Mặt Trăng' },
      { property: 'og:description', content: 'Transfigurations, potions, charms, and dark arts — chronicles from the wizarding world.' },
    ],
  };
});
