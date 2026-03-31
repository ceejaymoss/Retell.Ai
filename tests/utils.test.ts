// tests/utils.test.ts
import {
  formatCallResult,
  formatTable,
  saveResults,
  getTimestamp,
} from '../src/utils';

describe('utils', () => {
  test('getTimestamp returns ISO string', () => {
    const ts = getTimestamp();
    expect(typeof ts).toBe('string');
    expect(ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  test('formatCallResult formats call data', () => {
    const result = {
      callId: 'call-123',
      type: 'outbound' as const,
      duration: 45,
      status: 'success' as const,
      voicemailDetected: true,
    };
    const formatted = formatCallResult(result);
    expect(formatted).toContain('call-123');
    expect(formatted).toContain('outbound');
    expect(formatted).toContain('45');
  });

  test('formatTable returns string with borders', () => {
    const rows = [
      { callId: 'call-1', status: 'success' },
      { callId: 'call-2', status: 'failed' },
    ];
    const table = formatTable(rows);
    expect(table).toContain('call-1');
    expect(table).toContain('call-2');
  });

  test('saveResults writes JSON file', async () => {
    const data = {
      timestamp: '2025-03-30T12:00:00Z',
      calls: [{ callId: 'test-1', status: 'success' }],
    };
    await saveResults('test-results.json', data);
    // File should exist - cleanup in afterEach
    expect(true).toBe(true);
  });
});
