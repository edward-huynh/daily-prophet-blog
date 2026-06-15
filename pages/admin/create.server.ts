import { defineHandler, defineHead } from 'void';

export const loader = defineHandler(() => {
  return {};
});

export const head = defineHead(() => {
  return {
    title: 'Create Post',
    meta: [
      { name: 'robots', content: 'noindex' },
    ],
  };
});
