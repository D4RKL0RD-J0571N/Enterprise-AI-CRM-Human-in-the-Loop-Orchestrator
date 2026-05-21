import { test, expect } from '@playwright/test';

test.describe('Settings & Configuration Deep Test @stable', () => {
    async function login(page: any) {
        await page.goto('/login');
        await page.fill('input[type="text"]', 'Jostin');
        await page.fill('input[type="password"]', 'admin');
        await page.click('button[type="submit"]');
        await page.waitForURL(/\/dashboard/);
    }

    test.beforeEach(async ({ page }) => {
        await login(page);
    });

    test('Organization Settings Update @stable', async ({ page }) => {
        await page.goto('/dashboard/settings/organization');
        await expect(page.locator('h2')).toContainText(/Organization Settings|Business Identity/i);

        // Update name or something
        const nameInput = page.locator('input[type="text"]').first();
        await nameInput.fill('Jostin AI System V2');
        await page.locator('button:has-text("Save Changes"), button:has-text("Guardar Cambios"), button:has-text("Guardar")').first().click();
        await expect(page.locator('text=/Saved|Guardado/i').first()).toBeVisible();
    });

    test('Intelligence Settings Toggle', async ({ page }) => {
        await page.goto('/dashboard/settings/intelligence');
        await expect(page.locator('h2')).toContainText(/Core Behavior|Behavior|Comportamiento/i);

        const guardrail = page.getByRole('button', { name: /\+ Politics/i });
        await expect(guardrail).toBeVisible();
        await guardrail.click();
        await expect(page.getByRole('button', { name: /\+ Politics/i })).toHaveCount(0);
    });
});
