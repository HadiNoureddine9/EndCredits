import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Opacity, Size, Space } from '@/constants/theme';
import { CATEGORY_ICONS, DEFAULT_ICON, categoriesOf } from '@/domain/categories';
import type { Category, EntryKind } from '@/domain/types';
import { useTheme } from '@/hooks/use-theme';
import { useStore } from '@/store/use-store';

import { Button } from './button';
import { CategoryIcon, Glyph } from './category-icon';
import { Field } from './field';
import { Row } from './row';
import { Section } from './section';
import { Sheet } from './sheet';
import { ThemedText } from './themed-text';

type Props = { onClose: () => void };

/** Manage Categories: Expense ones first, then Income. Tap a row to edit. */
export function CategoriesSheet({ onClose }: Props) {
  const categories = useStore((s) => s.data.categories);
  const [editing, setEditing] = useState<Category | EntryKind | null>(null);

  if (editing !== null) {
    return (
      <CategoryForm
        existing={typeof editing === 'string' ? undefined : editing}
        kind={typeof editing === 'string' ? editing : editing.kind}
        onClose={() => setEditing(null)}
      />
    );
  }

  const list = (kind: EntryKind) =>
    categoriesOf(categories, kind).map((c) => (
      <Row key={c.id} leading={<CategoryIcon category={c} />} title={c.name} onPress={() => setEditing(c)} />
    ));

  return (
    <Sheet visible title="Categories" onClose={onClose}>
      <ThemedText type="small" color="fg2">
        Categories have no limits; they exist for the breakdown only. An Entry without one is Free.
      </ThemedText>
      <Section label="Expense" empty="None yet">
        {list('expense')}
      </Section>
      <Button title="Add expense category" variant="quiet" onPress={() => setEditing('expense')} />
      <Section label="Income" empty="None yet">
        {list('income')}
      </Section>
      <Button title="Add income category" variant="quiet" onPress={() => setEditing('income')} />
      <Button title="Done" variant="quiet" onPress={onClose} />
    </Sheet>
  );
}

function CategoryForm({ existing, kind, onClose }: { existing?: Category; kind: EntryKind; onClose: () => void }) {
  const addCategory = useStore((s) => s.addCategory);
  const updateCategory = useStore((s) => s.updateCategory);
  const deleteCategory = useStore((s) => s.deleteCategory);

  const initial = { name: existing?.name ?? '', icon: existing?.icon ?? DEFAULT_ICON };
  const [name, setName] = useState(initial.name);
  const [icon, setIcon] = useState(initial.icon);
  const [error, setError] = useState<string | null>(null);
  const dirty = name !== initial.name || icon !== initial.icon;

  function submit() {
    if (!name.trim()) return setError('Give it a name');
    if (existing) updateCategory(existing.id, { name: name.trim(), icon });
    else addCategory({ kind, name: name.trim(), icon });
    onClose();
  }

  const noun = kind === 'expense' ? 'Expense category' : 'Income category';

  return (
    <Sheet visible dirty={dirty} title={existing ? `Edit ${noun.toLowerCase()}` : noun} onClose={onClose}>
      <Field
        label="Name"
        value={name}
        onChangeText={(t) => {
          setName(t);
          if (error) setError(null);
        }}
        placeholder={kind === 'expense' ? 'Groceries' : 'Salary'}
        autoFocus
        autoCapitalize="sentences"
        error={error}
      />
      <IconPicker value={icon} onChange={setIcon} />
      <Button title={existing ? 'Save' : 'Add'} onPress={submit} />
      {existing && (
        <Button
          variant="destructive"
          title="Remove"
          confirmTitle="Tap again: its Entries become Free"
          onPress={() => {
            deleteCategory(existing.id);
            onClose();
          }}
        />
      )}
    </Sheet>
  );
}

/** A wrapping grid of the curated icons, 44pt targets, the selected one on `accent`. */
function IconPicker({ value, onChange }: { value: string; onChange: (icon: string) => void }) {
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
