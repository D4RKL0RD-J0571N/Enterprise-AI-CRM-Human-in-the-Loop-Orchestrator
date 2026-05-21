import { test, expect } from '@playwright/test';

test.describe('Full Stack Integrity Check @stable', () => {
    test.setTimeout(30000);

    async function login(page: any) {
        await page.goto('/login');
        await page.fill('input[type="text"]', 'Jostin');
        await page.fill('input[type="password"]', 'admin');
        await page.click('button[type="submit"]');
        await page.waitForURL(/\/dashboard/);
    }

    test.beforeEach(async ({ page }) => {
        page.on('console', msg => console.log(`BROWSER [${msg.type()}]: ${msg.text()}`));
        page.on('request', request => console.log(`FETCH START: ${request.method()} ${request.url()}`));
        page.on('requestfailed', request => console.log(`FETCH ERROR: ${request.method()} ${request.url()} | ${request.failure()?.errorText}`));
        page.on('response', response => {
            if (response.status() >= 400) {
                console.log(`FETCH RESPONSE ERROR: ${response.status()} ${response.url()}`);
            }
        });
    });

    test('Admin Login Flow @stable', async ({ page }) => {
        await login(page);
        await expect(page.locator('nav')).toBeVisible();
    });

    test('Dashboard Interactions @stable', async ({ page }) => {
        await login(page);
        await expect(page.locator('h1')).toContainText(/Welcome back|Bienvenido de nuevo|Overview/i);
        await expect(page.getByText(/Total Interactions|Interacciones Totales/i)).toBeVisible();
    });

    test('Chat Simulation @stable', async ({ page }) => {
        await login(page);
        await page.goto('/dashboard/chat');

        // Wait for seeded conversation to appear and click it
        const chatItem = page.locator('text=Cliente de Prueba');
        await expect(chatItem).toBeVisible({ timeout: 10000 });
        await chatItem.click();

        // Verify input is visible in the opened ChatWindow
        await expect(page.locator('textarea')).toBeVisible();
    });
});
