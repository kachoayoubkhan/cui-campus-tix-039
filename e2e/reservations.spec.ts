import { test, expect, type Page } from '@playwright/test';
import { events } from '../lib/catalogue';

async function screenshot(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({path: 'evidence/' + name + '.png', fullPage:true, animations:'disabled'});
}

async function signIn(page: Page, username: string) {
  await page.getByLabel('Username').fill(username);
  await page.getByLabel('Password', {exact:true}).fill('pass1234');
  await page.getByRole('button', {name: 'Sign in'}).click();
}

test('student1 reserves a seat, persists it and rolls back a 409', async ({page}) => {
  await page.goto('/resources/' + events[0].id);
  await expect(page.getByRole('heading', {name: events[0].title})).toBeVisible();
  await screenshot(page, 'event');
  await page.getByRole('link', {name:'Reserve a seat'}).click();
  await expect(page).toHaveURL(/\/login\?/);
  await screenshot(page, 'login');
  await signIn(page, 'student1');
  await expect(page).toHaveURL(/\/dashboard\?event=/);
  const list = page.getByRole('region', { name: 'Reservations' });
  await expect(list.getByText('No reservations yet.')).toBeVisible();
  await expect(page.getByRole('combobox', {name:'Event'})).toHaveValue(events[0].id);
  expect((await page.request.get('/api/reservations?scope=staff')).status()).toBe(403);
  const staffOnly = await page.request.get('/staff', {maxRedirects: 0});
  expect(staffOnly.status()).toBe(307);
  expect(staffOnly.headers().location).toMatch(/\/dashboard$/);
  const reserve = page.getByRole('button', { name:'Reserve seat' });
  await reserve.click();
  await expect(list.getByText(events[0].title)).toBeVisible();
  await expect(list.getByText('pending')).toBeVisible();
  await expect(page.getByText('Reservation sent for staff approval.')).toBeVisible();
  await screenshot(page, 'dashboard');
  await page.reload();
  await expect(list.getByText(events[0].title)).toBeVisible();
  await page.getByRole('combobox', {name:'Event'}).selectOption(events[2].id);
  let release!: () => void;
  const pause = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/reservations', async route => {
    if (route.request().method() === 'POST') await pause;
    await route.continue();
  });
  const conflict = page.waitForResponse(r => r.url().endsWith('/api/reservations') && r.status() === 409);
  await reserve.click();
  await expect(list.getByText('Saving…')).toBeVisible();
  await expect(list.getByText(events[2].title)).toBeVisible();
  release();
  const message = (await (await conflict).json()).message;
  await expect(page.locator('form').getByRole('alert')).toHaveText(message);
  await expect(list.getByText(events[2].title)).toHaveCount(0);
  await expect(list.getByText(events[0].title)).toBeVisible();
  await page.unrouteAll({behavior: 'wait'});
  await expect(page.getByText('Sold out', {exact:true})).toBeVisible();
  await screenshot(page, 'conflict');
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390);
  await screenshot(page, 'mobile-dashboard');
});

test('catalogue search, pagination, mobile layout and custom 404', async ({page}) => {
  await page.goto('/');
  await screenshot(page, 'home');
  await page.setViewportSize({width:390,height:844});
  await screenshot(page, 'mobile');
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(390);
  await page.setViewportSize({width:1440,height:960});
  await page.getByRole('link', {name:'Explore events'}).click();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await screenshot(page, 'catalogue');
  await page.getByRole('link', {name:'Next',exact:true}).click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await page.getByRole('searchbox').fill('Cloud');
  await page.getByRole('button', {name:'Search'}).click();
  await expect(page.getByRole('heading',{name: events[1].title})).toBeVisible();
  await expect(page.getByRole('heading',{name: events[0].title})).toHaveCount(0);
  const result = await page.goto('/resources/unknown-id');
  expect(result?.status()).toBe(404);
  await expect(page.getByText('We couldn’t find this page')).toBeVisible();
  await screenshot(page, 'not-found');
});

test('staff can advance status but cannot reverse it', async ({page}) => {
  expect((await page.request.get('/api/reservations?scope=staff')).status()).toBe(401);
  await page.goto('/staff');
  await signIn(page,'staff1');
  await expect(page).toHaveURL(/\/staff$/);
  await expect(page.getByText('All reservations')).toBeVisible();
  const row = page.getByRole('listitem').filter({hasText:events[1].title});
  await expect(row.getByText('confirmed')).toBeVisible();
  await screenshot(page, 'staff');
  await row.getByRole('button', {name:'Complete'}).click();
  await expect(row.getByText('completed')).toBeVisible();
  const reverse = await page.request.patch('/api/reservations?scope=staff', {data: {id:'seed-1',status:'confirmed'}});
  expect(reverse.status()).toBe(409);
});
