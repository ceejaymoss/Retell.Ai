import { runInboundScenario } from '../src/inbound';

describe('inbound scenario', () => {
  test('runInboundScenario returns CallResultData', async () => {
    const result = await runInboundScenario(
      {} as any,
      'test-agent-123',
      '+10987654321'
    );
    expect(result).toHaveProperty('callId');
    expect(result).toHaveProperty('type');
    expect(result.type).toBe('inbound');
    expect(result).toHaveProperty('status');
    expect(result).toHaveProperty('voicemailDetected');
  });
});
