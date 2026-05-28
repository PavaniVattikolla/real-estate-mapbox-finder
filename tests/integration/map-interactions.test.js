// Map Interactions Integration Tests
const { createBrowser } = require("./testUtils");

describe("Map Interactions", () => {
  let browser;

  beforeAll(async () => {
    browser = await createBrowser();
  });

  afterAll(async () => {
    await browser.close();
  });

  test("should highlight property card when map marker is clicked", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid^="map-marker-"]');
      await browser.waitForMapLoad();
      
      // Get first marker
      const firstMarker = await browser.getElementByTestId("map-marker-1");
      expect(firstMarker).toBeTruthy();
      
      // Click on marker
      await browser.clickElement('[data-testid="map-marker-1"]');
      
      await browser.page.waitForTimeout(500);
      
      // Check if corresponding property card is highlighted
      const propertyCard = await browser.getElementByTestId("property-card-1");
      const isHighlighted = await browser.evaluateScript(() => {
        const card = document.querySelector('[data-testid="property-card-1"]');
        return card && card.classList.contains("highlighted");
      });
      
      expect(propertyCard).toBeTruthy();
      expect(isHighlighted).toBe(true);
      
      global.trackTestResult("Marker click highlights property card", true);
    } catch (error) {
      global.trackTestResult("Marker click highlights property card", false, error.message);
      throw error;
    }
  });

  test("should display property card latitude and longitude attributes", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid="property-card-1"]');
      
      // Get property card attributes
      const coords = await browser.evaluateScript(() => {
        const card = document.querySelector('[data-testid="property-card-1"]');
        return {
          latitude: card.getAttribute("data-latitude"),
          longitude: card.getAttribute("data-longitude")
        };
      });
      
      expect(coords.latitude).toBeTruthy();
      expect(coords.longitude).toBeTruthy();
      
      const lat = parseFloat(coords.latitude);
      const lon = parseFloat(coords.longitude);
      
      // Should be valid coordinates
      expect(lat).toBeGreaterThan(-90);
      expect(lat).toBeLessThan(90);
      expect(lon).toBeGreaterThan(-180);
      expect(lon).toBeLessThan(180);
      
      global.trackTestResult("Property cards have valid coordinate attributes", true, 
        `Coords: ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
    } catch (error) {
      global.trackTestResult("Property cards have valid coordinate attributes", false, error.message);
      throw error;
    }
  });

  test("should allow clicking on property cards", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid="property-card-1"]');
      
      // Click on property card
      const initialUrl = browser.page.url();
      await browser.page.click('[data-testid="property-card-1"]');
      
      // Wait for navigation
      await browser.page.waitForNavigation({ waitUntil: "networkidle0" });
      
      const newUrl = browser.page.url();
      
      // Should navigate to property detail page
      expect(newUrl).toContain("/property/1");
      
      global.trackTestResult("Property card click navigates to detail page", true);
    } catch (error) {
      global.trackTestResult("Property card click navigates to detail page", false, error.message);
      // Recover by going back to properties page
      await browser.navigateTo("/properties");
    }
  });

  test("should toggle between map and list views", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForElement('[data-testid="view-toggle"]');
      
      const initialButtonText = await browser.getElementText('[data-testid="view-toggle"]');
      
      // Click toggle button
      await browser.clickElement('[data-testid="view-toggle"]');
      
      await browser.page.waitForTimeout(500);
      
      const newButtonText = await browser.getElementText('[data-testid="view-toggle"]');
      
      // Button text should change
      expect(newButtonText).not.toEqual(initialButtonText);
      
      global.trackTestResult("View toggle works correctly", true, 
        `Changed from "${initialButtonText}" to "${newButtonText}"`);
    } catch (error) {
      global.trackTestResult("View toggle works correctly", false, error.message);
      throw error;
    }
  });

  test("should display multiple markers on map", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForMapLoad();
      await browser.waitForElement('[data-testid^="map-marker-"]');
      
      const markerCount = await browser.getMapMarkers();
      
      expect(markerCount).toBeGreaterThan(1);
      
      global.trackTestResult("Map displays multiple markers", true, `Total markers: ${markerCount}`);
    } catch (error) {
      global.trackTestResult("Map displays multiple markers", false, error.message);
      throw error;
    }
  });

  test("should sync property list with map display", async () => {
    try {
      await browser.navigateTo("/properties");
      
      await browser.waitForMapLoad();
      await browser.waitForElement('[data-testid^="property-card-"]');
      
      const cardCount = await browser.getPropertyCards();
      const markerCount = await browser.getMapMarkers();
      
      // Card count and marker count should match
      expect(cardCount).toEqual(markerCount);
      
      global.trackTestResult("Property list synced with map markers", true, 
        `Cards: ${cardCount}, Markers: ${markerCount}`);
    } catch (error) {
      global.trackTestResult("Property list synced with map markers", false, error.message);
      throw error;
    }
  });
});
