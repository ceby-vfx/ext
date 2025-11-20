import { browserManager } from './browserManager.js';
import { logAction } from './logger.js';
import { buildResponse } from './responses.js';

const defaultTimeout = 30000;

export async function openUrl(params) {
  const { url, timeoutMs = defaultTimeout } = params;
  try {
    const page = await browserManager.ensurePage();
    await page.goto(url, { timeout: timeoutMs, waitUntil: 'load' });
    await page.waitForLoadState('domcontentloaded', { timeout: timeoutMs });

    const result = buildResponse({
      ok: true,
      message: `Opened ${url}`,
      data: { url: page.url() },
    });
    logAction('openUrl', params, result);
    return result;
  } catch (error) {
    const result = buildResponse({
      ok: false,
      message: `Failed to open ${url}`,
      error,
    });
    logAction('openUrl', params, result);
    return result;
  }
}

export async function click(params) {
  const { selector, timeoutMs = defaultTimeout, delayMs = 0 } = params;
  try {
    const page = await browserManager.ensurePage();
    await page.waitForSelector(selector, { timeout: timeoutMs });
    await page.click(selector, { delay: delayMs, timeout: timeoutMs });

    const result = buildResponse({
      ok: true,
      message: `Clicked ${selector}`,
    });
    logAction('click', params, result);
    return result;
  } catch (error) {
    const result = buildResponse({
      ok: false,
      message: `Failed to click ${selector}`,
      error,
    });
    logAction('click', params, result);
    return result;
  }
}

export async function check(params) {
  const { selector, text, timeoutMs = defaultTimeout } = params;

  if (!selector && !text) {
    const result = buildResponse({
      ok: false,
      message: 'Either selector or text must be provided',
    });
    logAction('check', params, result);
    return result;
  }

  try {
    const page = await browserManager.ensurePage();

    if (selector) {
      const element = await page.waitForSelector(selector, { timeout: timeoutMs });
      const elementText = await element.innerText();
      const innerHTML = await element.innerHTML();
      const result = buildResponse({
        ok: true,
        message: `Found selector ${selector}`,
        data: { text: elementText, html: innerHTML },
      });
      logAction('check', params, result);
      return result;
    }

    await page.waitForFunction(
      (value) => document.body && document.body.innerText && document.body.innerText.includes(value),
      text,
      { timeout: timeoutMs }
    );
    const pageText = await page.evaluate(() => document.body?.innerText || '');
    const result = buildResponse({
      ok: true,
      message: `Found text match for "${text}"`,
      data: { text: text, pageText },
    });
    logAction('check', params, result);
    return result;
  } catch (error) {
    const descriptor = selector ? `selector ${selector}` : `text "${text}"`;
    const result = buildResponse({
      ok: false,
      message: `Failed to find ${descriptor}`,
      error,
    });
    logAction('check', params, result);
    return result;
  }
}
