import { AppState, Platform } from 'react-native';
import { AppEventsLogger, Settings, type Params } from 'react-native-fbsdk-next';
import { PERMISSIONS, request } from 'react-native-permissions';

import { META_EVENTS_ENABLED } from '@shared/constants/config';

let isInitialized = false;

// iOS silently skips the ATT prompt unless the app is active, which it isn't
// for a moment after another system alert (e.g. notifications) is dismissed.
const waitForAppActive = (): Promise<void> =>
  new Promise((resolve) => {
    if (AppState.currentState === 'active') {
      resolve();
      return;
    }
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        subscription.remove();
        resolve();
      }
    });
  });

const requestTrackingPermission = async (): Promise<void> => {
  if (Platform.OS !== 'ios') {
    return;
  }
  await waitForAppActive();
  await request(PERMISSIONS.IOS.APP_TRACKING_TRANSPARENCY);
};

/**
 * Starts the Meta SDK, which then logs install/first-open and app-launch events
 * automatically. iOS never auto-inits, and the ATT answer must exist before init
 * so install attribution can use the IDFA. Android release builds auto-init
 * natively, so this is a no-op there.
 */
export const initializeMetaSdk = async (): Promise<void> => {
  if (!META_EVENTS_ENABLED || isInitialized) {
    return;
  }
  try {
    await requestTrackingPermission();
    Settings.initializeSDK();
    isInitialized = true;
  } catch (error) {
    console.warn('[meta] SDK init failed', error);
  }
};

const logMetaEvent = (eventName: string, params: Params): void => {
  if (__DEV__) {
    console.log('[meta] event', eventName, params, isInitialized ? '' : '(not sent)');
  }
  if (!isInitialized) {
    return;
  }
  AppEventsLogger.logEvent(eventName, params);
};

export const logCompleteRegistration = (role: string): void => {
  logMetaEvent(AppEventsLogger.AppEvents.CompletedRegistration, {
    [AppEventsLogger.AppEventParams.RegistrationMethod]: 'phone_otp',
    role,
  });
};
