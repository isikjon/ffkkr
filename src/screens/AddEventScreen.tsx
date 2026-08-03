import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { theme } from '../theme';
import { findEventByPassword, getEventById } from '../lib/events';
import { subscribeToEvent } from '../lib/subscriptions';
import { registerPushForEvent } from '../lib/notifications';
import { RootStackParamList } from '../../App';

type Props = NativeStackScreenProps<RootStackParamList, 'AddEvent'>;

type Mode = 'choose' | 'qr' | 'password';

export function AddEventScreen({ navigation }: Props) {
  const [mode, setMode] = useState<Mode>('choose');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();
  const [scannedOnce, setScannedOnce] = useState(false);

  useEffect(() => {
    if (mode === 'qr' && !permission?.granted) {
      requestPermission();
    }
  }, [mode, permission, requestPermission]);

  const finishSubscribe = async (eventId: string, eventTitle: string) => {
    await subscribeToEvent(eventId);
    registerPushForEvent(eventId).catch(() => {});
    Alert.alert('Готово', `Вы подписаны на "${eventTitle}"`);
    navigation.navigate('MyEvents');
  };

  const handlePassword = async () => {
    if (!password.trim()) return;
    setLoading(true);
    try {
      const ev = await findEventByPassword(password.trim());
      if (!ev) {
        Alert.alert('Не найдено', 'Проверьте пароль события и повторите попытку.');
      } else {
        await finishSubscribe(ev.id, ev.title);
      }
    } catch (e: any) {
      Alert.alert('Ошибка', e?.message ?? 'Не удалось подключиться');
    } finally {
      setLoading(false);
    }
  };

  const handleScanned = async ({ data }: { data: string }) => {
    if (scannedOnce) return;
    setScannedOnce(true);
    setLoading(true);
    try {
      let eventId = data;
      try {
        const url = new URL(data);
        const idParam = url.searchParams.get('event');
        if (idParam) eventId = idParam;
      } catch {}
      const ev = await getEventById(eventId);
      if (!ev || !ev.published) {
        Alert.alert('Не найдено', 'QR-код не соответствует активному событию.');
        setScannedOnce(false);
      } else {
        await finishSubscribe(ev.id, ev.title);
      }
    } catch (e: any) {
      Alert.alert('Ошибка', e?.message ?? 'Не удалось прочитать QR');
      setScannedOnce(false);
    } finally {
      setLoading(false);
    }
  };

  if (mode === 'choose') {
    return (
      <View style={styles.root}>
        <Text style={styles.h1}>Добавить событие</Text>
        <TouchableOpacity style={styles.bigBtn} onPress={() => setMode('qr')}>
          <Text style={styles.bigBtnText}>Сканировать QR-код</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.bigBtn} onPress={() => setMode('password')}>
          <Text style={styles.bigBtnText}>Ввести пароль события</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (mode === 'password') {
    return (
      <View style={styles.root}>
        <Text style={styles.h1}>Пароль события</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Введите пароль"
          placeholderTextColor={theme.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={[styles.bigBtn, loading && { opacity: 0.5 }]}
          disabled={loading}
          onPress={handlePassword}
        >
          {loading ? (
            <ActivityIndicator color={theme.text} />
          ) : (
            <Text style={styles.bigBtnText}>Подключиться</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setMode('choose')}>
          <Text style={styles.link}>← Назад</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!permission) {
    return (
      <View style={styles.root}>
        <ActivityIndicator color={theme.text} />
      </View>
    );
  }
  if (!permission.granted) {
    return (
      <View style={styles.root}>
        <Text style={styles.info}>Нужен доступ к камере для сканирования QR.</Text>
        <TouchableOpacity style={styles.bigBtn} onPress={requestPermission}>
          <Text style={styles.bigBtnText}>Разрешить</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setMode('choose')}>
          <Text style={styles.link}>← Назад</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView
        style={StyleSheet.absoluteFill}
        onBarcodeScanned={scannedOnce ? undefined : handleScanned}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      />
      <View style={styles.qrOverlay}>
        <View style={styles.qrFrame} />
        <Text style={styles.qrHint}>Наведите камеру на QR-код события</Text>
        <TouchableOpacity style={styles.qrBack} onPress={() => setMode('choose')}>
          <Text style={styles.bigBtnText}>Отмена</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.bg, padding: 24, justifyContent: 'center' },
  h1: { color: theme.text, fontSize: 24, fontWeight: '700', marginBottom: 24, textAlign: 'center' },
  bigBtn: {
    backgroundColor: theme.bgHeader,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  bigBtnText: { color: theme.text, fontSize: 16, fontWeight: '600' },
  input: {
    backgroundColor: theme.card,
    color: theme.text,
    padding: 14,
    borderRadius: 10,
    marginBottom: 16,
    fontSize: 16,
  },
  link: { color: theme.accent, textAlign: 'center', marginTop: 16 },
  info: { color: theme.text, textAlign: 'center', marginBottom: 20 },
  qrOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  qrFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: theme.text,
    borderRadius: 12,
  },
  qrHint: { color: theme.text, marginTop: 20, fontSize: 14 },
  qrBack: {
    position: 'absolute',
    bottom: 40,
    backgroundColor: theme.bgHeader,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 24,
  },
});
