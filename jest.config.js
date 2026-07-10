const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  // Add more setup options before each test is run
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    // Handle module aliases (this will be automatically configured for you based on your tsconfig.json paths)
    '^@/components/(.*)$': '<rootDir>/components/$1',
    '^@/lib/(.*)$': '<rootDir>/lib/$1',
    '^@/pages/(.*)$': '<rootDir>/pages/$1',
  },
  testEnvironment: 'jsdom',
  // Test timeout for slow tests
  testTimeout: 10000,
  // Ignore integration test patterns that require database
  testPathIgnorePatterns: [
    '/node_modules/',
    '/.next/',
    '/out/',
    '/.claude/vendor/',
    // Comment out to run integration tests with a real database
    '__tests__/database-integration.test.js',
    '__tests__/schema-updates.test.js',
    '__tests__/deck-validation-comprehensive.test.js',
    '__tests__/api-endpoints.test.js',
  ],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig)