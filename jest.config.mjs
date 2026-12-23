const config = {
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'node',
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { useESM: true }],
    // connect-redis v11+ is ESM-only: compile it to CommonJS for Jest
    '^.+/node_modules/connect-redis/.+\\.js$': ['ts-jest', { tsconfig: { allowJs: true } }],
  },
  extensionsToTreatAsEsm: ['.ts', '.tsx'],
  // connect-redis only exports an "import" condition, which Jest's CommonJS resolver can't see
  moduleNameMapper: { '^connect-redis$': '<rootDir>/node_modules/connect-redis/dist/connect-redis.js' },
  transformIgnorePatterns: ['/node_modules/(?!connect-redis/)'],

  // keep your existing bits:
  collectCoverageFrom: ['server/**/*.{ts,js,jsx,mjs}', '!server/forms/**'],
  testMatch: ['<rootDir>/server/**/?(*.)(cy|test).{ts,js,jsx,mjs}'],
  testPathIgnorePatterns: ['/node_modules/'],
  reporters: [
    'default',
    ['jest-junit', { outputDirectory: 'test_results/jest/' }],
    ['./node_modules/jest-html-reporter', { outputPath: 'test_results/unit-test-reports.html' }],
  ],
  moduleFileExtensions: ['web.js', 'js', 'json', 'node', 'ts', 'tsx'],
}

export default config
