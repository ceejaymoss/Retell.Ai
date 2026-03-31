import Retell from 'retell-sdk';
import { loadConfig } from './config';
import { createOrGetAgent } from './agent';
import { runOutboundScenario } from './outbound';
import { runInboundScenario } from './inbound';
import {
  logSection,
  logSuccess,
  logError,
  formatTable,
  saveResults,
  CallResultData,
  getTimestamp,
} from './utils';

async function main() {
  const args = process.argv.slice(2);
  const runOutbound =
    args.length === 0 ||
    args.includes('--outbound') ||
    args.includes('--both');
  const runInbound =
    args.length === 0 ||
    args.includes('--inbound') ||
    args.includes('--both');

  try {
    logSection('Retell Voicemail Demo');

    console.log('Loading configuration...');
    const config = loadConfig();
    logSuccess('Configuration loaded');

    const client = new Retell({
      apiKey: config.apiKey,
    });

    console.log('Setting up voicemail agent...');
    const llmId = 'llm_default_voicemail_demo';
    const agentId = await createOrGetAgent(
      client,
      llmId,
      config.agentId
    );
    logSuccess(`Agent ID: ${agentId}`);

    const results: CallResultData[] = [];

    if (runOutbound) {
      logSection('Outbound Call Scenario');
      console.log(`Calling ${config.outboundTargetPhone} from agent...`);
      const outboundResult = await runOutboundScenario(
        client,
        agentId,
        config.outboundTargetPhone
      );
      results.push(outboundResult);

      if (outboundResult.status === 'success') {
        logSuccess(
          `Call completed: ${outboundResult.callId} (${outboundResult.duration}s)`
        );
        if (outboundResult.voicemailDetected) {
          logSuccess('Voicemail detected and handled');
        }
      } else {
        logError(`Call failed: ${outboundResult.errorMessage}`);
      }
    }

    if (runInbound) {
      logSection('Inbound Call Scenario');
      console.log(`Checking inbound calls to ${config.inboundProvisionedPhone}...`);
      const inboundResult = await runInboundScenario(
        client,
        agentId,
        config.inboundProvisionedPhone
      );
      results.push(inboundResult);

      if (inboundResult.status === 'success') {
        logSuccess(`Inbound call handled: ${inboundResult.callId}`);
        if (inboundResult.transcription) {
          console.log(`Transcription: ${inboundResult.transcription}`);
        }
      } else {
        logError(`Inbound handling failed: ${inboundResult.errorMessage}`);
      }
    }

    logSection('Demo Summary');
    const summaryData = results.map((r) => ({
      'Call ID': r.callId,
      Type: r.type,
      Status: r.status,
      Duration: `${r.duration}s`,
      Voicemail: r.voicemailDetected ? 'Yes' : 'No',
    }));
    console.log(formatTable(summaryData));

    const resultsFile = 'demo-results.json';
    await saveResults(resultsFile, {
      timestamp: getTimestamp(),
      config: {
        agentId,
        targetNumbers: {
          outbound: config.outboundTargetPhone,
          inbound: config.inboundProvisionedPhone,
        },
      },
      results,
    });
    logSuccess(`Results saved to ${resultsFile}`);

    logSection('Demo Complete');
  } catch (error) {
    logError(
      `Fatal error: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
    process.exit(1);
  }
}

main();
