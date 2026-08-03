import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  size?: number;
}

export function LinkIcon({ size = 22 }: Props) {
  return (
    <View style={[styles.wrap, { width: size * 0.9, height: size }]}>
      <Text style={[styles.icon, { fontSize: size * 0.85 }]}>🔗</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  icon: { textAlign: 'center' },
});
