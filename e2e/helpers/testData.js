import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { connection } from './environment.js';

export function openDatabase() {
  const datasourceUrl = connection(process.env);
  const require = createRequire(join(import.meta.dirname, '../../backend/package.json'));
  const { PrismaClient } = require('@prisma/client');
  return new PrismaClient({ datasourceUrl });
}

export function testData(db) {
  const tag = randomUUID();
  const password = randomUUID();
  const accounts = [];
  const require = createRequire(join(import.meta.dirname, '../../backend/package.json'));

  async function account(role) {
    const email = `${role}-${randomUUID()}@example.test`;
    const result = await db.user.create({
      data: {
        role, email, display_name: `${role}-${tag.slice(0, 8)}`,
        password_hash: await require('bcryptjs').hash(password, 10),
        company: role === 'company' ? { create: { name: tag } } : undefined,
      },
      select: { id: true, email: true, company: true },
    });
    accounts.push(result.id);
    return { ...result, password };
  }

  function quest(companyId, { title = tag, days = 14, reward = 300, status = 'open' } = {}) {
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + days);
    return db.quest.create({ data: {
      company_id: companyId, title, description: tag, requirements: tag,
      reward_amount: reward, deadline, status,
    } });
  }

  async function cleanup() {
    const owner = { user_id: { in: accounts } };
    const owned = { company: owner };
    await db.$transaction([
      db.submission.deleteMany({ where: { OR: [{ creator_id: { in: accounts } }, { quest: owned }] } }),
      db.questAsset.deleteMany({ where: { quest: owned } }),
      db.quest.deleteMany({ where: owned }),
      db.company.deleteMany({ where: owner }),
      db.user.deleteMany({ where: { id: { in: accounts } } }),
    ]);
  }

  return { account, quest, cleanup };
}
