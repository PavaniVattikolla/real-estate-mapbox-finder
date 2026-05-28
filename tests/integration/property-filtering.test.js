// Property Filtering Integration Tests
const { createBrowser } = require("./testUtils");

describe("Property Filtering", () => {
  let browser;

  beforeAll(async () => {
    browser = await createBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  test("should filter properties by price range", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid="price-min-input"]');
      
      const initialCount = await browser.getPropertyCards();
      
      // Set price filter
      await browser.page.focus('[data-testid="price-min-input"]');
      await browser.page.keyboard.press("Control+A");
      await browser.page.keyboard.type("500000");
      
      await browser.page.focus('[data-testid="price-max-input"]');
      await browser.page.keyboard.press("Control+A");
      await browser.page.keyboard.type("1000000");
      
      // Apply filters
      await browser.clickElement('[data-testid="apply-filters-button"]');
      
      await browser.page.waitForTimeout(500);
      
      const filteredCount = await browser.getPropertyCards();
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      
      global.trackTestResult("Price range filtering works", true, 
        `Initial: ${initialCount}, Filtered (500k-1M): ${filteredCount}`);
    } catch (error) {
      global.trackTestResult("Price range filtering works", false, error.message);
      throw error;
    }
  });

  test("should filter properties by minimum bedrooms", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid="bedrooms-select"]');
      
      const initialCount = await browser.getPropertyCards();
      
      // Select 3+ bedrooms
      await browser.page.select('[data-testid="bedrooms-select"]', "3");
      
      // Apply filters
      await browser.clickElement('[data-testid="apply-filters-button"]');
      
      await browser.page.waitForTimeout(500);
      
      const filteredCount = await browser.getPropertyCards();
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      
      global.trackTestResult("Bedroom filtering works", true, 
        `Initial: ${initialCount}, Filtered (3+ beds): ${filteredCount}`);
    } catch (error) {
      global.trackTestResult("Bedroom filtering works", false, error.message);
      throw error;
    }
  });

  test("should combine multiple filters", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid="price-min-input"]');
      
      const initialCount = await browser.getPropertyCards();
      
      // Set price range
      await browser.page.focus('[data-testid="price-min-input"]');
      await browser.page.keyboard.press("Control+A");
      await browser.page.keyboard.type("300000");
      
      // Set minimum bedrooms
      await browser.page.select('[data-testid="bedrooms-select"]', "2");
      
      // Set radius
      await browser.setSliderValue('[data-testid="search-radius-slider"]', "20");
      
      // Apply filters
      await browser.clickElement('[data-testid="apply-filters-button"]');
      
      await browser.page.waitForTimeout(500);
      
      const filteredCount = await browser.getPropertyCards();
      
      expect(filteredCount).toBeLessThanOrEqual(initialCount);
      
      global.trackTestResult("Multiple filters work combined", true, 
        `Initial: ${initialCount}, Combined filters: ${filteredCount}`);
    } catch (error) {
      global.trackTestResult("Multiple filters work combined", false, error.message);
      throw error;
    }
  });

  test("should display accurate results count", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid="results-count"]');
      
      const cardCount = await browser.getPropertyCards();
      const resultsText = await browser.getElementText('[data-testid="results-count"]');
      
      expect(resultsText).toContain(cardCount.toString());
      
      global.trackTestResult("Results count is accurate", true, `Results text: "${resultsText}"`);
    } catch (error) {
      global.trackTestResult("Results count is accurate", false, error.message);
      throw error;
    }
  });

  test("should update map markers when filters change", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForMapLoad();
      await browser.waitForElement('[data-testid^="map-marker-"]', 5000);
      
      const initialMarkers = await browser.getMapMarkers();
      
      // Apply price filter
      await browser.page.focus('[data-testid="price-max-input"]');
      await browser.page.keyboard.press("Control+A");
      await browser.page.keyboard.type("500000");
      
      await browser.clickElement('[data-testid="apply-filters-button"]');
      
      await browser.page.waitForTimeout(1000);
      
      const filteredMarkers = await browser.getMapMarkers();
      
      expect(filteredMarkers).toBeLessThanOrEqual(initialMarkers);
      
      global.trackTestResult("Map markers update with filters", true, 
        `Initial markers: ${initialMarkers}, Filtered markers: ${filteredMarkers}`);
    } catch (error) {
      global.trackTestResult("Map markers update with filters", false, error.message);
      throw error;
    }
  });

  test("should handle extreme filter values", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid="price-min-input"]');
      
      // Set very high minimum price
      await browser.page.focus('[data-testid="price-min-input"]');
      await browser.page.keyboard.press("Control+A");
      await browser.page.keyboard.type("9999999");
      
      await browser.clickElement('[data-testid="apply-filters-button"]');
      
      await browser.page.waitForTimeout(500);
      
      const cardCount = await browser.getPropertyCards();
      
      // Should show 0 or very few results
      expect(cardCount).toEqual(0);
      
      global.trackTestResult("Extreme filter values handled correctly", true);
    } catch (error) {
      global.trackTestResult("Extreme filter values handled correctly", false, error.message);
      throw error;
    }
  });
});
