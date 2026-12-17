/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/__tests__'],
  testMatch: ['**/*.test.ts'],
  moduleNameMapper: {
    '^@vendora/shared$': '<rootDir>/../shared/src/index.ts'
  },
  clearMocks: true,
  testTimeout: 30000
};

