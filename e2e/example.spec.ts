import { test, expect, type Page } from '@playwright/test';

const testProduct = {
  id: 1,
  title: 'Test Product',
  price: 29.99,
  description: 'Product for E2E testing',
  category: 'electronics',
  image: 'https://example.com/product.jpg',
  rating: { rate: 4.5, count: 10 },
};

const mockProducts = async (page: Page) => {
  await page.route('**/products**', async (route) => {
    await route.fulfill({ status: 200, json: [testProduct] });
  });
};

const addProductToCart = async (page: Page) => {
  const productCard = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: testProduct.title }),
  });

  await expect(productCard).toBeVisible();
  await productCard.getByRole('button', { name: 'Add to cart' }).click();
};

const openFullCart = async (page: Page) => {
  await page.getByRole('button', { name: /Cart, 1 items?/iu }).click();
  await page.getByRole('link', { name: 'View cart' }).click();
};

test('app loads and shows the starting heading', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('link', { name: /minishop/iu })).toBeVisible();
});

test('user can add a product to the cart', async ({ page }) => {
  await mockProducts(page);
  await page.goto('/');
  await addProductToCart(page);

  await expect(page.getByRole('button', { name: /Cart, 1 items?/iu })).toBeVisible();
});

test('user can increase product quantity in the cart', async ({ page }) => {
  await mockProducts(page);
  await page.goto('/');
  await addProductToCart(page);
  await openFullCart(page);

  const cartItem = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: testProduct.title }),
  });

  await expect(cartItem.getByText('1', { exact: true })).toBeVisible();
  await cartItem.getByRole('button', { name: 'Increase quantity' }).click();

  await expect(cartItem.getByText('2', { exact: true })).toBeVisible();
  await expect(page.locator('.cart__summary strong')).toHaveText('$59.98');
});
test('cart persists after page reload', async ({ page }) => {
  await mockProducts(page);
  await page.goto('/');
  await addProductToCart(page);
  await openFullCart(page);

  const cartItem = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: testProduct.title }),
  });

  await cartItem.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(cartItem.getByText('2', { exact: true })).toBeVisible();

  await page.reload();

  await expect(page.getByRole('heading', { name: 'Shopping Cart' })).toBeVisible();

  const restoredItem = page.getByRole('article').filter({
    has: page.getByRole('heading', { name: testProduct.title }),
  });

  await expect(restoredItem).toBeVisible();
  await expect(restoredItem.getByText('2', { exact: true })).toBeVisible();
  await expect(page.locator('.cart__summary strong')).toHaveText('$59.98');
});
test('user can toggle between light and dark themes', async ({ page }) => {
  await page.goto('/');

  const themeContainer = page.locator('[data-theme]');
  const themeButton = page.getByRole('button', { name: 'Switch to dark theme' });

  await expect(themeContainer).toHaveAttribute('data-theme', 'light');

  await themeButton.click();

  await expect(themeContainer).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

  await page.getByRole('button', { name: 'Switch to light theme' }).click();

  await expect(themeContainer).toHaveAttribute('data-theme', 'light');
});
