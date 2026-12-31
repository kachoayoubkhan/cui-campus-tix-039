import { chromium } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { stripVTControlCharacters } from 'node:util';
import assert from 'node:assert/strict';

const output = stripVTControlCharacters(readFileSync('test-run.log','utf8'));
assert.match(output, /Tests:\s+2 passed/);
assert.match(output, /3 passed \(/);
mkdirSync('evidence', {recursive:true});
writeFileSync('evidence/tests.txt', output);
const channel = existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? 'chrome' : undefined;
const browser = await chromium.launch({channel});
try {
  const page = await browser.newPage({viewport: {width:1280,height:450}, deviceScaleFactor:1.25});
  await page.setContent('<style>body{background:#171938;color:#fffdf7;margin:36px}strong{color:#ffdf70}pre,strong{white-space:pre-wrap;overflow-wrap:anywhere;font:18px/1.5 Consolas,monospace}</style><strong>npm test</strong><pre></pre>');
  await page.locator('pre').evaluate((pre, text) => {pre.textContent = text;}, output);
  await page.screenshot({path:'evidence/tests.png',fullPage:true});
} finally {
  await browser.close();
}
