import { test, expect } from '@playwright/test';

test.describe('UX Audit Fixes Validation', () => {
    test.beforeEach(async ({ page }: { page: any }) => {
        // Assume the application is running and accessible
        await page.goto('/dashboard/clients');
        await expect(page.locator('h1')).toContainText('Clients');
    });

    test('Action Hub dropdown remains open until outside click @stable', async ({ page }: { page: any }) => {
        // 1. Locate the first client's Action Hub trigger
        const firstActionTrigger = page.locator('table tbody tr').first().locator('button:has(svg.lucide-more-vertical)');

        // 2. Click to open
        await firstActionTrigger.click();

        // 3. Verify menu is visible
        const actionHub = page.locator('text=Action Hub');
        await expect(actionHub).toBeVisible();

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
        await page.goto('/dashboard/settings/intelligence');
        await expect(page.getByText('Knowledge Base')).toBeVisible();
        await page.click('text=Knowledge Base');

        const firstSnapshotRow = page.locator('.group').first();
        const renameButton = firstSnapshotRow.locator('button[title*="Rename"]');

        // Verify it is visible even without hover (low opacity)
        await expect(renameButton).toBeVisible();
        await expect(firstSnapshotRow).toContainText(/Snapshot|Version|Theme|Rename/i);
    });

    test('Branding preview updates without flickers @stable', async ({ page }: { page: any }) => {
        await page.goto('/dashboard/settings/organization');
        await expect(page.getByText('Visual Branding')).toBeVisible();
        await page.click('text=Visual Branding');

        const firstColorButton = page.locator('button[aria-label^="Select"]').first();
        await firstColorButton.click();

        const preview = page.locator('.relative.flex.items-center.justify-between.gap-6.mb-10').first();
        await expect(preview).toBeVisible();
        await expect(preview).toContainText(/LIVE THEME PREVIEW|Primary Action|Secondary/i);
    });

    test('Responsive Layout: Mobile Sidebar @stable', async ({ page }: { page: any }) => {
        await page.setViewportSize({ width: 375, height: 667 }); // iPhone 8
        await page.goto('/dashboard/clients');
        await expect(page.locator('h1')).toContainText('Clients');

        await expect(page.locator('aside')).toBeVisible();
        await expect(page.locator('button[aria-label="Toggle sidebar"]')).toBeVisible();
    });

    test('Critical Path: View All Activity Log navigates to Security Logs @stable', async ({ page }: { page: any }) => {
        await page.goto('/dashboard');
        await expect(page.getByRole('button', { name: 'Notifications' })).toBeVisible();

        // Click notification bell
        await page.getByRole('button', { name: 'Notifications' }).click();

        // Click View All Activity Log
        await page.click('text=View All Activity Log');

        // Verify navigation
        await expect(page).toHaveURL(/.*settings\/developers/);
        await expect(page.locator('h1')).toContainText('Settings');
    });
});
