import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Opacity, Size, Space } from '@/constants/theme';
import { CATEGORY_ICONS, DEFAULT_ICON } from '@/domain/categories';
import type { CategoryId, EntryKind } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/store/use-store';

import { Button } from './button';
import { Glyph } from './category-icon';
import { Field } from './field';
import { ThemedText } from './themed-text';

type CreateProps = {
  kind: EntryKind;
  /** Called with the new id once the Category is stored. */
  onCreated: (id: CategoryId) => void;
  onCancel: () => void;
  /** Lets the host sheet keep its dirty guard honest while this step is showing. */
  onDirtyChange?: (dirty: boolean) => void;
};

/** Title for the host sheet while the create step is showing. */
export function newCategoryTitle(kind: EntryKind) {
  return kind === 'expense' ? 'New expense category' : 'New income category';
}

/**
 * The inline create step: a Name field (focused, selected), the icon grid, Add and Cancel.
 * Renders inside whichever sheet is already open, never as a second Modal.
 */
export function CategoryCreate({ kind, onCreated, onCancel, onDirtyChange }: CreateProps) {
  const addCategory = useStore((s) => s.addCategory);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(DEFAULT_ICON);
  const [error, setError] = useState<string | null>(null);
  const dirty = name !== '' || icon !== DEFAULT_ICON;

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  function submit() {
    if (!name.trim()) return setError('Give it a name');
    onCreated(addCategory({ kind, name: name.trim(), icon }));
  }

  return (
    <>
      <Field
        label="Name"
        value={name}
        onChangeText={(t) => {
          setName(t);
          if (error) setError(null);
        }}
        onSubmitEditing={submit}
        placeholder={kind === 'expense' ? 'Groceries' : 'Salary'}
        autoFocus
        autoCapitalize="sentences"
        error={error}
      />
      <IconPicker value={icon} onChange={setIcon} />
      <Button title="Add" onPress={submit} />
      <Button title="Cancel" variant="quiet" onPress={onCancel} />
    </>
  );
}

/** A wrapping grid of the curated icons, 44pt targets, the selected one on `lamp`. */
export function IconPicker({ value, onChange }: { value: string; onChange: (icon: string) => void }) {
  const theme = useTheme();
  return (
    <View style={styles.picker}>
      <ThemedText type="caps" color="fg2">
        Icon
      </ThemedText>
      <View style={styles.grid}>
        {CATEGORY_ICONS.map((name) => {
          const selected = name === value;
          return (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityLabel={name}
              accessibilityState={{ selected }}
              onPress={() => onChange(name)}
              style={({ pressed }) => [styles.target, { backgroundColor: selected ? theme.lamp : theme.panel2, borderColor: selected ? theme.lamp : theme.line }, pressed && styles.pressed]}>
              <Glyph name={name} color={selected ? theme.onLamp : theme.fg} size={Size.iconTarget / 2 - Space.unit} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  picker: { gap: Space.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm },
  target: {
    width: Size.iconTarget,
    height: Size.iconTarget,
    borderRadius: Size.iconTarget / 2,
    borderWidth: Size.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: Opacity.pressed },
});
