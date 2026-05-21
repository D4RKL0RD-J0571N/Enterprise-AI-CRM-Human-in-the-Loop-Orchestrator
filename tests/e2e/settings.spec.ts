import { test, expect } from '@playwright/test';

test.describe('Settings & Configuration Deep Test @stable', () => {
    async function login(page: any) {
        await page.goto('/login', { waitUntil: 'networkidle' });
        await page.fill('input[type="text"]', 'Jostin');
        await page.fill('input[type="password"]', 'admin');
        await Promise.all([
            page.waitForURL(/\/dashboard/, { timeout: 20000 }),
            page.click('button[type="submit"]'),
        ]);
        await expect(page.locator('nav')).toBeVisible({ timeout: 15000 });
    }

    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('Organization Settings Update @stable', async ({ page }) => {
        await page.goto('/dashboard/settings/organization', { waitUntil: 'networkidle' });
        await expect(page.locator('h2')).toContainText(/Organization Settings|Business Identity/i);

        // Update name or something
        const nameInput = page.locator('input[type="text"]').first();
        await nameInput.waitFor({ state: 'visible', timeout: 15000 });
        await nameInput.fill('Jostin AI System V2');
        const save = page.locator('button:has-text("Save Changes"), button:has-text("Guardar Cambios"), button:has-text("Guardar")').first();
        await save.waitFor({ state: 'visible', timeout: 15000 });
        await save.click();
        await expect(page.locator('text=/Saved|Guardado/i').first()).toBeVisible({ timeout: 15000 });
    });

    test('Intelligence Settings Toggle', async ({ page }) => {
        await page.goto('/dashboard/settings/intelligence', { waitUntil: 'networkidle' });
        await expect(page.locator('h2')).toContainText(/Core Behavior|Behavior|Comportamiento/i);

        const guardrail = page.getByRole('button', { name: /\+ Politics/i });
        await expect(guardrail).toBeVisible({ timeout: 15000 });
        await guardrail.click();
        await expect(page.getByRole('button', { name: /\+ Politics/i })).toHaveCount(0);
    });
});
