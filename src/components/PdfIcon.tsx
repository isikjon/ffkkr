import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface Props {
  size?: number;
}

export function PdfIcon({ size = 22 }: Props) {
  const width = size * 0.9;
  const height = size;
  const fold = size * 0.3;
  return (
    <View style={[styles.wrap, { width, height }]}>
      <View style={[styles.page, { width, height }]} />
      <View style={[styles.corner, { borderLeftWidth: fold, borderBottomWidth: fold }]} />
      <View style={[styles.label, { width: width * 0.75, bottom: height * 0.18 }]}>
        <Text style={styles.labelText}>PDF</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { justifyContent: 'center', alignItems: 'center' },
  page: {
    backgroundColor: '#f2f2f2',
    borderRadius: 2,
    position: 'absolute',
    left: 0,
    top: 0,
  },
  corner: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 0,
    height: 0,
    borderLeftColor: 'transparent',
    borderBottomColor: '#2a2a2a',
  },
  label: {
    position: 'absolute',
    backgroundColor: '#d63a3a',
    paddingVertical: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 1,
  },
  labelText: {
    color: '#fff',
    fontSize: 7,
    fontWeight: '800',
  },
});
