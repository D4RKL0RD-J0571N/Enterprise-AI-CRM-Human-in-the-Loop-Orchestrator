import { test, expect } from '@playwright/test';

test.describe('Product Management Deep Test @stable', () => {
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

    test('Full Product CRUD Lifecycle', async ({ page }) => {
        // 1. Navigate to Products
        await page.goto('/dashboard/products');
        await expect(page).toHaveURL(/\/dashboard\/products/);
        await expect(page.getByRole('heading', { name: /Products|Productos/i })).toBeVisible();

        // 2. Open Create Modal
        await page.locator('button:has-text("Create Product"), button:has-text("Crear Producto"), button:has-text("Create"), button:has-text("Crear")').first().click();

        // 3. Fill Form
        const testName = `Deep Test Prod ${Date.now()}`;
        const updatedName = `${testName} Updated`;
        const form = page.locator('form').last();
        await form.locator('input[type="text"]').first().fill(testName);
        await form.locator('textarea').fill('Component-level integration test');
        await form.locator('input[type="number"]').first().fill('150');
        await form.locator('input[type="number"]').nth(1).fill('50');
        await form.locator('button[type="submit"]').click();

        // 4. Verify in List
        await expect(page.locator(`text=${testName}`)).toBeVisible();

        // 5. Edit
        const row = page.locator(`tr:has-text("${testName}")`);
        await row.locator('button[title="Edit"], button[title="Editar"]').click();
        const editForm = page.locator('form').last();
        await editForm.locator('input[type="text"]').first().fill(updatedName);
        await editForm.locator('button[type="submit"]').click();
        await expect(page.locator(`text=${updatedName}`)).toBeVisible();

        // 6. Delete
        page.once('dialog', dialog => dialog.accept());
        await page.locator(`tr:has-text("${updatedName}") button[title="Delete"], tr:has-text("${updatedName}") button[title="Eliminar"]`).click();

        await expect(page.locator(`text=${updatedName}`)).not.toBeVisible();
    });
});
