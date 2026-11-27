
// Learn more https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Hỗ trợ WebAssembly cho expo-sqlite
if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

// Giữ lại middleware mặc định của Expo
const originalEnhanceMiddleware = config.server.enhanceMiddleware;

// Hỗ trợ SharedArrayBuffer trên trình duyệt Web
config.server.enhanceMiddleware = (middleware, metroServer) => {
  const enhancedMiddleware = originalEnhanceMiddleware
    ? originalEnhanceMiddleware(middleware, metroServer)
    : middleware;

  return (req, res, next) => {
    res.setHeader(
      'Cross-Origin-Embedder-Policy',
      'credentialless'
    );

    res.setHeader(
      'Cross-Origin-Opener-Policy',
      'same-origin'
    );

    return enhancedMiddleware(req, res, next);
  };
};

module.exports = config;
