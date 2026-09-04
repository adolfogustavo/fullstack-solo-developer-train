import { test, expect, APIRequestContext, Page } from '@playwright/test';
import { Routes } from '../../../shared/infrastructure/ui/routes';
import { testOTP } from '../../../../playwright.config';

const backendUrl = 'http://localhost:4002';
const adminEmail = 'admin@e2e.com';

async function getAdminToken(request: APIRequestContext): Promise<string> {
  await request.post(`${backendUrl}/auth/login`, { data: { email: adminEmail } });
  const res = await request.post(`${backendUrl}/auth/verify`, { data: { email: adminEmail, code: testOTP } });
  const body = await res.json();
  return body.accessToken;
}

async function seedUser(
  request: APIRequestContext,
  token: string,
  email: string,
  name: string,
  role?: string
): Promise<void> {
  await request.post(`${backendUrl}/users`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { email, name, role },
  });
}

async function loginAsAdmin(page: Page): Promise<void> {
  await page.goto(Routes.Login);
  await page.getByPlaceholder('Email').fill(adminEmail);
  await page.getByRole('button', { name: 'Send OTP' }).click();
  await expect(page).toHaveURL(new RegExp(`${Routes.Verify}\\?email=`), { timeout: 5000 });
  await page.getByPlaceholder('000000').fill(testOTP);
  await page.getByRole('button', { name: 'Verify' }).click();
  await expect(page).toHaveURL(Routes.Profile, { timeout: 5000 });
  await page.getByRole('button', { name: /admin ▼/ }).click();
  await page.getByRole('link', { name: 'Users' }).click();
  await expect(page.getByRole('heading', { name: 'User Management' })).toBeVisible({ timeout: 5000 });
}

test.describe.serial('Users filtering, sorting, and pagination', () => {
  test('supports search, role filter, column sort, and paging through results', async ({ page, request }) => {
    test.setTimeout(60000);
    const token = await getAdminToken(request);
    // The unique prefix scopes every list assertion to this test's own data,
    // so the shared e2e database's users from other parallel specs never interfere.
    const prefix = `e2ejourney${Date.now()}`;
    const seedRequests = Array.from({ length: 22 }, (_, index) => {
      const paddedIndex = String(index).padStart(2, '0');
      return seedUser(request, token, `${prefix}-member${index}@example.com`, `${prefix} Sort ${paddedIndex}`);
    });
    await Promise.all(seedRequests);
    await seedUser(request, token, `${prefix}-admin@example.com`, `${prefix} Sort ZAdmin`, 'admin');

    await loginAsAdmin(page);
    const search = page.getByPlaceholder('Search by email or name...');
    const roleSelect = page.getByRole('combobox');

    await search.fill(`${prefix} Sort 07`);
    await expect(page.getByText(`${prefix} Sort 07`)).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('All Users (1)')).toBeVisible();

    await search.fill(prefix);
    await expect(page.getByText(`All Users (23)`)).toBeVisible({ timeout: 5000 });

    await roleSelect.selectOption('admin');
    await expect(page.getByText(`${prefix} Sort ZAdmin`)).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('All Users (1)')).toBeVisible();

    await roleSelect.selectOption('member');
    await expect(page.getByText('All Users (22)')).toBeVisible({ timeout: 5000 });

    await page.getByRole('button', { name: 'Sort by name' }).click();
    await expect(page.getByText('Page 1 of 2')).toBeVisible({ timeout: 5000 });
    const firstCardAscending = page.locator('[class*="userCard"]').first();
    await expect(firstCardAscending).toContainText(`${prefix} Sort 00`);

    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByText('Page 2 of 2')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(`${prefix} Sort 21`)).toBeVisible();

    await page.getByRole('button', { name: 'Previous page' }).click();
    await expect(page.getByText('Page 1 of 2')).toBeVisible({ timeout: 5000 });

    await page.getByRole('button', { name: 'Sort by name' }).click();
    const firstCardDescending = page.locator('[class*="userCard"]').first();
    await expect(firstCardDescending).toContainText(`${prefix} Sort 21`);
  });
});
