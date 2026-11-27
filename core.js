/* NutShield, MIT. Offline text redaction, not token validation. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NutShield = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const MAX_BYTES = 2 * 1024 * 1024;
  // Conservatively redact even invalid/truncated tokens. Never decode bearer data.
  const TOKEN = /(?:cashu(?::|%3[aA]))?cashu[AB](?:[A-Za-z0-9_+=/\-]|%[0-9a-fA-F]{2})+/g;
  const FIELD = /("(?:secret|witness|preimage|private_key|seed|mnemonic)"\s*:\s*)"(?:\\[\s\S]|[^"\\])*"/gi;
  function redact(input) {
    if (typeof input !== 'string') throw new TypeError('Input must be text.');
    if (new TextEncoder().encode(input).length > MAX_BYTES) throw new RangeError('Input exceeds the 2 MiB limit.');
    let tokens = 0, fields = 0;
    let output = input.replace(TOKEN, () => '[REDACTED_CASHU_TOKEN_' + (++tokens) + ']');
    output = output.replace(FIELD, (match, prefix) => {
      // A second run leaves previously redacted values unchanged.
      if (/^"\[REDACTED_FIELD_\d+\]"$/.test(match.slice(prefix.length))) return match;
      return prefix + '"[REDACTED_FIELD_' + (++fields) + ']"';
    });
    return { output, tokens, fields, changed: tokens + fields > 0 };
  }
  function demo() {
    // Deliberately non-spendable synthetic data; no mint or real signatures.
    return 'Issue: wallet import failed\nVersion: demo-1\nToken: cashuAeyJkZW1vIjoibm90LW1vbmV5In0=\nCallback: cashu%3AcashuBAQIDBA%3D%3D\nProof: {"amount":1,"id":"0000000000000000","secret":"SYNTHETIC-DO-NOT-FUND","C":"not-a-signature"}\nStatus: timeout after 3000ms\n';
  }
  return Object.freeze({ redact, demo, MAX_BYTES, version:'0.1.0' });
});
