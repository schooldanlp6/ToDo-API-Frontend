import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { useThemeColor } from '@/hooks/use-theme-color';

type SearchBarProps = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  value: string;
  onChangeText: (value: string) => void;
};

export function SearchBar({ value, onChangeText, placeholder = 'Search', ...rest }: SearchBarProps) {
  const text = useThemeColor({}, 'text');
  const icon = useThemeColor({}, 'icon');
  const background = useThemeColor({ light: '#EFEFF2', dark: '#1F2123' }, 'background');

  return (
    <View style={[styles.container, { backgroundColor: background }]}>
      <IconSymbol name="magnifyingglass" size={18} color={icon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={icon}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        style={[styles.input, { color: text }]}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    padding: 0,
  },
});
