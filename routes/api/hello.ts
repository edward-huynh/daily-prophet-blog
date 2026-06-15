import { defineHandler } from 'void';

export const GET = defineHandler(() => {
  return { hello: 'Hello from Void' };
});
