/** The API every call goes to. Set per build (EXPO_PUBLIC_API_URL); local default is the dev server. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
