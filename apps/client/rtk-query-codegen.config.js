const config = {
  schemaFile: 'http://localhost:3000/api/docs-json',
  apiFile: './src/generated/emptyApi.ts',
  apiImport: 'emptySplitApi',
  outputFile: './src/generated/api.ts',
  exportName: 'api',
  hooks: true,
};

module.exports = config;
