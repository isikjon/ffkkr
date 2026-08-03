import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { ensureAnonAuth } from './auth';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

let cachedToken: string | null = null;

export async function getExpoPushToken(): Promise<string | null> {
  if (cachedToken) return cachedToken;
  if (!Device.isDevice) return null;

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== 'granted') {
    const req = await Notifications.requestPermissionsAsync();
    status = req.status;
  }
  if (status !== 'granted') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    (Constants as any).easConfig?.projectId;
  const tokenResp = await Notifications.getExpoPushTokenAsync(
    projectId ? { projectId } : undefined,
  );
  cachedToken = tokenResp.data;
  return cachedToken;
}

export async function registerPushForEvent(eventId: string): Promise<void> {
  const token = await getExpoPushToken();
  if (!token) return;
  const uid = await ensureAnonAuth();
  await setDoc(doc(db, 'events', eventId, 'subscribers', uid), {
    token,
    createdAt: serverTimestamp(),
  });
}

export async function unregisterPushForEvent(eventId: string): Promise<void> {
  try {
    const uid = await ensureAnonAuth();
    await deleteDoc(doc(db, 'events', eventId, 'subscribers', uid));
  } catch {
    // ignore — best effort
  }
}
