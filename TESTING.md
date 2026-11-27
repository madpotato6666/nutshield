# Verification record

27 November 2026. `node --test test.js`: **20 tests passed, 0 failed**.

The tests include 1,000 synthetic payloads in each of the A and B prefix forms (2,000 candidates), preserved debugging context, padding and percent encoding, escaped JSON strings, repeated values, idempotence, UTF-8 byte limits, CLI stdout/stderr separation, missing files, invalid UTF-8, and oversized input.

All data was synthetic. No token was redeemed, no real balance was queried, and no wallet or mint was contacted. Binary formats, QR codes and arbitrary credentials are outside coverage. These checks are reproducible functional tests, not a security audit.

Browser interaction checks will be recorded after deployment.
