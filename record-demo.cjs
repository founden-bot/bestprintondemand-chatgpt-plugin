// Records https://bestprintondemand.co/review/chatgpt-plugin-demo?play=1, the plugin's review cases run live against its MCP server, to video for the ChatGPT plugin review. Run by .github/workflows/record-demo.yml.
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2] || 'video-raw';
  const url = 'https://bestprintondemand.co/review/chatgpt-plugin-demo?play=1';
  const browser = await chromium.launch();
  const major = browser.version().split('.')[0];
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: out, size: { width: 1280, height: 800 } },
    userAgent: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`,
  });
  const page = await context.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.log('console error:', m.text().slice(0, 200)); });
  page.on('response', (r) => { if (r.url().includes('/mcp')) console.log('mcp', r.status()); });
  const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  console.log('status', res && res.status());
  await page.waitForFunction(() => document.body.dataset.demoDone === '1', null, { timeout: 180000 });
  const states = await page.$$eval('li span.text-sm', (els) => els.map((e) => e.textContent));
  console.log('cases', JSON.stringify(states));
  await context.close();
  await browser.close();
  if (!states.length || states.some((s) => !/^Answered in/.test(s || ''))) { console.error('not every case answered'); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
