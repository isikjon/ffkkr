import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@ffkkr/subscribed_event_ids';

export async function getSubscribedEventIds(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function subscribeToEvent(eventId: string): Promise<void> {
  const ids = await getSubscribedEventIds();
  if (!ids.includes(eventId)) {
    ids.push(eventId);
    await AsyncStorage.setItem(KEY, JSON.stringify(ids));
  }
}

export async function unsubscribeFromEvent(eventId: string): Promise<void> {
  const ids = await getSubscribedEventIds();
  const next = ids.filter((id) => id !== eventId);
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
}
