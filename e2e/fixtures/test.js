import { randomUUID } from 'node:crypto';
import { test as base, expect } from '@playwright/test';
import { openDatabase, testData } from '../helpers/testData.js';

export { expect };
export const test = base.extend({
  data: async ({}, use) => {
    const db = openDatabase();
    const data = testData(db);
    const registration = { email: `${randomUUID()}@example.test`, password: randomUUID() };
    try {
      await use({ ...data, registration });
    } finally {
      try {
        await data.cleanup();
        await db.user.deleteMany({ where: { email: registration.email } });
      } finally {
        await db.$disconnect();
      }
    }
  },
});
