import { env } from 'void/env';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
const MAX_SIZE = 5 * 1024 * 1024;

export interface UploadResult {
  key: string;
  url: string;
}

async function signRequest(method: string, path: string, body: Uint8Array, contentType: string): Promise<RequestInit> {
  const endpoint = env.CLOUDFLARE_R2_ENDPOINT;
  const bucket = env.CLOUDFLARE_R2_BUCKET_NAME;
  const accessKeyId = env.CLOUDFLARE_R2_ACCESS_KEY_ID;
  const secretAccessKey = env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;

  const date = new Date();
  const dateStr = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateShort = dateStr.slice(0, 8);

  const payloadHash = await sha256Hex(body);
  const canonicalHeaders = `content-type:${contentType}\nhost:${endpoint.replace('https://', '')}\nx-amz-content-sha256:${payloadHash}\nx-amz-date:${dateStr}\n`;
  const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date';

  const canonicalRequest = `${method}\n/${bucket}${path}\n\n${canonicalHeaders}\n${signedHeaders}\n${payloadHash}`;
  const stringToSign = `AWS4-HMAC-SHA256\n${dateStr}\n${dateShort}/auto/s3/aws4_request\n${await sha256Hex(canonicalRequest)}`;

  const signingKey = await getSignatureKey(secretAccessKey, dateShort, 'auto');
  const signature = await hmacSha256Hex(signingKey, stringToSign);

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${dateShort}/auto/s3/aws4_request, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  return {
    method,
    headers: {
      'Content-Type': contentType,
      'X-Amz-Content-Sha256': payloadHash,
      'X-Amz-Date': dateStr,
      'Authorization': authorization,
    },
    body: body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) as BodyInit,
  };
}

async function sha256Hex(data: string | Uint8Array): Promise<string> {
  const buffer = typeof data === 'string' ? new TextEncoder().encode(data) : (data.buffer as ArrayBuffer).slice(data.byteOffset, data.byteOffset + data.byteLength);
  const hash = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hmacSha256Hex(key: Uint8Array, data: string): Promise<string> {
  const keyBuffer = (key.buffer as ArrayBuffer).slice(key.byteOffset, key.byteOffset + key.byteLength);
  const cryptoKey = await crypto.subtle.importKey('raw', keyBuffer, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(data));
  return Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, '0')).join('');
}

async function getSignatureKey(secretKey: string, date: string, region: string): Promise<Uint8Array> {
  const kDate = await hmacSha256Bytes(new TextEncoder().encode(`AWS4${secretKey}`), date);
  const kRegion = await hmacSha256Bytes(kDate, region);
  const kService = await hmacSha256Bytes(kRegion, 's3');
  const kSigning = await hmacSha256Bytes(kService, 'aws4_request');
  return kSigning;
}

async function hmacSha256Bytes(key: Uint8Array, data: string): Promise<Uint8Array> {
  const keyBuffer = (key.buffer as ArrayBuffer).slice(key.byteOffset, key.byteOffset + key.byteLength);
  const cryptoKey = await crypto.subtle.importKey('raw', keyBuffer, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(data));
  return new Uint8Array(signature);
}

export async function uploadImage(file: File): Promise<UploadResult> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Invalid file type. Allowed: jpg, jpeg, png, gif, webp, svg');
  }

  if (file.size > MAX_SIZE) {
    throw new Error('File too large. Max 5MB');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const key = `uploads/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const buffer = new Uint8Array(await file.arrayBuffer());
  const endpoint = env.CLOUDFLARE_R2_ENDPOINT;
  const bucket = env.CLOUDFLARE_R2_BUCKET_NAME;

  const requestInit = await signRequest('PUT', `/${key}`, buffer, file.type);
  const response = await fetch(`${endpoint}/${bucket}/${key}`, requestInit);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Upload failed: ${response.status} ${errorText}`);
  }

  const url = `${env.CLOUDFLARE_R2_PUBLIC_URL}/${key}`;
  return { key, url };
}
