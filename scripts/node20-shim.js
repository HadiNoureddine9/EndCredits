// Temporary: Expo SDK 58 needs Node >= 22.13. This shim backfills URL.parse so the CLI runs on Node 20.
// Remove once Node is upgraded. Used via: NODE_OPTIONS="--require ./scripts/node20-shim.js"
if (typeof URL.parse !== 'function') {
  URL.parse = (input, base) => {
    try {
      return new URL(input, base);
    } catch {
      return null;
    }
  };
}
