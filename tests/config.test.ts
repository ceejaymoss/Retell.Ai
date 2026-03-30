import { loadConfig } from '../src/config';

describe('config', () => {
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

  test('loadConfig returns config object with required fields', () => {
    const config = loadConfig();
    expect(config.apiKey).toBe('test-key-123');
    expect(config.outboundTargetPhone).toBe('+11234567890');
    expect(config.inboundProvisionedPhone).toBe('+10987654321');
  });

  test('loadConfig throws error when RETELL_API_KEY is missing', () => {
    delete process.env.RETELL_API_KEY;
    expect(() => loadConfig()).toThrow('RETELL_API_KEY');
  });

  test('loadConfig throws error when OUTBOUND_TARGET_PHONE is missing', () => {
    delete process.env.OUTBOUND_TARGET_PHONE;
    expect(() => loadConfig()).toThrow('OUTBOUND_TARGET_PHONE');
  });

  test('loadConfig throws error when INBOUND_PROVISIONED_PHONE is missing', () => {
    delete process.env.INBOUND_PROVISIONED_PHONE;
    expect(() => loadConfig()).toThrow('INBOUND_PROVISIONED_PHONE');
  });
});
