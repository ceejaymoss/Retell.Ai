import { createOrGetAgent, getAgentConfig } from '../src/agent';

describe('agent', () => {
  test('getAgentConfig returns valid agent configuration', () => {
    const config = getAgentConfig();
    expect(config.agent_name).toBeDefined();
    expect(config.llm_config).toBeDefined();
    expect(config.llm_config.model).toBe('gpt-4');
    expect(config.llm_config.system_prompt).toContain('voicemail');
  });

  test('getAgentConfig sets correct voice settings', () => {
    const config = getAgentConfig();
    expect(config.voice_id).toBeDefined();
    expect(typeof config.voice_id).toBe('string');
  });
});
