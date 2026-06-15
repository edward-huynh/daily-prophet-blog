import { defineHandler, defineHead, type InferProps } from 'void';
import { db, eq } from 'void/db';
import { posts } from '@schema';

export type Props = InferProps<typeof loader>;

export const loader = defineHandler(async (c) => {
  const id = Number(c.req.param('id'));
  const post = await db.select().from(posts).where(eq(posts.id, id)).get();

  if (!post) {
    return c.notFound();
  }

  return { post };
});

export const head = defineHead<Props>((_c, props) => {
  return {
    title: `Edit: ${props.post.title}`,
    meta: [
      { name: 'robots', content: 'noindex' },
    ],
  };
});
