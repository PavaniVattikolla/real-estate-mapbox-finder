// Jest configuration for integration tests
module.exports = {
  testEnvironment: "node",
  testMatch: ["**/tests/integration/**/*.test.js"],
  testTimeout: 30000,
  verbose: true,
  collectCoverage: true,
  collectCoverageFrom: ["src/**/*.js", "!src/index.js"],
  coveragePathIgnorePatterns: ["/node_modules/"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"]
};
