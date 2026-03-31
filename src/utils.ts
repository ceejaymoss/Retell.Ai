// src/utils.ts
import fs from 'fs/promises';
import chalk from 'chalk';

export interface CallResultData {
  callId: string;
  type: 'inbound' | 'outbound';
  duration: number;
  status: 'success' | 'failed';
  voicemailDetected: boolean;
  transcription?: string;
  errorMessage?: string;
}

export function getTimestamp(): string {
  return new Date().toISOString();
}

export function formatCallResult(call: CallResultData): string {
  const statusColor = call.status === 'success' ? chalk.green : chalk.red;
  const lines = [
    chalk.bold(`Call ID: ${call.callId}`),
    `Type: ${call.type}`,
    `Status: ${statusColor(call.status)}`,
    `Duration: ${call.duration}s`,
    `Voicemail Detected: ${call.voicemailDetected}`,
  ];

  if (call.transcription) {
    lines.push(`Transcription: ${call.transcription}`);
  }
  if (call.errorMessage) {
    lines.push(chalk.red(`Error: ${call.errorMessage}`));
  }

  return lines.join('\n');
}

export interface TableRow {
  [key: string]: string | number | boolean;
}

export function formatTable(rows: TableRow[]): string {
  if (rows.length === 0) return 'No results';

  const keys = Object.keys(rows[0]);
  const colWidths = keys.map((k) => Math.max(k.length, 15));

  const header = keys
    .map((k, i) => k.padEnd(colWidths[i]))
    .join(' | ');
  const separator = colWidths.map((w) => '─'.repeat(w)).join('─┼─');
  const body = rows
    .map((row) =>
      keys
        .map((k, i) => String(row[k]).padEnd(colWidths[i]))
        .join(' | ')
    )
    .join('\n');

  return `${header}\n${separator}\n${body}`;
}

export async function saveResults(
  filename: string,
  data: Record<string, unknown>
): Promise<void> {
  const json = JSON.stringify(data, null, 2);
  await fs.writeFile(filename, json, 'utf-8');
}

export function logSection(title: string): void {
  console.log(
    chalk.bold.cyan(`\n${'─'.repeat(60)}\n${title}\n${'─'.repeat(60)}\n`)
  );
}

export function logSuccess(message: string): void {
  console.log(chalk.green(`✓ ${message}`));
}

export function logError(message: string): void {
  console.log(chalk.red(`✗ ${message}`));
}
