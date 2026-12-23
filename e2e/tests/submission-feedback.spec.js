import { test, expect } from '../fixtures/test.js';
import { login, openQuest, submitVideo, switchUser } from '../helpers/browser.js';

test('E2E-05 Administrator odobri oddajo, avtor po osvežitvi vidi komentar podjetja', async ({ page, data }) => {
  const company = await data.account('company');
  const creator = await data.account('creator');
  const admin = await data.account('admin');
  const quest = await data.quest(company.company.id);
  const title = 'Rumeni krog';
  const comment = 'Gibanje je tekoče. Na koncu dodaj še ime izdelka.';
  async function viewSubmissions() {
    await switchUser(page, company);
    await page.getByRole('link', { name: 'Moji questi' }).click();
    await expect(page.getByRole('link', { name: quest.title })).toBeVisible();
    await page.getByRole('link', { name: 'Oddaje', exact: true }).click();
    await expect(page.getByRole('heading', { name: `Oddaje: ${quest.title}` })).toBeVisible();
  }

  await login(page, creator);
  await openQuest(page, quest.title);
  await submitVideo(page, title);
  await viewSubmissions();
  await expect(page.getByText('Ni odobrenih oddaj.')).toBeVisible();
  await expect(page.getByRole('heading', { name: title })).toHaveCount(0);
  await switchUser(page, admin);
  await page.getByRole('link', { name: 'Moderacija oddaj' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await page.getByRole('button', { name: 'Odobri' }).click();
  await expect(page.getByText('Ni oddaj.')).toBeVisible();

  await viewSubmissions();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  const field = page.getByLabel('Povratna informacija');
  await field.fill(comment);
  await page.getByRole('button', { name: 'Pošlji povratno informacijo' }).click();
  const saved = page.getByText(comment, { exact: true });
  await expect(saved).toBeVisible();
  await expect(field).toHaveCount(0);

  await switchUser(page, creator);
  await openQuest(page, quest.title);
  await expect(page.getByText('Stanje: Odobrena')).toBeVisible();
  await expect(saved).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Povratna informacija podjetja' })).toBeVisible();
  await expect(saved).toBeVisible();
});
