import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { type ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { Derived, Size } from '@/constants/theme';
import type { Category } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';

type GlyphName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** A glyph from the curated list. `Category.icon` is a string, so it is cast once, here. */
export function Glyph({ name, color, size = Size.categoryGlyph }: { name: string; color: string; size?: number }) {
  return <MaterialCommunityIcons name={name as GlyphName} size={size} color={color} />;
}

type CircleProps = {
  /** No category: a neutral dot on `panel2`, so titles stay aligned. */
  category: Pick<Category, 'icon' | 'color'> | undefined;
  /** Row circles are 28; chips use 22. */
  size?: number;
  /** Chip on `lamp`: glyph in `onLamp`. */
  selected?: boolean;
};

/** The category circle: the icon in the category colour on a dark tint of it. */
export function CategoryIcon({ category, size = Size.categoryCircle, selected }: CircleProps) {
  const theme = useTheme();
  const glyph = size === Size.categoryCircle ? Size.categoryGlyph : Size.chipGlyph;
  const circle = { width: size, height: size, borderRadius: size / 2 };
  if (!category) {
    return (
      <View style={[styles.circle, circle, { backgroundColor: selected ? Derived.onLampSoft : theme.panel2 }]}>
        <View style={[styles.dot, { backgroundColor: selected ? theme.onLamp : theme.fg2 }]} />
      </View>
    );
  }
  return (
    <View style={[styles.circle, circle, { backgroundColor: selected ? Derived.onLampSoft : category.color + Derived.tintAlpha }]}>
      <Glyph name={category.icon} color={selected ? theme.onLamp : category.color} size={glyph} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  dot: { width: Size.sparkDot, height: Size.sparkDot, borderRadius: Size.sparkDot / 2 },
});
