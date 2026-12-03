import { Env } from '@core/types/env';

declare const require: (id: string) => { version: string };

export const environment = {
  appVersion: `${require('../../package.json').version}-dev`,
  production: false,
  // eslint-disable-next-line no-template-curly-in-string
  apiBaseUrl: '${API_BASE_URL}',
  stripePublishableKey: 'pk_test_51Uid7xRAMCLxyIypbLtzh4JEe0rvjsQSLGS4R7XD7dhZlGFcnhNFDnDEsby18OI76vZqlIK76H0ES3sj3ZB7XsIo00lvg14oA8'
};
