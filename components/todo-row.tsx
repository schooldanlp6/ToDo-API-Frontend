import { useRef, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import ReanimatedSwipeable, {
  type SwipeableMethods,
} from 'react-native-gesture-handler/ReanimatedSwipeable';

import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';

export type Todo = {
  id: string | number;
  title: string;
  done?: boolean;
  // optional date/category shown at the top of the row (the "Date /Cat" label in the sketch)
  category?: string;
};

type TodoRowProps = {
  todo: Todo;
  onToggle: (id: Todo['id']) => void;
  onDelete: (id: Todo['id']) => void;
  onSave: (id: Todo['id'], title: string) => void;
};

export function TodoRow({ todo, onToggle, onDelete, onSave }: TodoRowProps) {
  const swipeRef = useRef<SwipeableMethods>(null);
  // When editing, the row turns into a text field with an X to cancel (see sketch panels 3/4)
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);

  const text = useThemeColor({}, 'text');
  const icon = useThemeColor({}, 'icon');
  const tint = useThemeColor({}, 'tint');
  const card = useThemeColor({ light: '#F4F4F6', dark: '#1F2123' }, 'background');

  // Swipe right reveals Edit on the left
  const renderLeftActions = () => (
    <Pressable
      style={[styles.action, { backgroundColor: tint }]}
      onPress={() => {
        swipeRef.current?.close();
        startEditing();
      }}>
      <IconSymbol name="pencil" size={22} color="#fff" />
      <ThemedText style={styles.actionLabel}>Edit</ThemedText>
    </Pressable>
  );

  // Swipe left reveals Delete on the right
  const renderRightActions = () => (
    <Pressable
      style={[styles.action, styles.delete]}
      onPress={() => {
        swipeRef.current?.close();
        onDelete(todo.id);
      }}>
      <IconSymbol name="trash" size={22} color="#fff" />
      <ThemedText style={styles.actionLabel}>Delete</ThemedText>
    </Pressable>
  );

  const startEditing = () => {
    setDraft(todo.title);
    setEditing(true);
  };

  const saveEditing = () => {
    const title = draft.trim();
    if (title && title !== todo.title) onSave(todo.id, title);
    setEditing(false);
  };

  // Editing state: text field + X to cancel, no swipe (matches the "aaaa | X" sketch)
  if (editing) {
    return (
      <View style={[styles.row, { backgroundColor: card }]}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={saveEditing}
          style={[styles.input, { color: text }]}
        />
        <Pressable onPress={() => setEditing(false)} hitSlop={8}>
          <IconSymbol name="xmark" size={22} color={icon} />
        </Pressable>
      </View>
    );
  }

  return (
    <ReanimatedSwipeable
      ref={swipeRef}
      friction={2}
      leftThreshold={40}
      rightThreshold={40}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}>
      {/* Tap the row to edit it inline */}
      <Pressable style={[styles.row, { backgroundColor: card }]} onPress={startEditing}>
        <View style={styles.body}>
          {todo.category ? (
            <ThemedText style={[styles.category, { color: icon }]}>{todo.category}</ThemedText>
          ) : null}
          <ThemedText style={todo.done ? styles.doneText : undefined}>{todo.title}</ThemedText>
        </View>
        {/* Checkbox on the right toggles done */}
        <Pressable onPress={() => onToggle(todo.id)} hitSlop={8}>
          <IconSymbol
            name={todo.done ? 'checkmark.square.fill' : 'square'}
            size={24}
            color={todo.done ? tint : icon}
          />
        </Pressable>
      </Pressable>
    </ReanimatedSwipeable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
  },
  body: { flex: 1, gap: 2 },
  category: { fontSize: 12 },
  doneText: { textDecorationLine: 'line-through', opacity: 0.6 },
  input: { flex: 1, fontSize: 16, padding: 0 },
  action: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    marginVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  delete: { backgroundColor: '#E5484D' },
  actionLabel: { color: '#fff', fontSize: 13 },
});
