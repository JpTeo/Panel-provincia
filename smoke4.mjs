import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (msg) => { if (msg.type() === 'error' && !msg.text().includes('404')) errors.push('console.error: ' + msg.text()); });

const shot = (label) => page.screenshot({ path: `/tmp/claude-1000/-home-roma/0e1462e1-aa76-4815-b17e-6299666a2694/scratchpad/${label}.png` });

await page.goto('http://localhost:5184/', { waitUntil: 'networkidle' });
await page.getByText('Fondos', { exact: true }).click();
await page.waitForTimeout(200);
await page.fill('input[type=email]', 'test@test.com');
await page.fill('input[type=password]', '1234');
await page.click('button[type=submit]');
await page.waitForTimeout(600);
await shot('company-credentials-error');
console.log('after requestCode attempt, body:', (await page.textContent('body'))?.slice(0, 400));

// admin flow without env configured
await page.click('text=Volver');
await page.click('text=Volver');
await page.click('text=Ingresar como Grupo Provincia');
await page.fill('input[type=text]', 'admin');
await page.fill('input[type=password]', 'admin');
await page.click('button[type=submit]');
await page.waitForTimeout(400);
await shot('admin-not-configured');
console.log('admin attempt body:', (await page.textContent('body'))?.slice(0, 400));

await browser.close();
console.log('ERRORS:', JSON.stringify(errors, null, 2));
