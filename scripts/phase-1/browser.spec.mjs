import { test, expect } from '@playwright/test';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { gzipSync } from 'node:zlib';

const evidence = 'docs/evidence/phase-1';
const origin = 'http://127.0.0.1:8788';
const contrastRoles = [
  ['ink', 'canvas', 4.5], ['ink', 'surface', 4.5], ['muted', 'canvas', 4.5],
  ['muted', 'surface', 4.5], ['brand', 'canvas', 4.5], ['action', 'on-action', 4.5],
  ['error', 'surface', 4.5], ['line', 'surface', 3], ['focus', 'canvas', 3],
];

async function contrast(page, theme) {
  return page.evaluate(({ pairs, theme }) => {
    const css = getComputedStyle(document.documentElement);
    function luminance(role) {
      const raw = css.getPropertyValue('--' + role).trim();
      const value = raw.length === 4 ? '#' + [...raw.slice(1)].map(digit => digit + digit).join('') : raw;
      const channels = [1, 3, 5].map(offset => parseInt(value.slice(offset, offset + 2), 16) / 255);
      const linear = channels.map(c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
      return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
    }
    return pairs.map(([foreground, background, minimum]) => {
      const levels = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
      return { theme, foreground, background, minimum, ratio: (levels[0] + 0.05) / (levels[1] + 0.05) };
    });
  }, { pairs: contrastRoles, theme });
}

async function capture(page, testInfo, name) {
  if (process.env.LQ_CAPTURE !== '1' || testInfo.project.name !== 'chromium') return;
  const path = `${evidence}/screenshots/${name}.png`;
  await mkdir(dirname(path), { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path, fullPage: true, animations: 'disabled' });
}

test('production homepage assets, Vietnamese text and responsive navigation at five widths', async ({ page, browser }, info) => {
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('response', response => { if (response.status() >= 400) failures.push(response.status() + ' ' + response.url()); });
  await page.addInitScript(() => performance.setResourceTimingBufferSize(1000));
  for (const width of [360, 390, 768, 1280, 1920]) {
    await page.setViewportSize({ width, height: width === 1920 ? 1080 : 960 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Vào phòng\.Bắt sóng vui\./);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      font: document.fonts.check('600 24px "Be Vietnam Pro"', 'Bắt sóng vui'),
      target: document.querySelector('.join-controls button').getBoundingClientRect().height,
    }))).toMatchObject({ overflow: false, font: true, target: expect.any(Number) });
    expect(await page.getByRole('button', { name: 'Vào phòng' }).evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    await expect(page.getByRole('img', { name: /Nomi trăng khuyết/ })).toBeVisible();
    await page.locator('.topic-card').last().scrollIntoViewIfNeeded();
    await page.locator('img').evaluateAll(images => Promise.all(images.map(image => image.decode())));
    await page.evaluate(() => window.scrollTo(0, 0));
    await capture(page, info, `home-${width}-dark`);
    if (width < 701) {
      const menu = page.getByRole('button', { name: 'Menu' });
      await expect(menu).toHaveAttribute('aria-expanded', 'false');
      await menu.click();
      await expect(page.getByRole('navigation', { name: 'Điều hướng chính' })).toBeVisible();
      if (width === 390) await capture(page, info, 'navigation-390');
      await page.keyboard.press('Escape');
      await expect(menu).toBeFocused();
    } else {
      await expect(page.getByRole('navigation', { name: 'Điều hướng chính' }).getByRole('link')).toHaveCount(7);
    }
  }
  expect(failures).toEqual([]);
  if (process.env.LQ_CAPTURE === '1' && info.project.name === 'chromium') {
    // Fresh navigation, measure before scrolling or navigating to lazy routes.
    const cold = await browser.newPage({ viewport: { width: 1280, height: 960 } });
    await cold.goto(origin);
    await cold.getByRole('heading', { level: 1 }).waitFor();
    await cold.evaluate(() => document.fonts.ready);
    await cold.waitForLoadState('networkidle');
    const resources = await cold.evaluate(() => performance.getEntriesByType('resource').map(entry => ({
      file: new URL(entry.name).pathname, initiator: entry.initiatorType,
      bodyBytes: entry.decodedBodySize, encodedBytes: entry.encodedBodySize,
    })));
    const files = (await readdir('apps/web/dist', { recursive: true, withFileTypes: true })).filter(file => file.isFile());
    const output = await Promise.all(files.map(async file => {
      const name = join(file.parentPath, file.name);
      const bytes = await readFile(name);
      return { file: name.replaceAll('\\', '/'), bytes: bytes.length, gzipBytes: gzipSync(bytes).length };
    }));
    expect(resources.every(entry => !entry.file.includes('/account-') && !entry.file.includes('/pages-'))).toBe(true);
    expect(resources.filter(entry => /\.(js|css|ttf)$/.test(entry.file)).every(entry => entry.bodyBytes > 0)).toBe(true);
    await cold.getByRole('link', { name: 'Cài đặt', exact: true }).click();
    await expect(cold.getByRole('heading', { name: 'Cài đặt' })).toBeVisible();
    const lazy = await cold.evaluate(() => performance.getEntriesByType('resource')
      .map(entry => new URL(entry.name).pathname).filter(path => /\/pages-.*\.js$/.test(path)));
    expect(lazy).toHaveLength(1);
    await cold.getByRole('link', { name: 'Tài khoản', exact: true }).click();
    await expect(cold.getByRole('heading', { name: 'Đăng nhập' })).toBeVisible();
    const account = await cold.evaluate(() => performance.getEntriesByType('resource')
      .map(entry => new URL(entry.name).pathname).filter(path => /\/account-.*\.js$/.test(path)));
    expect(account).toHaveLength(1);
    await writeFile(`${evidence}/validation/performance.json`, JSON.stringify({
      browser: browser.version(), width: 1280,
      scope: 'Actual loopback resource timing and Vite build output. Gzip calculated separately, no WAN traffic measured.',
      resources, lazy, account, output, totalBuildBytes: output.reduce((sum, file) => sum + file.bytes, 0),
    }, null, 2) + '\n');
    await cold.close();
  }
});

test('keyboard join validation and truthful deferred routes', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Đến nội dung chính' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page.getByRole('button', { name: 'Vào phòng' })).toHaveCSS('transition-duration', '0s');
  const code = page.getByRole('textbox', { name: 'Mã phòng' });
  await code.fill('123');
  await code.press('Enter');
  await expect(code).toHaveAttribute('aria-invalid', 'true');
  await expect(code).toBeFocused();
  await code.fill('0034 5678');
  await code.press('Enter');
  await expect(page).toHaveURL(origin + '/join');
  await expect(page.getByRole('status')).toContainText('đang được phát triển');
  expect(page.url()).not.toContain('0034');
  await expect(page.locator('main')).toBeFocused();
  for (const path of ['/play', '/host', '/create', '/discover']) {
    await page.goto(path);
    await expect(page.getByText('Đang phát triển', { exact: true })).toBeVisible();
  }
  await page.goto('/host');
  await capture(page, info, 'unavailable-1280');
});

test('locale and theme persist through a reload and offline state has an accessible status', async ({ page, context }, info) => {
  await page.goto('/settings');
  await expect(page.getByRole('heading', { name: 'Cài đặt' })).toBeVisible();
  const dark = await contrast(page, 'dark');
  await page.getByRole('combobox', { name: 'Giao diện', exact: true }).selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const light = await contrast(page, 'light');
  for (const pair of [...dark, ...light]) expect(pair.ratio, JSON.stringify(pair)).toBeGreaterThanOrEqual(pair.minimum);
  if (process.env.LQ_CAPTURE === '1' && info.project.name === 'chromium') {
    await writeFile(`${evidence}/validation/contrast.json`, JSON.stringify([...dark, ...light], null, 2) + '\n');
  }
  await capture(page, info, 'settings-1280-light');
  await page.getByRole('combobox', { name: 'Ngôn ngữ', exact: true }).selectOption('en');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await page.getByRole('navigation').getByRole('link', { name: 'Home', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Join the room.');
  await capture(page, info, 'home-1280-light');
  await context.setOffline(true);
  await expect(page.getByRole('status')).toContainText('You are offline');
  await context.setOffline(false);
  await expect(page.getByRole('status')).toHaveCount(0);
});

test('real OIDC round trip, protected profile, Escape focus return and logout', async ({ page }, info) => {
  await page.goto('/profile');
  await expect(page).toHaveURL(/\/login\?status=required/);
  await expect(page.getByText('Đăng nhập để xem tài khoản của bạn.')).toBeVisible();
  await capture(page, info, 'login-1280');
  await page.getByRole('button', { name: 'Đăng nhập thử trên máy' }).click();
  await expect(page).toHaveURL(/^http:\/\/127\.0\.0\.1:8791\/authorize/);
  await page.getByRole('button', { name: 'Mây Thử Nghiệm' }).click();
  await expect(page).toHaveURL(origin + '/profile');
  await expect(page.getByRole('heading', { name: 'Mây Thử Nghiệm' })).toBeVisible();
  await capture(page, info, 'profile-1280');
  const logout = page.getByRole('button', { name: 'Đăng xuất', exact: true });
  await logout.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Hủy' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(logout).toBeFocused();
  await logout.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Đăng xuất' }).click();
  await expect(page).toHaveURL(origin + '/login');
  await expect.poll(async () => (await page.request.get('/api/v1/me')).status()).toBe(401);
});

test('route loading, service failure and not-found produce recoverable UI', async ({ page }, info) => {
  let release;
  const wait = new Promise(resolve => { release = resolve; });
  await page.route('**/api/v1/me', async route => {
    await wait;
    await route.fulfill({ status: 503, contentType: 'application/json', body: '{"ok":false}' });
  });
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Tài khoản' }).click();
  await expect(page.getByRole('status')).toContainText('Đang tải');
  await capture(page, info, 'loading-1280');
  release();
  await expect(page.getByRole('heading', { name: 'Không tải được trang' })).toBeVisible();
  await capture(page, info, 'error-1280');
  const missing = await page.goto('/missing-phase-one');
  expect(missing.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Không tìm thấy trang' })).toBeVisible();
  await capture(page, info, 'not-found-1280');
});
