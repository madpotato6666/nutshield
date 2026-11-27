#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const { redact, MAX_BYTES } = require('./core.js');
const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log('NutShield: node cli.js [--check] [file|-]\nDefault: sanitized text to stdout, counts to stderr.\n--check: no content output; exit 1 when a supported pattern is found.\nExit 2: invalid input or I/O failure. Maximum input: 2 MiB.\nUse stdin/files, never put a token itself in shell arguments.');
  process.exit(0);
}
const check = args.includes('--check');
const files = args.filter(a => a !== '--check');
if (files.length > 1 || files.some(a => a.startsWith('--'))) {
  console.error('Invalid arguments. Use --help.'); process.exit(2);
}
const input = files.length && files[0] !== '-' ? fs.createReadStream(files[0]) : process.stdin;
const chunks = []; let bytes = 0, failed = false;
input.on('data', chunk => {
  bytes += chunk.length;
  if (bytes > MAX_BYTES) { failed = true; input.destroy(); chunks.length=0; console.error('Input exceeds the 2 MiB limit.'); process.exitCode=2; }
  else chunks.push(chunk);
});
input.on('error', () => { failed=true; chunks.length=0; console.error('Unable to read input. No report produced.'); process.exitCode=2; });
input.on('end', () => {
  if (failed) return;
  try {
    const text = new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));
    const result = redact(text);
    if (!check) process.stdout.write(result.output);
    console.error(`Matched ${result.tokens} serialized token(s), ${result.fields} quoted sensitive field(s). Review other data before sharing.`);
    process.exitCode = check && result.changed ? 1 : 0;
  } catch (_) { console.error('Invalid UTF-8 or unsupported input. No report produced.'); process.exitCode=2; }
});
