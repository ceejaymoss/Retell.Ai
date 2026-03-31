# Retell Voicemail Demo

A Node.js/TypeScript CLI demonstration of Retell AI's inbound and outbound voicemail capabilities.

## Quick Start

### Prerequisites
- Node.js 18.10.0+
- npm or yarn
- Retell API key ([Get one here](https://retell.cc))
- At least one provisioned phone number in Retell

### Setup

1. **Clone and install dependencies**
   ```bash
   git clone <repo-url>
   cd retell-voicemail-demo
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` and fill in:
   - `RETELL_API_KEY`: Your Retell API key
   - `OUTBOUND_TARGET_PHONE`: Phone number to call (e.g., your own number)
   - `INBOUND_PROVISIONED_PHONE`: Your provisioned Retell number
   - `AGENT_ID` (optional): Reuse existing agent; if empty, a new agent is created

3. **Build and run**
   ```bash
   npm run demo
   ```

### Commands

- `npm run demo` — Run both inbound and outbound scenarios
- `npm run demo -- --outbound` — Run only outbound scenario
- `npm run demo -- --inbound` — Run only inbound scenario
- `npm run test` — Run test suite
- `npm run dev` — Run with ts-node (no build step)

## How It Works

### Outbound Scenario
1. Agent makes an outbound call to the target phone number
2. Detects if call reached voicemail
3. If voicemail, leaves a configured message
4. Reports call duration, transcription, and result

### Inbound Scenario
1. Checks for recent inbound calls to the provisioned number
2. Reports call details, transcription, and voicemail status
3. If no calls exist, returns a simulated inbound response

## Output

The script produces:
- **Console output**: Formatted results with colors and tables
- **demo-results.json**: Full call details, timestamps, and metadata

## Architecture

```
src/
  config.ts     — Environment variable loading
  agent.ts      — Voicemail agent setup
  outbound.ts   — Outbound call logic
  inbound.ts    — Inbound call handling
  utils.ts      — Formatting, logging, file I/O
  index.ts      — CLI orchestration
```

## Troubleshooting

**"RETELL_API_KEY not found"**
- Verify `.env` file exists and contains your API key
- Restart the process after updating `.env`

**"Call failed" with no details**
- Check that target phone number is valid (E.164 format)
- Verify Retell account has sufficient credits
- Check network connectivity

**"Could not retrieve agent"**
- Verify `AGENT_ID` in `.env` is correct
- Or remove `AGENT_ID` to create a new agent automatically

## For the Meeting

To run the demo live:
1. Ensure all prerequisites are met
2. Run `npm run build` before the meeting
3. During the meeting, run `npm run demo` to execute both scenarios
4. Results will print to console and save to `demo-results.json`

To rehearse:
- Run the demo once before the meeting to verify configuration
- Review the console output format
- Keep `demo-results.json` from a successful run as backup

## Next Steps

- Customize the agent's system prompt in `src/agent.ts`
- Modify outbound message in agent configuration
- Add additional scenarios (e.g., transfer handling, custom analytics)
- Integrate with dashboard or monitoring system
