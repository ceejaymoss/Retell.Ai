// src/config.ts
import dotenv from 'dotenv';

dotenv.config();

export interface Config {
  apiKey: string;
  outboundTargetPhone: string;
  inboundProvisionedPhone: string;
  agentId?: string;
}

export function loadConfig(): Config {
  const apiKey = process.env.RETELL_API_KEY;
  const outboundTargetPhone = process.env.OUTBOUND_TARGET_PHONE;
  const inboundProvisionedPhone = process.env.INBOUND_PROVISIONED_PHONE;
  const agentId = process.env.AGENT_ID;

  if (!apiKey) {
    throw new Error('Missing required env var: RETELL_API_KEY');
  }
  if (!outboundTargetPhone) {
    throw new Error('Missing required env var: OUTBOUND_TARGET_PHONE');
  }
  if (!inboundProvisionedPhone) {
    throw new Error('Missing required env var: INBOUND_PROVISIONED_PHONE');
  }

  return {
    apiKey,
    outboundTargetPhone,
    inboundProvisionedPhone,
    agentId,
  };
}
