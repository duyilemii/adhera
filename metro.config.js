const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

if (process.platform === "win32") {
  // Metro's Windows crawler can fail on the Apple framework debug symlinks.
  config.resolver.blockList.push(
    /(?:^|[\\/])node_modules[\\/]expo-image[\\/]prebuilds[\\/]spm-deps(?:[\\/]|$)/,
  );
}

module.exports = config;
