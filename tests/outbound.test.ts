import { runOutboundScenario } from '../src/outbound';

describe('outbound scenario', () => {
  test('runOutboundScenario returns CallResultData', async () => {
    const result = await runOutboundScenario(
      {} as any,
      'test-agent-123',
      '+11234567890'
    );
    expect(result).toHaveProperty('callId');
    expect(result).toHaveProperty('type');
    expect(result.type).toBe('outbound');
    expect(result).toHaveProperty('status');
    expect(result).toHaveProperty('duration');
    expect(result).toHaveProperty('voicemailDetected');
  });
});
