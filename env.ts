import { defineEnv, string, url } from 'void/env';

export default defineEnv({
  CLOUDFLARE_R2_ACCESS_KEY_ID: string(),
  CLOUDFLARE_R2_SECRET_ACCESS_KEY: string(),
  CLOUDFLARE_R2_BUCKET_NAME: string().default('void'),
  CLOUDFLARE_R2_ENDPOINT: url(),
  CLOUDFLARE_R2_PUBLIC_URL: url(),
});
