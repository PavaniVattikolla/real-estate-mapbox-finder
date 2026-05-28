// Test setup and utilities
const fs = require("fs");
const path = require("path");

// Ensure test-results directory exists
const testResultsDir = path.join(__dirname, "../test-results");
if (!fs.existsSync(testResultsDir)) {
  fs.mkdirSync(testResultsDir, { recursive: true });
}

// Create screenshots directory
const screenshotsDir = path.join(testResultsDir, "screenshots");
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

// Global test timeout
jest.setTimeout(30000);

// Helper function to track test results
global.testResults = {
  passed: 0,
  failed: 0,
  tests: []
};

// Helper to add test result
global.trackTestResult = (testName, passed, details = "") => {
  global.testResults.tests.push({
    name: testName,
    passed,
    details,
    timestamp: new Date().toISOString()
  });
  if (passed) {
    global.testResults.passed++;
  } else {
    global.testResults.failed++;
  }
};

// Afterall hook to write test results
afterAll(async () => {
  const reportPath = path.join(testResultsDir, "integration-report.json");
  const geospatialPath = path.join(testResultsDir, "geospatial-test-summary.json");

  const integrationReport = {
    timestamp: new Date().toISOString(),
    totalTests: global.testResults.tests.length,
    passed: global.testResults.passed,
    failed: global.testResults.failed,
    passRate: global.testResults.tests.length > 0 
      ? ((global.testResults.passed / global.testResults.tests.length) * 100).toFixed(2) + "%"
      : "0%",
    tests: global.testResults.tests
  };

  fs.writeFileSync(reportPath, JSON.stringify(integrationReport, null, 2));

  // Create geospatial-specific summary
  const geospatialTests = global.testResults.tests.filter(t => 
    t.name.includes("geospatial") || t.name.includes("radius") || t.name.includes("boundary") || t.name.includes("distance")
  );

  const geospatialSummary = {
    timestamp: new Date().toISOString(),
    totalGeospatialTests: geospatialTests.length,
    passed: geospatialTests.filter(t => t.passed).length,
    failed: geospatialTests.filter(t => !t.passed).length,
    tests: geospatialTests
  };

  fs.writeFileSync(geospatialPath, JSON.stringify(geospatialSummary, null, 2));
});
