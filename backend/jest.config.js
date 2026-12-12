export default {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  transform: {},
  setupFiles: ['<rootDir>/tests/setupEnv.js'],
  testTimeout: 300000,
  maxWorkers: 1,
  clearMocks: true,
  silent: true,
};
