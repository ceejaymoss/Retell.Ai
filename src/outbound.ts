import Retell from 'retell-sdk';
import { CallResultData } from './utils';

export async function runOutboundScenario(
  client: InstanceType<typeof Retell>,
  agentId: string,
  targetPhone: string
): Promise<CallResultData> {
  try {
    console.log(`\nInitiating outbound call to ${targetPhone}...`);

    const call = await (client.call as any).initiate_outbound_call({
      agent_id: agentId,
      phone_number: targetPhone,
    });

    const callId = call.call_id;
    console.log(`Call created: ${callId}`);

    const startTime = Date.now();
    const maxWaitMs = 120000;
    let callDetails = call;

    while (Date.now() - startTime < maxWaitMs) {
      callDetails = await client.call.retrieve(callId);

      if (
        callDetails.call_status === 'ended' ||
        callDetails.call_status === 'error'
      ) {
        break;
      }

      await new Promise((resolve) => setTimeout(resolve, 2000));
    }

    const duration =
      (callDetails.end_timestamp && callDetails.start_timestamp)
        ? Math.round(
            (callDetails.end_timestamp - callDetails.start_timestamp) / 1000
          )
        : 0;

    const voicemailDetected =
      callDetails.call_type === 'voicemail' ||
      (callDetails.messages &&
        callDetails.messages.some((m: any) =>
          m.content?.toLowerCase().includes('voicemail')
        ));

    const result: CallResultData = {
      callId,
      type: 'outbound',
      duration,
      status: callDetails.call_status === 'ended' ? 'success' : 'failed',
      voicemailDetected,
      transcription: callDetails.transcript || undefined,
      errorMessage:
        callDetails.call_status === 'error' ? 'Call failed' : undefined,
    };

    return result;
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    return {
      callId: 'unknown',
      type: 'outbound',
      duration: 0,
      status: 'failed',
      voicemailDetected: false,
      errorMessage: errorMsg,
    };
  }
}
