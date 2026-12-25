import { router } from 'expo-router';

/** Opens an update over what is on screen: back returns there. */
export const openUpdate = (slug: string): void => router.push({ pathname: '/updates/[slug]', params: { slug } });

/** Back to where the doctor came from; to Today where the link itself opened the app. */
export const backTo = (fallback: '/today' | '/updates' | '/updates/review'): void => (router.canGoBack() ? router.back() : router.replace(fallback));
