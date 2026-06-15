import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';

type AddTodoBarProps = {
  // 'input' shows the text field next to the add button (Inbox); 'button' shows only the add button (ToDo)
  mode: 'input' | 'button';
  // Called with the trimmed title when the user submits a new todo
  onAdd: (title: string) => void;
};

export function AddTodoBar({ mode, onAdd }: AddTodoBarProps) {
  const [value, setValue] = useState('');
  // In 'button' mode the field stays hidden until the add button reveals it
  const [open, setOpen] = useState(mode === 'input');

  const text = useThemeColor({}, 'text');
  const icon = useThemeColor({}, 'icon');
  const tint = useThemeColor({}, 'tint');
  const field = useThemeColor({ light: '#EFEFF2', dark: '#1F2123' }, 'background');

  // Whether the text field is currently visible
  const showInput = mode === 'input' || open;

  const submit = () => {
    const title = value.trim();
    if (!title) {
      // Nothing typed yet: in 'button' mode the tap just opens the field
      if (mode === 'button') setOpen(true);
      return;
    }
    onAdd(title);
    setValue('');
    if (mode === 'button') setOpen(false);
  };

  return (
    <View style={styles.container} pointerEvents="box-none">
      {showInput && (
        <TextInput
          value={value}
          onChangeText={setValue}
          placeholder="Add a todo"
          placeholderTextColor={icon}
          returnKeyType="done"
          onSubmitEditing={submit}
          autoFocus={mode === 'button'}
          style={[styles.input, { backgroundColor: field, color: text }]}
        />
      )}
      <Pressable
        onPress={submit}
        style={({ pressed }) => [styles.button, { backgroundColor: tint, opacity: pressed ? 0.85 : 1 }]}>
        <IconSymbol name="plus" size={24} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // Floats over the list, pinned to the bottom-right
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  input: {
    flex: 1,
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 18,
    fontSize: 16,
  },
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    // subtle elevation so the button reads as floating
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
});
