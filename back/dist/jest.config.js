"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    testMatch: [
        '<rootDir>/test/**/*.spec.ts',
        '<rootDir>/test/**/*.e2e-spec.ts'
    ],
    moduleFileExtensions: ['ts', 'js', 'json'],
    roots: ['<rootDir>'],
    setupFiles: ['<rootDir>/test/setup-env.ts'],
    setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
    // ускоряет работу с ES-модулями
    transform: { '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.json' }] },
    collectCoverage: true,
    collectCoverageFrom: ['<rootDir>/**/*.ts', '!<rootDir>/**/node_modules/**', '!<rootDir>/**/dist/**'],
    coverageReporters: ['text', 'lcov']
};
exports.default = config;
