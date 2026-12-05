// The file contents for the current environment will overwrite these during build.
// The build system defaults to the dev environment which uses `environment.ts`, but if you do
// `ng build --env=prod` then `environment.prod.ts` will be used instead.
// The list of which env maps to which file can be found in `.angular-cli.json`.

import { MAPBOX_API_KEY } from './keys';

export const environment = {
  production: false,
  apiUrl: '',
  OTP_API_KEY: '',
  MAPBOX_API_KEY,
  GOOGLE_ANALYTICS_ID: '',
  HOTJAR_ID: '',
  HOTJAR_VERSION: '',
  SENTRY_DSN: undefined
};
