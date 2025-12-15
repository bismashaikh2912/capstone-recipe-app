import { test, expect } from '@playwright/test';

test('recipes page loads and shows recipes', async ({ page }) => {
  await page.goto('/recipes');

  // Page heading
  await expect(page.getByText('All Recipes')).toBeVisible();

  // At least one recipe card
  const cards = page.locator('a:text("View Recipe →")');
  await expect(cards.first()).toBeVisible();
});
