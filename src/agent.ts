import Retell from 'retell-sdk';

export interface AgentConfig {
  agent_name: string;
  llm_config: {
    model: string;
    system_prompt: string;
  };
  voice_id: string;
}

export function getAgentConfig(): AgentConfig {
  return {
    agent_name: 'Voicemail Demo Agent',
    llm_config: {
      model: 'gpt-4',
      system_prompt:
        'You are an AI assistant designed to handle voicemail messages. ' +
        'If you reach voicemail, leave a clear, concise message with your ' +
        'purpose and a callback number. Be professional and friendly.',
    },
    voice_id: 'default_male',
  };
}

export async function createOrGetAgent(
  client: InstanceType<typeof Retell>,
  existingAgentId?: string
): Promise<string> {
  if (existingAgentId) {
    try {
      // Verify agent exists
      await client.agent.retrieve(existingAgentId);
      return existingAgentId;
    } catch (e) {
      console.warn(
        `Could not retrieve agent ${existingAgentId}, creating new one`
      );
    }
  }

  const config = getAgentConfig();
  const agent = await client.agent.create(config as never);
  return agent.agent_id;
}
