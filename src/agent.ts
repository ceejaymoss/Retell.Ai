import Retell from 'retell-sdk';

export const VOICEMAIL_SYSTEM_PROMPT =
  'You are an AI assistant designed to handle voicemail messages. ' +
  'If you reach voicemail, leave a clear, concise message with your ' +
  'purpose and a callback number. Be professional and friendly.';

export const LLM_MODEL = 'gpt-4o';
export const DEFAULT_VOICE_ID = '11labs-Adrian';

export interface AgentConfig {
  agent_name: string;
  voice_id: string;
  system_prompt: string;
}

export function getAgentConfig(): AgentConfig {
  return {
    agent_name: 'Voicemail Demo Agent',
    voice_id: DEFAULT_VOICE_ID,
    system_prompt: VOICEMAIL_SYSTEM_PROMPT,
  };
}

export async function createOrGetAgent(
  client: InstanceType<typeof Retell>,
  llmId: string,
  existingAgentId?: string
): Promise<string> {
  if (existingAgentId) {
    try {
      await client.agent.retrieve(existingAgentId);
      return existingAgentId;
    } catch (e) {
      console.warn(
        `Could not retrieve agent ${existingAgentId}, creating new one`
      );
    }
  }

  const config = getAgentConfig();
  const agent = await client.agent.create({
    response_engine: {
      llm_id: llmId,
      type: 'retell-llm' as const,
    },
    voice_id: config.voice_id,
    agent_name: config.agent_name,
  } as Retell.AgentCreateParams);

  return agent.agent_id;
}
