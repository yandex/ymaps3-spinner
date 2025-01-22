const coreConfig = require('@yandex/ymaps3-cli/jest.config');

module.exports = {
    ...coreConfig,
    transform: {
        ...coreConfig.transform,
        '^.+\\.jsx?$': [
            'ts-jest',
            {
                tsconfig: 'tsconfig.json',
                isolatedModules: true
            }
        ]
    },
    transformIgnorePatterns: ['node_modules/(?!(@yandex|spin.js)/)']
};
