// Optional browser QA. Build first, then run with Playwright available in NODE_PATH.
// node scripts/mobile-layout.cjs <multi-slide.ppt> <multi-slide.pptx>
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { PDFDocument } = require('pdf-lib');

const sizes = [[320,568], [360,800], [568,320], [800,1280], [1280,800], [1366,768]];
async function check(page, selector) {
  await page.waitForSelector(selector);
  for (const [width, height] of sizes) {
    await page.setViewportSize({width, height});
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    const clipped = await page.locator(selector).evaluateAll(nodes => nodes.filter(node => {
      const rect = node.getBoundingClientRect();
      return rect.left < -1 || rect.right > innerWidth + 1 || node.scrollWidth > node.clientWidth + 1 ||
        (node.matches('.settings-modal-card, .ppt-stage') && (rect.top < -1 || rect.bottom > innerHeight + 1));
    }).map(node => node.className));
    assert.deepEqual(clipped, [], width + 'x' + height + ' ' + selector);
  }
  console.log('PASS', selector, sizes.length, 'viewports');
}

async function main() {
  const { preview } = await import('vite');
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH});
  let server;
  try {
    server = await preview({preview:{host:'127.0.0.1', port:5198, strictPort:true}});
    const page = await browser.newPage({hasTouch:true, isMobile:true});
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => { errors.push(dialog.message()); void dialog.dismiss(); });
    await page.goto('http://127.0.0.1:5198');
    await check(page, '.start-home, .start-card, .start-card-header, .start-dropzone');
    await page.getByRole('button',{name:'환경 설정'}).click();
    await check(page, '.settings-modal-card, .settings-grid');
    await page.keyboard.press('Escape');
    const picker = page.locator('input[accept*="ppt"]').first();
    for (const file of process.argv.slice(2)) {
      await picker.setInputFiles(file);
      const count = await page.locator('.ppt-stage img').evaluate(async img => {
        await img.decode();
        return Number(document.querySelector('.ppt-reader nav span').textContent.split('/')[1]);
      });
      assert(count > 1);
      await check(page, '.ppt-reader, .ppt-stage, .ppt-reader nav');
      for (let i=2; i<=count; i++) {
        if (i === 2) await page.keyboard.press('ArrowRight');
        else await page.getByRole('button',{name:'다음'}).click();
        await page.getByAltText('슬라이드 ' + i, {exact:true}).evaluate(img => img.decode());
      }
      console.log('PASS', count, 'slides');
      await page.getByRole('button',{name:'닫기'}).click();
    }
    const pdf = await PDFDocument.create();
    pdf.addPage([960,540]);
    pdf.addPage([400,560]);
    await picker.setInputFiles({name:'수업.pdf',mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())});
    await page.waitForSelector('.pdf-scroll-viewport');
    await check(page, '.app-container, .presentation-stage-wrapper');
    await page.reload();
    await page.getByText('노트 시작',{exact:true}).click();
    await page.waitForSelector('.note-scroll');
    await check(page, '.app-container, .notebook-workspace');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
    await server?.close();
  }
}
main().catch(error => {console.error(error);process.exitCode=1;});
