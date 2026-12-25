/**
 * The app's config is app.json; this file only adds what must stay out of the repo, which is public.
 *
 * GOOGLE_SERVICES_JSON: the path of the Firebase Android config (google-services.json). Android push goes through
 * Firebase Cloud Messaging, so without it an Android install gets no Expo push token and only WhatsApp reaches it.
 * A local build sets it to the copy kept outside the repo; an EAS build gets it from a file environment variable of
 * the same name. iOS and web never use it.
 */
module.exports = ({ config }) => {
  const googleServicesFile = process.env.GOOGLE_SERVICES_JSON;
  if (!googleServicesFile) {
    if (process.env.EAS_BUILD_PLATFORM === 'android') {
      console.warn('GOOGLE_SERVICES_JSON is not set: this Android build has no Firebase config and gets no push token');
    }
    return config;
  }
  return { ...config, android: { ...config.android, googleServicesFile } };
};
