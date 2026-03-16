import type { Config } from "jest";
import nextJest from "next/jest.js";

/**
 * Jest Configuration — Phase 5
 * Uses next/jest for SWC transforms + module alias resolution
 * Per TESTING.md §2: jest + @testing-library/react
 */

const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  displayName: "project-architect",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testMatch: [
    "<rootDir>/tests/unit/**/*.test.ts",
    "<rootDir>/tests/unit/**/*.test.tsx",
  ],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  collectCoverageFrom: [
    "lib/**/*.ts",
    "app/actions/**/*.ts",
    "app/components/**/*.tsx",
    "!**/*.d.ts",
    "!**/node_modules/**",
  ],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "text-summary"],
};

export default createJestConfig(config);
