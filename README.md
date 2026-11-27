# NutShield

**Report the bug. Keep the token.**

NutShield makes a redacted copy of a Cashu debug report. It runs offline in a browser or with Node.js, without packages, a mint connection, accounts, analytics, or persistent storage.

A serialized Cashu token is not an ordinary transaction identifier: it can contain the material needed to spend the ecash. Pasting a wallet log into a public issue can therefore disclose more than a developer intended. This small tool is a pre-sharing step, not a wallet or a complete data-loss prevention system.

## Try it

[Open the browser demo](https://madpotato6666.github.io/nutshield/) or use the offline copy below.

Download the repository ZIP, extract it, then open **index.html**. Click **Load synthetic demo**, then **Redact copy**. Review the result and copy or save it. All demo strings are deliberately non-spendable. Do not use real funds for testing.

The page loads only local `core.js`, `app.js`, and `style.css`. Its Content Security Policy disables network connections. A browser extension can still observe pasted data; use an environment you trust. Closing or clearing the page removes the app's references, but this does not claim secure memory erasure or clipboard erasure.

## CLI

Requires Node.js 18 or later. No install step.

```sh
node cli.js wallet-copy.log > redacted.txt
node cli.js --check wallet-copy.log
node --test test.js
```

Omit the file or use `-` for stdin. Never place a token itself in shell arguments. Default mode writes sanitized text to stdout and counts to stderr. `--check` prints no content and exits 1 if a supported pattern is found. Exit 0 means no matched patterns in check mode, not that the file is safe. Exit 2 means input or I/O failure. Limit: 2 MiB of UTF-8.

## Coverage

| Input | Handling |
| --- | --- |
| Single-line `cashuA` and `cashuB` tokens | Entire candidate replaced, even if malformed |
| `cashu:cashuA...` URI | URI prefix and candidate replaced together |
| Percent-encoded characters within a token, or `%3A` after `cashu` | Replaced without decoding |
| Double-quoted JSON-style string fields `secret`, `witness`, `preimage`, `private_key`, `seed`, `mnemonic` | Value replaced, including escaped quotes |
| Surrounding debug text and non-sensitive fields | Preserved |

Markers are numbered per run. They do not reveal value, mint, token length, a hash, or a reversible prefix. The tool does not parse, redeem, validate, or send tokens anywhere. It does not promise detection of every credential.

### Not covered

QR codes and images; binary `crawB`; tokens wrapped across lines; fully encoded prefixes such as `%63ashu`; unknown future formats; deeply escaped JSON embedded in JSON strings; unquoted and single-quoted fields; arbitrary seeds/private keys; or personal details. Some token-like ordinary strings may be over-redacted. Inspect the whole result before publishing it.

## Design and verification

One dependency-free core is shared by browser and CLI. No network APIs or token decoders are present. No content appears in CLI status messages. Oversize and invalid UTF-8 input fail before any partial report is printed. Changing input invalidates the previous output; clearing also cancels a pending file read.

`test.js` covers padding, percent escapes, JSON escaping, repeated values, idempotence, UTF-8 limits, CLI exits, output separation, and 2,000 generated synthetic token candidates. This is a small initial implementation, not an independent security audit.

## Nut November 2026

This project was started and implemented on 27 November 2026. There was no pre-November project. The code, browser UI, CLI, tests and documentation are new November work. It is an independent tool; no Cashu wallet endorsement or affiliation is claimed. The repository includes reproducible checks.

Protocol basis: [Cashu NUT-00](https://github.com/cashubtc/nuts/blob/main/00.md), token serialization and Proof structure. Contest: [Nut November](https://nutnovember.org/).

## License

MIT. See [LICENSE](LICENSE).
