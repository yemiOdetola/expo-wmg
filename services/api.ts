import axios from 'axios';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { NativeModules, Platform } from 'react-native';
import mockApi from './mockApi';

const LOCAL_API_FALLBACK = 'http://localhost:3001';

const getBundleHost = (): string | null => {
  const scriptURL = NativeModules.SourceCode?.scriptURL as string | undefined;
  if (!scriptURL) return null;

  const match = scriptURL.match(/^[a-zA-Z]+:\/\/([^/:?#]+)(?::\d+)?/);
  return match?.[1] ?? null;
};

const isIpv4Host = (host: string): boolean => /^\d{1,3}(\.\d{1,3}){3}$/.test(host);

const resolveApiUrl = (): string => {
  const configured =
    process.env.EXPO_PUBLIC_API_URL ||
    (Constants.expoConfig?.extra?.apiUrl as string) ||
    LOCAL_API_FALLBACK;

  if (Platform.OS === 'web') {
    return configured;
  }

  const pointsToLocalhost = /localhost|127\.0\.0\.1/.test(configured);
  if (!pointsToLocalhost) {
    return configured;
  }

  const bundleHost = getBundleHost();
  if (bundleHost && isIpv4Host(bundleHost)) {
    return configured.replace('localhost', bundleHost).replace('127.0.0.1', bundleHost);
  }

  return configured;
};

const API_URL = resolveApiUrl();
const FORCE_MOCK_ENV = process.env.EXPO_PUBLIC_USE_LOCAL_MOCK;
const USE_LOCAL_MOCK =
  FORCE_MOCK_ENV === 'true' ||
  (FORCE_MOCK_ENV !== 'false' && Platform.OS !== 'web' && __DEV__);

const api = USE_LOCAL_MOCK
  ? (mockApi as any)
  : axios.create({
      baseURL: API_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

if (!USE_LOCAL_MOCK) {
  api.interceptors.request.use(
    async (config: AxiosRequestConfig) => {
      try {
        const token = await SecureStore.getItemAsync('auth_token');
        if (token) {
          config.headers = config.headers ?? {};
          (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
        }
      } catch {
        // SecureStore unavailable (web)
      }
      return config;
    },
    (error: unknown) => Promise.reject(error)
  );

  api.interceptors.response.use(
    (response: AxiosResponse) => response,
    (error: any) => {
      if (error.response?.status === 503 && /\.loca\.lt/.test(API_URL)) {
        return Promise.reject(
          new Error(
            'Tunnel URL expired (503). Restart with "npm run mobile" to get a fresh API tunnel URL.'
          )
        );
      }

      if (error.message === 'Network Error') {
        const configuredBaseUrl = API_URL || '';
        const localhostTarget = /localhost|127\.0\.0\.1|172\.1[6-9]\.|172\.2[0-9]\.|172\.3[0-1]\.|10\.|192\.168\./.test(
          configuredBaseUrl
        );
        if (localhostTarget) {
          return Promise.reject(
            new Error(
              'Network Error: API server is not reachable from this device. Use a public or LAN API URL in EXPO_PUBLIC_API_URL (not localhost).'
            )
          );
        }
      }

      const message =
        error.response?.data?.message ||
        error.message ||
        'Something went wrong';
      return Promise.reject(new Error(message));
    }
  );
}

export default api;
export { API_URL, USE_LOCAL_MOCK };
