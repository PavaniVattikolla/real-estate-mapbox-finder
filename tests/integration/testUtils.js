// Test utilities for Puppeteer tests
const puppeteer = require("puppeteer");
const path = require("path");
const fs = require("fs");

const APP_URL = process.env.APP_URL || "http://localhost:3006";
const SCREENSHOT_DIR = path.join(__dirname, "../test-results/screenshots");

class TestBrowser {
  constructor() {
    this.browser = null;
    this.page = null;
    this.screenshotCount = 0;
  }

  async launch() {
    this.browser = await puppeteer.launch({
      headless: process.env.PUPPETEER_HEADLESS !== "false",
      args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu"]
    });
    this.page = await this.browser.newPage();
    this.page.setDefaultNavigationTimeout(30000);
    this.page.setDefaultTimeout(5000);
  }

  async close() {
    if (this.page) await this.page.close();
    if (this.browser) await this.browser.close();
  }

  async navigateTo(path) {
    await this.page.goto(`${APP_URL}${path}`, { waitUntil: "networkidle0" });
  }

  async waitForElement(selector, timeout = 5000) {
    await this.page.waitForSelector(selector, { timeout });
    return await this.page.$(selector);
  }

  async waitForFunction(fn, timeout = 5000) {
    await this.page.waitForFunction(fn, { timeout });
  }

  async clickElement(selector) {
    await this.page.click(selector);
  }

  async typeInElement(selector, text) {
    await this.page.focus(selector);
    await this.page.keyboard.type(text);
  }

  async getElementText(selector) {
    return await this.page.$eval(selector, (el) => el.textContent);
  }

  async getElementValue(selector) {
    return await this.page.$eval(selector, (el) => el.value);
  }

  async setSliderValue(selector, value) {
    await this.page.$eval(selector, (el, val) => {
      el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }, value);
  }

  async getElementsByTestId(testId) {
    return await this.page.$$(`[data-testid="${testId}"]`);
  }

  async getElementByTestId(testId) {
    return await this.page.$(`[data-testid="${testId}"]`);
  }

  async countElements(selector) {
    return await this.page.$$eval(selector, (els) => els.length);
  }

  async evaluateScript(fn) {
    return await this.page.evaluate(fn);
  }

  async takeScreenshot(name) {
    const filename = path.join(SCREENSHOT_DIR, `${this.screenshotCount++}-${name}.png`);
    await this.page.screenshot({ path: filename });
    return filename;
  }

  async scrollTo(selector) {
    await this.page.$eval(selector, (el) => {
      el.scrollIntoView();
    });
  }

  async waitForMapLoad() {
    await this.waitForFunction(() => window.mapboxMapLoaded === true, 10000);
  }

  async drawPolygon(coordinates) {
    // Simulate polygon drawing by dispatching mouse events
    for (let i = 0; i < coordinates.length; i++) {
      const [x, y] = coordinates[i];
      await this.page.mouse.move(x, y);
      if (i === 0) {
        await this.page.mouse.down();
      } else if (i === coordinates.length - 1) {
        await this.page.mouse.up();
      }
      await this.page.waitForTimeout(100);
    }
  }

  async getMapCenter() {
    return await this.evaluateScript(() => {
      if (window.mapboxMap) {
        const center = window.mapboxMap.getCenter();
        return { lat: center.lat, lng: center.lng };
      }
      return null;
    });
  }

  async getPropertyCards() {
    return await this.countElements('[data-testid^="property-card-"]');
  }

  async getMapMarkers() {
    return await this.countElements('[data-testid^="map-marker-"]');
  }
}

async function createBrowser() {
  const browser = new TestBrowser();
  await browser.launch();
  return browser;
}

async function clearLocalStorage(page) {
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
}

module.exports = {
  TestBrowser,
  createBrowser,
  clearLocalStorage,
  APP_URL
};
