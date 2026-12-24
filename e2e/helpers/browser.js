import { expect } from '@playwright/test';
import { join } from 'node:path';

export async function login(page, user) {
  await page.goto('/prijava');
  await page.getByLabel('E-pošta').fill(user.email);
  await page.getByLabel('Geslo').fill(user.password);
  await page.getByRole('button', { name: 'Prijava' }).click();
  await expect(page.getByRole('button', { name: 'Odjava' })).toBeVisible();
}

export async function logout(page) {
  await page.getByRole('button', { name: 'Odjava' }).click();
  await expect(page.getByRole('link', { name: 'Registracija' })).toBeVisible();
}

export async function switchUser(page, user) {
  await logout(page);
  await login(page, user);
}

export function futureDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return new Intl.DateTimeFormat('sv-SE').format(date);
}

export async function openQuest(page, title) {
  await page.getByRole('link').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).click();
  await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
}

export async function submitVideo(page, title) {
  await page.getByLabel('Naslov').fill(title);
  await page.getByLabel('Opis').fill('Krog na modrem ozadju');
  await page.getByLabel('AI orodje').fill('Testno orodje');
  await page.getByLabel(/Video \(MP4/).setInputFiles(join(import.meta.dirname, '../fixtures/sample-video.mp4'));
  await page.getByRole('button', { name: 'Oddaj', exact: true }).click();
  await expect(page.getByText('Stanje: Čaka na pregled')).toBeVisible();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
}
