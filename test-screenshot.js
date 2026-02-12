const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 720 });
  await page.goto('http://127.0.0.1:8080');
  await page.screenshot({ path: 'screenshot1-splash.png' });
  await page.waitForTimeout(4000);
  await page.screenshot({ path: 'screenshot2-question.png' });
  await browser.close();
})();
