/**
 * App Configuration Constants
 */

import { NativeModules, Platform } from 'react-native';

export const ENV = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production',
} as const;

export type Environment = typeof ENV[keyof typeof ENV];

/**
 * Release builds (__DEV__ false) use staging/production URLs from API_BASE_URLS,
 * not Metro-derived localhost/LAN. In dev, NODE_ENV is usually "development".
 */
export const CURRENT_ENV: Environment = __DEV__
  ? ((process.env.NODE_ENV as Environment) || ENV.DEVELOPMENT)
  : ((process.env.NODE_ENV as Environment) || ENV.PRODUCTION);

/**
 * DEVELOPMENT API URL CONFIGURATION
 *
 * Set to your Mac Wi‑Fi IP so simulator + physical iPhone use the same local API.
 *   ipconfig getifaddr en0
 * Update when your network IP changes. Leave empty only for simulator-only dev.
 */
const DEV_API_HOST = '192.168.29.149';

const getMetroHost = (): string | null => {
  const scriptURL = (NativeModules as { SourceCode?: { scriptURL?: string } })?.SourceCode?.scriptURL;
  if (!scriptURL) return null;

  const match = scriptURL.match(/^https?:\/\/([^/:]+):\d+/);
  return match?.[1] || null;
};

const getDevelopmentApiUrl = (): string => {
  if (DEV_API_HOST.trim()) {
    return `http://${DEV_API_HOST.trim()}:8000`;
  }

  const metroHost = getMetroHost();
  if (metroHost) {
    if (Platform.OS === 'android' && (metroHost === 'localhost' || metroHost === '127.0.0.1')) {
      return 'http://10.0.2.2:8000';
    }
    return `http://${metroHost}:8000`;
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';
  } else if (Platform.OS === 'ios') {
    return 'http://localhost:8000';
  }

  return 'http://localhost:8000';
};

/**
 * Hosted API (HTTPS). Used for staging and release builds.
 * Change this when the production API domain changes.
 */
const SERVER_API_BASE_URL = 'https://admin.hellozupply.in';

// API Base URLs
export const API_BASE_URLS = {
  // [ENV.DEVELOPMENT]: getDevelopmentApiUrl(), // Local backend (LAN IP:8000)
  [ENV.DEVELOPMENT]: SERVER_API_BASE_URL, // Uncomment to point dev at the server
  [ENV.STAGING]: SERVER_API_BASE_URL,
  [ENV.PRODUCTION]: SERVER_API_BASE_URL,
} as const;

// WebSocket URLs
export const WS_BASE_URLS = {
  [ENV.DEVELOPMENT]: 'ws://localhost:8080/ws',
  [ENV.STAGING]: 'wss://staging-api.paperx.com/ws',
  [ENV.PRODUCTION]: 'wss://api.paperx.com/ws',
} as const;

export const API_BASE_URL = API_BASE_URLS[CURRENT_ENV];
export const WS_BASE_URL = WS_BASE_URLS[CURRENT_ENV];

if (__DEV__) {
  console.log('[PaperX] API_BASE_URL =', API_BASE_URL);
}

// API Timeouts
export const API_TIMEOUT = 30000; // 30 seconds
export const API_UPLOAD_TIMEOUT = 120000; // 2 minutes for file uploads

/**
 * Payments master switch.
 *
 * Set to `false` for the free-launch period: the app skips ALL payment steps —
 * posting fees, the RTD "connect" platform fee, and RTD listing packs — so users
 * can post / connect / list for free. Set back to `true` to re-enable payments.
 *
 * NOTE: this must match the backend flag `PAYMENTS_ENABLED` (config/features.php);
 * the backend enforces fees server-side, so both sides must agree.
 */
export const PAYMENTS_ENABLED = true; // TEMP: matches server (payments still ON there). Set BOTH this + server .env to false together for free-launch.

/**
 * Meta (Facebook) App Events. Off in debug builds so local testing never
 * pollutes production ad data. Set to `true` temporarily to verify events in
 * Meta Events Manager → Test Events.
 */
export const META_EVENTS_ENABLED = !__DEV__;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  FCM_TOKEN: 'fcm_token',
  THEME_PALETTE: 'theme_palette',
} as const;

// React Query Defaults
export const QUERY_CONFIG = {
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (garbage collection time, formerly cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      retry: 1, // Retry once for network errors (axios interceptor handles most retries)
    },
  },
} as const;

// App Info
export const APP_VERSION = '1.0.0';
export const APP_NAME = 'Zupply';

// ============================================
// DEMO MODE - For Client Presentations
// ============================================
// Set to true to use dummy data instead of real API
// This allows demonstrating the full user flow without backend
export const USE_DUMMY_DATA = false;

/**
 * When Google Maps is not used, APIs still require numeric lat/lng.
 * Coordinates are placeholders only; the structured address fields are authoritative.
 */
export const LOCATION_FALLBACK_COORDINATES = {
  latitude: 28.6139,
  longitude: 77.209,
} as const;