import Constants from 'expo-constants';
import PostHog from 'posthog-react-native';

const extra = Constants.expoConfig?.extra;
const projectToken = typeof extra?.posthogProjectToken === 'string'
  ? extra.posthogProjectToken
  : undefined;
const host = typeof extra?.posthogHost === 'string' ? extra.posthogHost : undefined;

if (__DEV__ && !projectToken) {
  // eslint-disable-next-line no-console
  console.error(
    'POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once POSTHOG_PROJECT_TOKEN is configured',
  );
}

if (__DEV__ && !host) {
  // eslint-disable-next-line no-console
  console.error(
    'POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once POSTHOG_HOST is configured',
  );
}

export const posthog = projectToken && host
  ? new PostHog(projectToken, {
    host,
    logs: {
      serviceName: 'trinkow-mobile',
      environment: __DEV__ ? 'development' : 'production',
    },
    errorTracking: {
      autocapture: {
        uncaughtExceptions: true,
        unhandledRejections: true,
        console: [],
      },
    },
  })
  : undefined;

const appVersion = Constants.expoConfig?.version;
if (posthog && typeof appVersion === 'string' && appVersion.trim()) {
  void posthog.register({
    app_version: appVersion,
    $app_version: appVersion,
  });
}
