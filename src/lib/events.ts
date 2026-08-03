import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase';
import { EventDoc, TreeItem } from '../types';

export async function findEventByPassword(password: string): Promise<EventDoc | null> {
  const q = query(
    collection(db, 'events'),
    where('password', '==', password),
    where('published', '==', true),
  );
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...(d.data() as Omit<EventDoc, 'id'>) };
}

export async function getEventById(eventId: string): Promise<EventDoc | null> {
  const ref = doc(db, 'events', eventId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<EventDoc, 'id'>) };
}

export async function getEventsByIds(ids: string[]): Promise<EventDoc[]> {
  const results = await Promise.all(ids.map(getEventById));
  return results.filter((e): e is EventDoc => e !== null);
}

export async function getTreeForEvent(eventId: string): Promise<TreeItem[]> {
  const q = query(
    collection(db, 'events', eventId, 'items'),
    orderBy('order', 'asc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TreeItem, 'id'>) }));
}
