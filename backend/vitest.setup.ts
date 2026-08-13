import { vi } from 'vitest';

process.env.LOG_LEVEL = 'silent';

// Silence console.log during tests
global.console.log = vi.fn();
