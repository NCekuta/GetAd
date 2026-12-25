import { test, expect } from '../fixtures/test.js';
import { futureDate, login, openQuest, switchUser } from '../helpers/browser.js';

test('E2E-02 Quest je ustvarjalcu viden šele po odobritvi', async ({ page, data }) => {
  const company = await data.account('company');
  const creator = await data.account('creator');
  const admin = await data.account('admin');
  const title = `Pomlad ${company.id}`;
  await login(page, company);
  await page.getByRole('link', { name: 'Moji questi' }).click();
  await page.getByRole('link', { name: 'Nov quest' }).click();
  await page.getByLabel('Naslov').fill(title);
  await page.getByLabel('Opis').fill('Oglas za pomlad');
  await page.getByLabel('Zahteve').fill('Uporabi svetle barve');
  await page.getByLabel(/Nagrada/).fill('420');
  await page.getByLabel(/Rok/).fill(futureDate(14));
  await page.getByRole('button', { name: 'Shrani osnutek' }).click();
  await expect(page).toHaveURL(/\/questi\/\d+\/uredi$/);
  await page.getByRole('link', { name: 'Moji questi' }).click();
  await expect(page.getByRole('link', { name: title })).toBeVisible();
  await expect(page.getByText('Osnutek', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Pošlji v pregled' }).click();
  await expect(page.getByText('V pregledu')).toBeVisible();

  await switchUser(page, creator);
  await expect(page.getByText('Ni najdenih questov')).toBeVisible();
  await expect(page.getByRole('link', { name: new RegExp(title) })).toHaveCount(0);
  await switchUser(page, admin);
  await page.getByRole('link', { name: 'Pregled questov' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
  await page.getByRole('button', { name: 'Odobri' }).click();
  await expect(page.getByText('Ni questov, ki bi čakali na pregled.')).toBeVisible();

  await switchUser(page, creator);
  await openQuest(page, title);
  await expect(page.getByText('Oglas za pomlad')).toBeVisible();
  await expect(page.getByText('420 €')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Oddaj video' })).toBeVisible();
});
