import { defineHandler, defineHead, type InferProps } from 'void';
import { db, eq } from 'void/db';
import { posts, categories } from '@schema';

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  const slug = c.req.param('slug');
  if (!slug) {
    return c.notFound();
  }

  const post = await db
    .select({
      id: posts.id,
      title: posts.title,
      slug: posts.slug,
      content: posts.content,
      excerpt: posts.excerpt,
      layout: posts.layout,
      bannerUrl: posts.bannerUrl,
      thumbnailUrl: posts.thumbnailUrl,
      published: posts.published,
      createdAt: posts.createdAt,
      updatedAt: posts.updatedAt,
      category: {
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
      },
    })
    .from(posts)
    .leftJoin(categories, eq(posts.categoryId, categories.id))
    .where(eq(posts.slug, slug))
    .get();

  if (!post) {
    return c.notFound();
  }

  return { post };
});

export const head = defineHead<Props>((_c, props) => {
  const excerpt = props.post.excerpt || props.post.content.slice(0, 160).replace(/[#*!\[\]()]/g, '').trim();
  const imageUrl = props.post.bannerUrl || props.post.thumbnailUrl || props.post.content.match(/!\[.*?\]\((https?:\/\/.*?)\)/)?.[1];

  const meta: Array<{ name?: string; property?: string; content?: string }> = [
    { name: 'description', content: excerpt },
    { property: 'og:title', content: props.post.title },
    { property: 'og:description', content: excerpt },
    { property: 'og:type', content: 'article' },
    { property: 'article:published_time', content: props.post.createdAt },
  ];

  if (imageUrl) {
    meta.push({ property: 'og:image', content: imageUrl });
  }

  return {
    title: props.post.title,
    meta,
  };
});
