import { getAgentConfig, VOICEMAIL_SYSTEM_PROMPT, DEFAULT_VOICE_ID } from '../src/agent';

describe('agent', () => {
  test('getAgentConfig returns valid agent configuration', () => {
    const config = getAgentConfig();
    expect(config.agent_name).toBeDefined();
    expect(config.system_prompt).toContain('voicemail');
    expect(config.system_prompt).toBe(VOICEMAIL_SYSTEM_PROMPT);
  });

  test('getAgentConfig sets correct voice and prompt', () => {
    const config = getAgentConfig();
    expect(config.voice_id).toBe(DEFAULT_VOICE_ID);
    expect(typeof config.system_prompt).toBe('string');
  });
});
