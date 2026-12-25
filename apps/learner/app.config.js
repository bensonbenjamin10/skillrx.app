/**
 * The app's config is app.json; this file only adds what must stay out of the repo, which is public.
 *
 * GOOGLE_SERVICES_JSON: the path of the Firebase Android config (google-services.json). Android push goes through
 * Firebase Cloud Messaging, so without it an Android install gets no Expo push token and only WhatsApp reaches it.
 * A local build sets it to the copy kept outside the repo; an EAS build gets it from a file environment variable of
 * the same name. iOS and web never use it.
 *
 * A production build on EAS stops when a setting it needs is missing: the app would build and install, but sell no plan
 * ("Checkout opens soon") or get no push. Only an EAS build job sets EAS_BUILD_PROFILE and EAS_BUILD_PLATFORM (also
 * `eas build --local`), so preview and web builds, plain Gradle builds and reading the config never stop here.
 */
const PRODUCTION_NEEDS = {
  android: ['GOOGLE_SERVICES_JSON', 'EXPO_PUBLIC_REVENUECAT_ANDROID_KEY'],
  ios: ['EXPO_PUBLIC_REVENUECAT_IOS_KEY'],
};

function stopIncompleteProductionBuild() {
  if (process.env.EAS_BUILD_PROFILE !== 'production') return;
  const missing = (PRODUCTION_NEEDS[process.env.EAS_BUILD_PLATFORM] ?? []).filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) {
    throw new Error(`Production build stopped: set ${missing.join(' and ')} in the EAS "production" environment (docs/runbooks/billing-release.md)`);
  }
}

module.exports = ({ config }) => {
  stopIncompleteProductionBuild();
  const googleServicesFile = process.env.GOOGLE_SERVICES_JSON;
  if (!googleServicesFile) {
    if (process.env.EAS_BUILD_PLATFORM === 'android') {
      console.warn('GOOGLE_SERVICES_JSON is not set: this Android build has no Firebase config and gets no push token');
    }
    return config;
  }
  return { ...config, android: { ...config.android, googleServicesFile } };
};
