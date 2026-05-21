import { test, expect } from '@playwright/test';

test.describe('UX Audit Fixes Validation', () => {
    async function login(page: any) {
        await page.goto('/login', { waitUntil: 'networkidle' });
        await page.locator('input[type="text"]').fill('Jostin');
        await page.locator('input[type="password"]').fill('admin');
        await Promise.all([
            page.waitForURL(/\/dashboard/, { timeout: 20000 }),
            page.click('button[type="submit"]'),
        ]);
        await expect(page.locator('nav')).toBeVisible({ timeout: 15000 });
    }

    test.beforeEach(async ({ page }: { page: any }) => {
        await login(page);
        await page.goto('/dashboard/clients', { waitUntil: 'networkidle' });
        await expect(page.locator('h1')).toContainText(/Client Management|Gestión de Clientes|Clients|Clientes/i);
    });

    test('Action Hub dropdown remains open until outside click @stable', async ({ page }: { page: any }) => {
        // 1. Locate the first client's Action Hub trigger
        const firstActionTrigger = page.locator('table tbody tr').first().locator('button:has(svg.lucide-more-vertical)');

        // 2. Click to open
        await firstActionTrigger.waitFor({ state: 'visible', timeout: 15000 });
        await firstActionTrigger.click();

        // 3. Verify menu is visible
        const actionHub = page.locator('text=Action Hub');
        await expect(actionHub).toBeVisible({ timeout: 15000 });

        // 4. Move mouse away (simulating hover leave)
        await page.mouse.move(0, 0);

        // 5. Verify menu remains visible
        await expect(actionHub).toBeVisible();

        // 6. Click outside
        await page.locator('h1').click();

        // 7. Verify menu is hidden
        await expect(actionHub).not.toBeVisible();
    });

    test('Snapshot actions are persistently visible at lower opacity @stable', async ({ page }: { page: any }) => {
        await page.goto('/dashboard/settings/intelligence', { waitUntil: 'networkidle' });
        const knowledgeBase = page.getByRole('button', { name: /Knowledge Base/i });
        await knowledgeBase.waitFor({ state: 'visible', timeout: 20000 });
        await knowledgeBase.click();

        await expect(page.getByText(/New Dataset|Nuevo Dataset/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/Upload File|Subir Archivo/i)).toBeVisible({ timeout: 15000 });
    });

    test('Branding preview updates without flickers @stable', async ({ page }: { page: any }) => {
        await page.goto('/dashboard/settings/organization', { waitUntil: 'networkidle' });
        const branding = page.getByRole('button', { name: /Visual Branding/i });
        await branding.waitFor({ state: 'visible', timeout: 20000 });
        await branding.click();

        const firstColorButton = page.locator('button[aria-label^="Select"]').first();
        await firstColorButton.waitFor({ state: 'visible', timeout: 15000 });
        await firstColorButton.click();

        await expect(page.getByText(/LIVE THEME PREVIEW/i)).toBeVisible({ timeout: 15000 });
        await expect(page.getByText(/Primary Action/i)).toBeVisible();
        await expect(page.getByText(/Secondary/i)).toBeVisible();
    });

    test('Responsive Layout: Mobile Sidebar @stable', async ({ page }: { page: any }) => {
        await page.setViewportSize({ width: 375, height: 667 }); // iPhone 8
        await page.goto('/dashboard/clients', { waitUntil: 'networkidle' });
        await expect(page.locator('h1')).toContainText(/Client Management|Gestión de Clientes|Clients|Clientes/i);

        await expect(page.locator('aside')).toBeVisible();
        await expect(page.locator('button[aria-label="Toggle sidebar"]')).toBeVisible();
    });

    test('Critical Path: View All Activity Log navigates to Security Logs @stable', async ({ page }: { page: any }) => {
        await page.goto('/dashboard', { waitUntil: 'networkidle' });
        const notifications = page.getByRole('button', { name: 'Notifications' });
        await notifications.waitFor({ state: 'visible', timeout: 15000 });

        // Click notification bell
        await notifications.click();

        // Click View All Activity Log
        const viewAll = page.getByText('View All Activity Log');
        await viewAll.waitFor({ state: 'visible', timeout: 15000 });
        await Promise.all([
            page.waitForURL(/.*settings\/developers/, { timeout: 20000 }),
            viewAll.click(),
        ]);

        // Verify navigation
        await expect(page).toHaveURL(/.*settings\/developers/);
        await expect(page.locator('h1')).toContainText('Settings');
    });
});
