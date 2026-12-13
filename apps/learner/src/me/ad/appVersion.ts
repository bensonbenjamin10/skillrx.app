import Constants from 'expo-constants';

/** The app's own version (app.json), sent with the sign-in choice so the server's record says which words she saw. */
export const APP_VERSION: string = Constants.expoConfig?.version ?? 'unknown';
