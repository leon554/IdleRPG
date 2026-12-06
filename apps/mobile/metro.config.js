const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

const sharedSourceRoot = path.resolve(__dirname, '../../packages/shared/src');
const resolveDefault = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const resolve = resolveDefault ?? context.resolveRequest;
  const isSharedRelativeJsImport =
    moduleName.startsWith('.') && moduleName.endsWith('.js') && context.originModulePath.startsWith(sharedSourceRoot);
  return resolve(context, isSharedRelativeJsImport ? moduleName.slice(0, -'.js'.length) : moduleName, platform);
};

module.exports = withNativeWind(config, { input: './src/global.css' });
