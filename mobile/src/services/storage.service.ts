import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'auth_token';
const ONBOARDING_KEY = 'has_seen_onboarding';

export const storageService = {
  async setToken(token: string) {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch (error) {
      console.error('Error saving token', error);
    }
  },

  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
      console.error('Error getting token', error);
      return null;
    }
  },

  async removeToken() {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch (error) {
      console.error('Error removing token', error);
    }
  },

  async setHasSeenOnboarding(value: boolean) {
    try {
      await SecureStore.setItemAsync(ONBOARDING_KEY, value ? 'true' : 'false');
    } catch (error) {
      console.error('Error saving onboarding flag', error);
    }
  },

  async getHasSeenOnboarding(): Promise<boolean> {
    try {
      const value = await SecureStore.getItemAsync(ONBOARDING_KEY);
      return value === 'true';
    } catch (error) {
      console.error('Error getting onboarding flag', error);
      return false;
    }
  },
};
