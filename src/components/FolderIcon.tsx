import React from 'react';
import { View, StyleSheet } from 'react-native';
import { FolderColor } from '../types';
import { folderColors } from '../theme';

interface Props {
  color?: FolderColor;
  size?: number;
}

export function FolderIcon({ color = 'gray', size = 22 }: Props) {
  const c = folderColors[color];
  return (
    <View style={[styles.wrap, { width: size * 1.3, height: size }]}>
      <View style={[styles.tab, { backgroundColor: c, width: size * 0.5, height: size * 0.25 }]} />
      <View style={[styles.body, { backgroundColor: c, width: size * 1.3, height: size * 0.85 }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { justifyContent: 'flex-end' },
  tab: { borderTopLeftRadius: 3, borderTopRightRadius: 3, marginLeft: 2 },
  body: { borderRadius: 3, position: 'absolute', bottom: 0 },
});
