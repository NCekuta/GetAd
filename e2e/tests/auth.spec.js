import { test, expect } from '../fixtures/test.js';
import { login, logout } from '../helpers/browser.js';

test('E2E-01 Registracija, odjava in ponovna prijava z obstojno sejo', async ({ page, data }) => {
  const user = data.registration;
  const name = `Avtor ${user.email.slice(0, 8)}`;
  await page.goto('/');
  await page.getByRole('link', { name: 'Registracija' }).click();
  await page.getByRole('button', { name: /Ustvarjalec/ }).click();
  await page.getByLabel('Prikazno ime').fill(name);
  await page.getByLabel('E-pošta').fill(user.email);
  await page.getByLabel(/Geslo/).fill(user.password);
  await page.getByRole('button', { name: 'Ustvari račun' }).click();
  await expect(page).toHaveURL('/prijava');
  await login(page, user);
  const identity = page.getByText(`${name} (ustvarjalec)`, { exact: true });
  await expect(identity).toBeVisible();
  await logout(page);
  await page.goto('/moji-questi');
  await expect(page).toHaveURL('/prijava');
  await login(page, user);
  await page.reload();
  await expect(identity).toBeVisible();
  await expect(page.getByRole('button', { name: 'Odjava' })).toBeVisible();

  // ZAČASNO CI – namerni neuspeh samo za preverjanje videoposnetka.
  expect(true).toBe(false);
});
