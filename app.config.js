// Dynamic layer over app.json (Expo passes its values in as `config`).
// EXPO_PUBLIC_BASE_URL lets the web build live under a sub-path, e.g. "/EndCredits" on GitHub Pages.
module.exports = ({ config }) => {
  const baseUrl = process.env.EXPO_PUBLIC_BASE_URL || '';
  return {
    ...config,
    experiments: { ...config.experiments, ...(baseUrl ? { baseUrl } : {}) },
  };
};
