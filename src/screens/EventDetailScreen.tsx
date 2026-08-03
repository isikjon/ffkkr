import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { getDownloadURL, ref as storageRef } from 'firebase/storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { storage } from '../firebase';
import { getEventById, getTreeForEvent } from '../lib/events';
import { EventDoc, TreeItem } from '../types';
import { theme } from '../theme';
import { FolderIcon } from '../components/FolderIcon';
import { PdfIcon } from '../components/PdfIcon';
import { LinkIcon } from '../components/LinkIcon';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'EventDetail'>;

interface Row {
  item: TreeItem;
  depth: number;
}

export function EventDetailScreen({ route, navigation }: Props) {
  const { eventId } = route.params;
  const [event, setEvent] = useState<EventDoc | null>(null);
  const [items, setItems] = useState<TreeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [ev, tree] = await Promise.all([
        getEventById(eventId),
        getTreeForEvent(eventId),
      ]);
      setEvent(ev);
      setItems(tree);
      navigation.setOptions({ title: ev?.title ?? 'Событие' });
    } catch (e: any) {
      Alert.alert('Ошибка', e?.message ?? 'Не удалось загрузить событие');
    } finally {
      setLoading(false);
    }
  }, [eventId, navigation]);

  useEffect(() => {
    load();
  }, [load]);

  const childrenByParent = useMemo(() => {
    const map = new Map<string | null, TreeItem[]>();
    for (const it of items) {
      const arr = map.get(it.parentId) ?? [];
      arr.push(it);
      map.set(it.parentId, arr);
    }
    return map;
  }, [items]);

  const rows: Row[] = useMemo(() => {
    const out: Row[] = [];
    const walk = (parentId: string | null, depth: number) => {
      const kids = childrenByParent.get(parentId) ?? [];
      for (const k of kids) {
        out.push({ item: k, depth });
        if (k.kind === 'folder' && expanded.has(k.id)) {
          walk(k.id, depth + 1);
        }
      }
    };
    walk(null, 0);
    return out;
  }, [childrenByParent, expanded]);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const openItem = async (it: TreeItem) => {
    try {
      if (it.kind === 'link' && it.url) {
        await WebBrowser.openBrowserAsync(it.url);
      } else if (it.kind === 'pdf' && it.storagePath) {
        const url = await getDownloadURL(storageRef(storage, it.storagePath));
        await WebBrowser.openBrowserAsync(url);
      } else if (it.kind === 'pdf' && it.url) {
        await WebBrowser.openBrowserAsync(it.url);
      }
    } catch (e: any) {
      Alert.alert('Ошибка', e?.message ?? 'Не удалось открыть');
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={theme.text} />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <FlatList
        data={rows}
        keyExtractor={(r) => r.item.id}
        ListHeaderComponent={
          event ? (
            <View style={styles.headerBlock}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventMeta}>
                {event.startDate} – {event.endDate} · {event.city}
              </Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <Text style={styles.empty}>Администратор ещё не добавил материалы.</Text>
        }
        renderItem={({ item: row }) => {
          const { item, depth } = row;
          const isFolder = item.kind === 'folder';
          const isOpen = expanded.has(item.id);
          return (
            <TouchableOpacity
              style={[styles.row, { paddingLeft: 16 + depth * 20 }]}
              onPress={() => (isFolder ? toggle(item.id) : openItem(item))}
            >
              {item.kind === 'folder' ? (
                <FolderIcon color={item.color} />
              ) : item.kind === 'pdf' ? (
                <PdfIcon />
              ) : (
                <LinkIcon />
              )}
              <Text style={styles.rowTitle} numberOfLines={2}>
                {item.title}
              </Text>
              {item.live ? <Text style={styles.liveBadge}>Live</Text> : null}
              {isFolder ? (
                <Text style={styles.chevron}>{isOpen ? '˅' : '›'}</Text>
              ) : null}
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.bg,
    padding: 24,
  },
  welcomeTitle: { color: theme.text, fontSize: 22, fontWeight: '700', marginBottom: 12 },
  welcomeText: { color: theme.textMuted, fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  welcomeBtn: {
    backgroundColor: theme.bgHeader,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  welcomeBtnText: { color: theme.text, fontWeight: '600', fontSize: 15 },
  headerBlock: { padding: 20, borderBottomWidth: 1, borderBottomColor: theme.divider },
  eventTitle: { color: theme.text, fontSize: 20, fontWeight: '700' },
  eventMeta: { color: theme.textMuted, marginTop: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingRight: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
    gap: 12,
  },
  rowTitle: { color: theme.text, fontSize: 15, flex: 1 },
  liveBadge: { color: theme.live, fontWeight: '700' },
  chevron: { color: theme.textMuted, fontSize: 20, width: 16, textAlign: 'center' },
  empty: { color: theme.textMuted, textAlign: 'center', padding: 32 },
});
