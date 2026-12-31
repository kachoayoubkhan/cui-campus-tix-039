const nextJest = require('next/jest');
module.exports = nextJest({dir: './'})({
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['@testing-library/jest-dom'],
  testMatch: ['<rootDir>/tests/**/*.test.tsx'],
  moduleNameMapper: {'^@/(.*)$': '<rootDir>/$1'},
});
