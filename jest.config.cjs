module.exports = {
  preset: "jest-expo",
  testMatch: ["<rootDir>/tests/**/*.test.ts", "<rootDir>/tests/**/*.test.tsx"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  testTimeout: 15000,
  transformIgnorePatterns: [
    "node_modules/(?!(?:.pnpm|react-native|@react-native|expo|@expo|react-navigation|@react-navigation|standard-navigation))",
  ],
};
