module.exports = {
  preset: '@react-native/jest-preset',
  collectCoverageFrom: ['src/utils/**/*.ts', 'src/store/tasksSlice.ts'],
  coverageDirectory: 'coverage',
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@reduxjs/toolkit|immer)/)',
  ],
};
