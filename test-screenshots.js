const playwright = require('playwright');

(async () => {
  const browser = await playwright.chromium.launch();
  const page = await browser.newPage();
  await page.setViewportSize({ width: 1280, height: 720 });
  
  console.log('Navigating to http://127.0.0.1:8080...');
  await page.goto('http://127.0.0.1:8080');
  
  console.log('Taking screenshot 1 (splash screen)...');
  await page.screenshot({ path: 'screenshot1-splash.png' });
  
  console.log('Waiting 4 seconds...');
  await page.waitForTimeout(4000);
  
  console.log('Taking screenshot 2 (question screen)...');
  await page.screenshot({ path: 'screenshot2-question.png' });
  
  await browser.close();
  console.log('Done! Screenshots saved.');
})();
