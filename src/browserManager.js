import { chromium } from 'playwright';

class BrowserManager {
  constructor() {
    this.browser = null;
    this.context = null;
    this.page = null;
  }

  async ensurePage() {
    if (!this.browser) {
      this.browser = await chromium.launch({ headless: true });
    }

    if (!this.context || this.context.isClosed()) {
      this.context = await this.browser.newContext();
    }

    if (!this.page || this.page.isClosed()) {
      this.page = await this.context.newPage();
    }

    return this.page;
  }

  async dispose() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.context = null;
      this.page = null;
    }
  }
}

export const browserManager = new BrowserManager();
