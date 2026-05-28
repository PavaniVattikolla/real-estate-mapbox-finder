// Map Initialization Integration Tests
const { createBrowser } = require("./testUtils");

describe("Map Initialization", () => {
  let browser;

  beforeAll(async () => {
    browser = await createBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  test("should load properties page with all required elements", async () => {
    try {
      await browser.navigateTo("/properties");
      
      // Wait for page to load
      await browser.waitForElement('[data-testid="properties-container"]');
      
      // Verify required elements exist
      const mapContainer = await browser.getElementByTestId("map-container");
      const propertyList = await browser.getElementByTestId("property-list");
      const viewToggle = await browser.getElementByTestId("view-toggle");
      
      expect(mapContainer).toBeTruthy();
      expect(propertyList).toBeTruthy();
      expect(viewToggle).toBeTruthy();
      
      global.trackTestResult("Properties page loads with required elements", true);
    } catch (error) {
      global.trackTestResult("Properties page loads with required elements", false, error.message);
      throw error;
    }
  });

  test("should initialize map and display map-loaded indicator", async () => {
    try {
      await browser.navigateTo("/properties");
      
      // Wait for map to be loaded
      await browser.waitForElement('[data-testid="map-loaded"]', 10000);
      
      const mapLoaded = await browser.getElementByTestId("map-loaded");
      expect(mapLoaded).toBeTruthy();
      
      global.trackTestResult("Map initializes and shows loaded indicator", true);
    } catch (error) {
      global.trackTestResult("Map initializes and shows loaded indicator", false, error.message);
      throw error;
    }
  });

  test("should display property markers on the map", async () => {
    try {
      await browser.navigateTo("/properties");
      
      // Wait for map to load
      await browser.waitForMapLoad();
      
      // Wait for markers to appear
      await browser.waitForElement('[data-testid^="map-marker-"]');
      
      // Count markers
      const markerCount = await browser.countElements('[data-testid^="map-marker-"]');
      
      expect(markerCount).toBeGreaterThan(0);
      expect(markerCount).toBeLessThanOrEqual(31); // We have 31 properties
      
      global.trackTestResult("Map displays property markers", true, `Found ${markerCount} markers`);
    } catch (error) {
      global.trackTestResult("Map displays property markers", false, error.message);
      throw error;
    }
  });

  test("should display all required filter elements", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid="location-autocomplete"]');
      
      // Verify all filter elements exist
      const locationInput = await browser.getElementByTestId("location-autocomplete");
      const radiusSlider = await browser.getElementByTestId("search-radius-slider");
      const priceMin = await browser.getElementByTestId("price-min-input");
      const priceMax = await browser.getElementByTestId("price-max-input");
      const bedrooms = await browser.getElementByTestId("bedrooms-select");
      const drawBoundary = await browser.getElementByTestId("draw-boundary-button");
      const applyFilters = await browser.getElementByTestId("apply-filters-button");
      const resultsCount = await browser.getElementByTestId("results-count");
      
      expect(locationInput).toBeTruthy();
      expect(radiusSlider).toBeTruthy();
      expect(priceMin).toBeTruthy();
      expect(priceMax).toBeTruthy();
      expect(bedrooms).toBeTruthy();
      expect(drawBoundary).toBeTruthy();
      expect(applyFilters).toBeTruthy();
      expect(resultsCount).toBeTruthy();
      
      global.trackTestResult("All filter elements are present", true);
    } catch (error) {
      global.trackTestResult("All filter elements are present", false, error.message);
      throw error;
    }
  });

  test("should display property cards with all required info", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid^="property-card-"]');
      
      // Get first property card
      const cards = await browser.countElements('[data-testid^="property-card-"]');
      expect(cards).toBeGreaterThan(0);
      
      // Verify first card has required elements
      const firstCardElement = await browser.getElementByTestId("property-card-1");
      const titleElement = await browser.getElementByTestId("property-title-1");
      const priceElement = await browser.getElementByTestId("property-price-1");
      const addressElement = await browser.getElementByTestId("property-address-1");
      const saveButton = await browser.getElementByTestId("save-property-1");
      
      expect(firstCardElement).toBeTruthy();
      expect(titleElement).toBeTruthy();
      expect(priceElement).toBeTruthy();
      expect(addressElement).toBeTruthy();
      expect(saveButton).toBeTruthy();
      
      global.trackTestResult("Property cards display all required information", true, `Found ${cards} property cards`);
    } catch (error) {
      global.trackTestResult("Property cards display all required information", false, error.message);
      throw error;
    }
  });
});
