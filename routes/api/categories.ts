import { defineHandler } from 'void';
import { db, desc } from 'void/db';
import { categories } from '@schema';

export const GET = defineHandler(async () => {
  const allCategories = await db
    .select()
    .from(categories)
    .orderBy(desc(categories.name));

  return allCategories;
});
