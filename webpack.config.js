var path = require('path')

const webpack = require('webpack');
const TerserPlugin = require('terser-webpack-plugin');

const COPYRIGHT_BANNER = [
  "// © 2019 Google LLC.  All rights reserved.",
  "//",
  "// This software is subject to the Google Cloud Terms of Service, as",
  '// modified by the "General Software Terms" of the Google Cloud Service Specific Terms, available at: https://cloud.google.com/terms/service-terms.',
  "",
].join("\n");

class CopyrightBannerPlugin {
  apply(compiler) {
    compiler.hooks.compilation.tap("CopyrightBannerPlugin", (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: "CopyrightBannerPlugin",
          stage: webpack.Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1,
        },
        () => {
          for (const chunk of compilation.chunks) {
            if (!chunk.canBeInitial()) {
              continue;
            }
            for (const file of chunk.files) {
              if (!file.endsWith(".js")) {
                continue;
              }
              compilation.updateAsset(
                file,
                (old) =>
                  new webpack.sources.ConcatSource(COPYRIGHT_BANNER, "\n", old)
              );
            }
          }
        }
      );
    });
  }
}

var webpackConfig = {
  mode: 'production',
  entry: {
    sunburst: './src/sunburst/sunburst.ts',
  },
  output: {
    hashFunction: 'sha256',
    filename: "bundle.js",
    path: path.join(path.resolve(__dirname), "/dist"),
    library: "[name]",
    libraryTarget: "umd"
  },
  resolve: {
    extensions: [".ts", ".js"]
  },
  plugins: [
    new TerserPlugin(),
    new CopyrightBannerPlugin()
  ],
  module: {
    rules: [
      { test: /\.js$/, loader: "babel-loader" },
      { test: /\.ts$/, loader: "ts-loader" },
      { test: /\.css$/, use: [ {loader: 'to-string-loader'}, {loader: 'css-loader'} ] }
    ]
  },
  performance: {
    hints: false,
    maxEntrypointSize: 512000,
    maxAssetSize: 512000
  }
}

module.exports = webpackConfig
