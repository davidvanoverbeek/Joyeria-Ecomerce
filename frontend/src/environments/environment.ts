import { Env } from '@core/types/env';

declare const require: (id: string) => { version: string };

export const environment: Env = {
  appVersion: `${require('../../package.json').version}-dev.local`,
  production: false,
  apiBaseUrl: '',
  stripePublishableKey:
    'pk_test_51Uid7xRAMCLxyIypbLtzh4JEe0rvjsQSLGS4R7XD7dhZlGFcnhNFDnDEsby18OI76vZqlIK76H0ES3sj3ZB7XsIo00lvg14oA8'
};
