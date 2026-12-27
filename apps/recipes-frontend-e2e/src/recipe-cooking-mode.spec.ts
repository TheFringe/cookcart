import { test, expect, type Locator, type Page } from '@playwright/test';

const API_URL = 'http://localhost:3000';

const recipe = {
  id: 1,
  name: 'Pasta Carbonara',
  description: null,
  cook_time_minutes: null,
  servings: null,
  source_name: null,
  source_url: null,
  tags: [],
  steps: ['Koka pastan.', 'Stek bacon.'],
  ingredients: [
    { name: 'pasta', quantity: 400, unit: 'g' },
    { name: 'bacon', quantity: 150, unit: 'g' },
  ],
};

async function mockApi(page: Page) {
  await page.route(`${API_URL}/auth/me`, (route) => route.fulfill({ json: { id: 1, email: 'kock@example.com', name: 'Kock' } }));
  await page.route(`${API_URL}/recipes/1`, (route) => route.fulfill({ json: recipe }));
  await page.route(`${API_URL}/recipes/1/cooking-progress`, (route) =>
    route.fulfill({ json: { checked_ingredients: [], checked_steps: [] } })
  );
  await page.route(`${API_URL}/shopping-lists`, (route) => route.fulfill({ json: [] }));
}

async function boxOf(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error('Elementet syns inte på sidan');
  return box;
}

test.use({ serviceWorkers: 'block' });

test('visar ingredienser och steg bredvid varandra i liggande tillagningsläge', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await mockApi(page);
  await page.goto('/recipes/1');

  await page.getByTestId('mode-toggle-cooking').click();

  const ingredients = await boxOf(page.getByTestId('ingredients-list'));
  const steps = await boxOf(page.getByTestId('steps-list'));
  expect(steps.x).toBeGreaterThanOrEqual(ingredients.x + ingredients.width);
  expect(steps.y).toBe(ingredients.y);
});

test('döljer bottenmenyn i tillagningsläge och visar den igen i planeringsläge', async ({ page }) => {
  await mockApi(page);
  await page.goto('/recipes/1');
  const bottomNav = page.getByRole('navigation', { name: 'Navigering' });
  const modeToggle = page.getByTestId('mode-toggle-cooking');
  await expect(modeToggle).toBeVisible();
  await expect(bottomNav).toBeVisible();

  await modeToggle.click();
  await expect(bottomNav).toBeHidden();

  await modeToggle.click();
  await expect(bottomNav).toBeVisible();
});
