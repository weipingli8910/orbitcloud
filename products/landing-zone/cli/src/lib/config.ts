import ConfigStore from 'configstore';

const packageJson = require('../../package.json');

export const configStore = new ConfigStore(packageJson.name, {
  apiUrl: 'http://localhost:3001',
});

