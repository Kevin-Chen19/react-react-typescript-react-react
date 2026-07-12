import { expect, test } from '@playwright/test';

test('administrator can sign in and see the live dashboard', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: '进入运营台' }).click();
  await expect(page.getByRole('heading', { name: '运营总览' })).toBeVisible();
  await expect(page.getByLabel('设备实时状态')).toContainText('LIVE NETWORK');
});

test('finance role cannot navigate to device management', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('button', { name: '财务' }).click();
  await page.getByRole('button', { name: '进入运营台' }).click();
  await expect(page.getByRole('heading', { name: '运营总览' })).toBeVisible();
  await page.goto('/devices');
  await expect(page.getByRole('heading', { name: '当前角色无权访问此区域' })).toBeVisible();
});
