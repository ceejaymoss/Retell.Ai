import Retell from 'retell-sdk';
import { loadConfig } from './config';
import { createOrGetAgent, VOICEMAIL_SYSTEM_PROMPT, LLM_MODEL } from './agent';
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

interface TimingMetrics {
  llmCreationMs?: number;
  agentCreationMs?: number;
  outboundCallMs?: number;
  inboundCallMs?: number;
}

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

    const metrics: TimingMetrics = {};

    console.log('Loading configuration...');
    const config = loadConfig();
    logSuccess('Configuration loaded');

    const client = new Retell({
      apiKey: config.apiKey,
    });

    // Create or retrieve LLM
    console.log('Setting up voicemail LLM...');
    let llmId: string;

    if (config.agentId) {
      llmId = 'existing-agent';
      logSuccess('Using existing agent, skipping LLM creation');
    } else {
      const llmStart = Date.now();
      try {
        const llmResponse = await client.llm.create({
          model: LLM_MODEL,
          system_prompt: VOICEMAIL_SYSTEM_PROMPT,
        } as any);
        llmId = llmResponse.llm_id;
        metrics.llmCreationMs = Date.now() - llmStart;
        logSuccess(`LLM created: ${llmId} (${metrics.llmCreationMs}ms)`);
      } catch (error) {
        logError(`Failed to create LLM: ${error instanceof Error ? error.message : String(error)}`);
        process.exit(1);
      }
    }

    console.log('Setting up voicemail agent...');
    const agentStart = Date.now();
    const agentId = await createOrGetAgent(
      client,
      llmId,
      config.agentId
    );
    metrics.agentCreationMs = Date.now() - agentStart;
    logSuccess(`Agent ID: ${agentId} (${metrics.agentCreationMs}ms)`);

    const results: CallResultData[] = [];

    if (runOutbound) {
      logSection('Outbound Call Scenario');
      console.log(`Calling ${config.outboundTargetPhone} from agent...`);
      const outboundStart = Date.now();
      const twilioPhone = process.env.TWILIO_PHONE_NUMBER;
      const outboundResult = await runOutboundScenario(
        client,
        agentId,
        config.outboundTargetPhone,
        twilioPhone
      );
      metrics.outboundCallMs = Date.now() - outboundStart;
      results.push(outboundResult);

      if (outboundResult.status === 'success') {
        logSuccess(
          `Call completed: ${outboundResult.callId} (${outboundResult.duration}s call, ${metrics.outboundCallMs}ms total)`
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
      const inboundStart = Date.now();
      const inboundResult = await runInboundScenario(
        client,
        agentId,
        config.inboundProvisionedPhone
      );
      metrics.inboundCallMs = Date.now() - inboundStart;
      results.push(inboundResult);

      if (inboundResult.status === 'success') {
        logSuccess(`Inbound call handled: ${inboundResult.callId} (${metrics.inboundCallMs}ms)`);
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

    logSection('Latency Metrics');
    console.log(`LLM Creation: ${metrics.llmCreationMs}ms`);
    console.log(`Agent Creation: ${metrics.agentCreationMs}ms`);
    if (metrics.outboundCallMs) console.log(`Outbound Call: ${metrics.outboundCallMs}ms`);
    if (metrics.inboundCallMs) console.log(`Inbound Call: ${metrics.inboundCallMs}ms`);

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
      metrics,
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
