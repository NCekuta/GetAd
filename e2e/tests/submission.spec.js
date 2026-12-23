import { test, expect } from '../fixtures/test.js';
import { login, openQuest, submitVideo } from '../helpers/browser.js';

test('E2E-04 Oddaja in predvajanje shranjenega videa po osvežitvi', async ({ page, data }) => {
  const { company } = await data.account('company');
  const quest = await data.quest(company.id);
  await login(page, await data.account('creator'));
  await openQuest(page, quest.title);
  const title = 'Potovanje kroga';
  await submitVideo(page, title);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tvoja oddaja' })).toBeVisible();
  for (const text of [title, 'Krog na modrem ozadju', 'AI orodje: Testno orodje', 'Stanje: Čaka na pregled']) {
    await expect(page.getByText(text, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole('heading', { name: 'Oddaj video' })).toHaveCount(0);
  const video = page.locator('video');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('src', /^\/api\/submissions\/\d+\/video$/);
  await video.evaluate(element => element.play());
  await expect.poll(() => video.evaluate(element => element.currentTime)).toBeGreaterThan(0);
});
