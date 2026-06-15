import { defineHandler } from 'void';
import { uploadImage } from '@/lib/r2';

export const POST = defineHandler(async (c) => {
  const formData = await c.req.parseBody();
  const file = formData['file'];

  if (!file || !(file instanceof File)) {
    return c.json({ error: 'No file uploaded' }, 400);
  }

  try {
    const result = await uploadImage(file);
    return { url: result.url };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Upload failed';
    return c.json({ error: message }, 400);
  }
});
