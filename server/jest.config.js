export default {
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.js'],
  transform: {},
  globalSetup: '<rootDir>/tests/setup/global-setup.js',
  globalTeardown: '<rootDir>/tests/setup/global-teardown.js',
  setupFiles: ['<rootDir>/tests/setup/env.js'],
  // Các file test dùng chung một CSDL nên chạy tuần tự
  maxWorkers: 1,
}
