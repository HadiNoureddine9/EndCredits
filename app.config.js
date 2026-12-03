// Wraps app.json so the web build can be hosted under a sub-path (GitHub Pages serves the site at /EndCredits).
// Set EXPO_PUBLIC_BASE_URL="/EndCredits" at export time; leave it unset for root hosting and local testing.
const base = require('./app.json');

module.exports = () => {
  const baseUrl = process.env.EXPO_PUBLIC_BASE_URL || '';
  return {
    ...base,
    expo: {
      ...base.expo,
      experiments: { ...base.expo.experiments, ...(baseUrl ? { baseUrl } : {}) },
    },
  };
};
