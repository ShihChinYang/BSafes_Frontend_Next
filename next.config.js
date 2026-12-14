/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  // Opt-in: SOURCE_MAPS=true npm run build  (emits .js.map files into out/)
  productionBrowserSourceMaps: process.env.SOURCE_MAPS === 'true',
  images: {
    unoptimized: true
  },

  webpack: (config, { isServer, dev }) => {
    if (!isServer) {
      // don't resolve 'fs' module on the client to prevent this error on build --> Error: Can't resolve 'fs'
      config.resolve.fallback = {
        path: false,
        fs: false,
        Buffer: false,
        process: false,
      }
    }
    
    config.experiments = {
      asyncWebAssembly: true,
      layers: true
    };

    config.cache = {
      type: 'memory',
      maxGenerations: 5
    }

    config.module.rules.push({
      test: /\.wasm$/,
      loader: "base64-loader",
      type: "javascript/auto",
    });

    config.module.noParse = /\.wasm$/;

    config.module.rules.forEach(rule => {
      (rule.oneOf || []).forEach(oneOf => {
        if (oneOf.loader && oneOf.loader.indexOf("file-loader") >= 0) {
          oneOf.exclude.push(/\.wasm$/);
        }
      });
    });
    
    // Debug builds (SOURCE_MAPS=true): skip minification so variables keep
    // their original names in Safari Web Inspector.
    if (!dev && process.env.SOURCE_MAPS === 'true') {
      config.optimization.minimize = false;
    }

    return config;
  },
  allowedDevOrigins: ['127.0.0.1', '192.168.1.141', '192.168.1.*']
}

module.exports = nextConfig

