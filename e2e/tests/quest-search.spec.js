import { test, expect } from '../fixtures/test.js';
import { futureDate, login, openQuest } from '../helpers/browser.js';

test('E2E-03 Iskanje, razpon nagrad, rok in najvišja nagrada', async ({ page, data }) => {
  const { company } = await data.account('company');
  const creator = await data.account('creator');
  const rows = [
    ['Premium kava', 500, 20],
    ['Kava za vsak dan', 300, 15],
    ['Poletna kava', 100, 10],
    ['Jutranja kava', 400, 40],
    ['Čokoladna kampanja', 350, 12],
    ['Kava osnutek', 450, 15, 'draft'],
  ];
  for (const [title, reward, days, status] of rows) {
    await data.quest(company.id, { title, reward, days, status });
  }
  await login(page, creator);
  const titles = page.getByRole('heading', { level: 3 });
  await expect(titles).toHaveCount(5);
  await page.getByRole('searchbox').fill('KAVA');
  const apply = page.getByRole('button', { name: 'Uporabi' });
  await apply.click();
  await expect(titles).toHaveCount(4);
  await expect(page.getByRole('heading', { name: 'Čokoladna kampanja' })).toHaveCount(0);
  await page.getByLabel(/Nagrada od/).fill('200');
  await page.getByLabel(/Nagrada do/).fill('500');
  await page.getByLabel('Najpoznejši rok').fill(futureDate(25));
  await page.getByLabel(/Razvrsti po/).selectOption({ label: 'Najvišja nagrada' });
  await apply.click();
  await expect(titles).toHaveText(['Premium kava', 'Kava za vsak dan']);
  await openQuest(page, 'Premium kava');
  await expect(page.getByText('500 €', { exact: true })).toBeVisible();
});
