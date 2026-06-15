import { defineHandler } from 'void';
import { env } from 'void/env';

export const GET = defineHandler(async (c) => {
  const key = c.req.param('key');
  const publicUrl = `${env.CLOUDFLARE_R2_PUBLIC_URL}/uploads/${key}`;
  return c.redirect(publicUrl, 302);
});
