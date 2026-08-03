import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Swipeable, RectButton } from 'react-native-gesture-handler';
import { getSubscribedEventIds, unsubscribeFromEvent } from '../lib/subscriptions';
import { unregisterPushForEvent } from '../lib/notifications';
import { getEventsByIds } from '../lib/events';
import { EventDoc } from '../types';
import { theme } from '../theme';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'MyEvents'>;

export function MyEventsScreen({ navigation }: Props) {
  const [events, setEvents] = useState<EventDoc[]>([]);
  const [loading, setLoading] = useState(false);
  const [openRow, setOpenRow] = useState<Swipeable | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const ids = await getSubscribedEventIds();
      const list = await getEventsByIds(ids);
      setEvents(list);
    } catch (e: any) {
      Alert.alert('Ошибка', e?.message ?? 'Не удалось загрузить события');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const performUnsubscribe = async (ev: EventDoc) => {
    await unsubscribeFromEvent(ev.id);
    unregisterPushForEvent(ev.id).catch(() => {});
    load();
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
        <View>
          <Text style={styles.brand}>ФФККР</Text>
          <Text style={styles.brandSub}>СОБЫТИЯ</Text>
        </View>
      </View>

      <View style={styles.topBar}>
        <Text style={styles.title}>Мои события</Text>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddEvent')}
        >
          <Text style={styles.addBtnText}>+ Добавить</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={events}
        keyExtractor={(e) => e.id}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={load} tintColor={theme.text} />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>
            Список пуст. Нажмите «+ Добавить» и отсканируйте QR или введите пароль события.
          </Text>
        }
        renderItem={({ item }) => {
          let rowRef: Swipeable | null = null;
          return (
            <Swipeable
              ref={(r) => { rowRef = r; }}
              onSwipeableWillOpen={() => {
                if (openRow && openRow !== rowRef) openRow.close();
                setOpenRow(rowRef);
              }}
              overshootRight={false}
              friction={2}
              rightThreshold={40}
              renderRightActions={() => (
                <RectButton
                  style={styles.deleteAction}
                  onPress={() => {
                    rowRef?.close();
                    performUnsubscribe(item);
                  }}
                >
                  <Text style={styles.deleteActionText}>Удалить</Text>
                </RectButton>
              )}
            >
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.card}
                onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
              >
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardMeta}>
                  {item.startDate} – {item.endDate} · {item.city}
                </Text>
              </TouchableOpacity>
            </Swipeable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg },
  header: {
    backgroundColor: theme.bgHeader,
    paddingTop: 48,
    paddingBottom: 24,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logo: { width: 56, height: 56 },
  brand: { color: theme.text, fontSize: 30, fontWeight: '800', letterSpacing: 2 },
  brandSub: { color: theme.text, fontSize: 13, letterSpacing: 4, marginTop: 2 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  title: { color: theme.text, fontSize: 22, fontWeight: '600' },
  addBtn: {
    backgroundColor: theme.bgHeader,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addBtnText: { color: theme.text, fontWeight: '600' },
  card: {
    padding: 16,
    backgroundColor: theme.bg,
    borderBottomWidth: 1,
    borderBottomColor: theme.divider,
  },
  cardTitle: { color: theme.accent, fontSize: 16, fontWeight: '600' },
  cardMeta: { color: theme.textMuted, marginTop: 4, fontSize: 13 },
  deleteAction: {
    backgroundColor: '#ff3b30',
    justifyContent: 'center',
    alignItems: 'center',
    width: 90,
  },
  deleteActionText: { color: '#fff', fontSize: 15, fontWeight: '600', paddingHorizontal: 10 },
  empty: { color: theme.textMuted, textAlign: 'center', padding: 32, lineHeight: 20 },
});
