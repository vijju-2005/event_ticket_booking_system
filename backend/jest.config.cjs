module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/src"],
  testMatch: ["**/*.test.ts"],
  testTimeout: 120000,
  setupFiles: ["<rootDir>/src/tests/setup.ts"],
  collectCoverageFrom: ["src/**/*.ts", "!src/**/*.test.ts"]
};
