import assert from 'node:assert/strict';
import { openDatabase, testData } from '../helpers/testData.js';
import { localOrigin } from '../helpers/environment.js';

const db = openDatabase();
const data = testData(db);
try {
  const [{ name }] = await db.$queryRaw`SELECT current_database() AS name`;
  assert.equal(name, 'getad_e2e_test');
  if (process.argv[2] === 'before') {
    const { company } = await data.account('company');
    const creator = await data.account('creator');
    const quest = await data.quest(company.id);
    await db.submission.create({ data: {
      quest_id: quest.id, creator_id: creator.id, title: 'upgrade', description: 'test',
      ai_tool: 'test', video_path: 'test.mp4',
    } });
  } else if (process.argv[2] === 'after') {
    const row = await db.submission.findFirstOrThrow({ where: { title: 'upgrade' }, include: { quest: true } });
    const create = comment => db.submissionFeedback.create({ data: {
      submission_id: row.id, author_company_id: row.quest.company_id, comment,
    } });
    await assert.rejects(create(''), /submission_feedback_comment_length_check/);
    assert.equal((await create('test')).comment, 'test');
    console.log('Nadgradnja ohrani oddajo in uveljavi omejitev komentarja.');
  } else {
    const web = localOrigin(process.env.E2E_WEB_PORT);
    const { default: config } = await import('../playwright.config.js');
    assert.equal(config.use.baseURL, web);
    const page = await fetch(web);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /src\/main.jsx/);
    const api = localOrigin(process.env.PORT);
    async function health(origin, users) {
      const response = await fetch(origin + '/api/health', { redirect: 'error' });
      assert.deepEqual(await response.json(), { ok: true, users });
    }
    await health(api, 0);
    const { company } = await data.account('company');
    await data.account('creator');
    await data.account('admin');
    await data.quest(company.id);
    await health(web, 3);
    const source = await (await fetch(web + '/src/api.js')).text();
    assert.match(source, /"VITE_API_URL":\s*""/);
    assert.doesNotMatch(source, /onrender\.com/);
    await data.cleanup();
    assert.equal(await db.quest.count(), 0);
    await health(web, 0);
    console.log('Preverjeno: neposredni API, Vite proxy, testni podatki in čiščenje.');
  }
} finally {
  await db.$disconnect();
}
