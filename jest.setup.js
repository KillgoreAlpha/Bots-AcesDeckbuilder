// Optional: configure or set up a testing framework before each test.
// If you delete this file, remove `setupFilesAfterEnv` from `jest.config.js`

// Used for __tests__/testing-library.js
// Learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Polyfill fetch for Node environment
global.fetch = jest.fn();

// Mock environment variables for tests
process.env.DATABASE_URL = 'postgresql://testuser:testpass@localhost:5432/testdb';
process.env.NEXTAUTH_SECRET = 'test-secret-key-for-testing-only';
process.env.NEXTAUTH_URL = 'http://localhost:3000';

// Suppress console errors during tests for cleaner output
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    // Suppress specific known test warnings
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Not implemented: HTMLFormElement.prototype.submit') ||
       args[0].includes('Warning: ReactDOM.render') ||
       args[0].includes('[next-auth][error]'))
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});