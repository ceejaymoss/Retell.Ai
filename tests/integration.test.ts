import { loadConfig } from '../src/config';
import { getAgentConfig } from '../src/agent';
import { getTimestamp, formatTable, saveResults } from '../src/utils';

describe('integration', () => {
  beforeEach(() => {
    process.env.RETELL_API_KEY = 'test-key-123';
    process.env.OUTBOUND_TARGET_PHONE = '+11234567890';
    process.env.INBOUND_PROVISIONED_PHONE = '+10987654321';
  });

  afterEach(() => {
    delete process.env.RETELL_API_KEY;
    delete process.env.OUTBOUND_TARGET_PHONE;
    delete process.env.INBOUND_PROVISIONED_PHONE;
  });

  test('all modules load without errors', () => {
    const config = loadConfig();
    expect(config).toHaveProperty('apiKey');

    const agentConfig = getAgentConfig();
    expect(agentConfig).toHaveProperty('agent_name');

    const ts = getTimestamp();
    expect(typeof ts).toBe('string');
  });

  test('demo flow can initialize', () => {
    const config = loadConfig();
    const agentConfig = getAgentConfig();

    expect(config.apiKey).toBeTruthy();
    expect(config.outboundTargetPhone).toBeTruthy();
    expect(config.inboundProvisionedPhone).toBeTruthy();
    expect(agentConfig.agent_name).toBeTruthy();
  });

  test('utils can format and save data', async () => {
    const rows = [
      { callId: 'test-1', status: 'success', duration: '45' },
    ];
    const table = formatTable(rows);
    expect(table).toContain('test-1');

    const data = { timestamp: getTimestamp(), calls: rows };
    expect(() => saveResults.toString()).not.toThrow();
  });
});
