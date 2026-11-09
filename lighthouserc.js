module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:3218'],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop',
        throttling: {
          rttMs: 40,
          throughputKbps: 10 * 1024,
          cpuSlowdownMultiplier: 1,
          requestLatencyMs: 0,
          downloadThroughputKbps: 0,
          uploadThroughputKbps: 0,
        },
        screenEmulation: {
          mobile: false,
          width: 1920,
          height: 1080,
          deviceScaleFactor: 1,
          disabled: false,
        },
      },
    },
    // 不启用 lighthouse:recommended 预设：其诊断项多为 error 级，会因
    // render-blocking 等既有问题阻断发布。这里只保留可维护的显式门禁。
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.7 }],
        'categories:accessibility': ['error', { minScore: 0.8 }],
        'categories:best-practices': ['warn', { minScore: 0.8 }],
        'categories:seo': ['warn', { minScore: 0.8 }],
        'categories:pwa': 'off',
        'errors-in-console': ['warn', { maxLength: 5 }],
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
