import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddTodoBar } from '@/components/add-todo-bar';
import { SearchBar } from '@/components/search-bar';
import { ThemedText } from '@/components/themed-text';
import { TodoRow, type Todo } from '@/components/todo-row';
import { apiFetch, endpoints } from '@/constants/api';

type Props = {
  // 'inbox' holds the unsorted todos that haven't been moved to ToDo/Done yet
  status: 'inbox' | 'todo' | 'done';
  heading: string;
  // How the floating add control renders: 'input' = field + button, 'button' = button only, omitted = nothing
  addMode?: 'input' | 'button';
  // Whether to show the search bar (the Inbox is capture-only, so it opts out)
  searchable?: boolean;
};

export function TodoListScreen({ status, heading, addMode, searchable = true }: Props) {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch the list for this status (optionally filtered by the search query)
  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ status });
        if (query.trim()) params.set('q', query.trim());
        const res = await apiFetch(`${endpoints.todos}?${params}`, { signal });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        const data = (await res.json()) as Todo[];
        // items in the Done list are done by default if the API doesn't say otherwise
        setItems(data.map((t) => ({ ...t, done: t.done ?? status === 'done' })));
      } catch (e) {
        if ((e as Error).name !== 'AbortError') {
          setError((e as Error).message);
          setItems([]);
        }
      } finally {
        setLoading(false);
      }
    },
    [query, status],
  );

  useEffect(() => {
    const controller = new AbortController();
    // debounce so typing in the search box doesn't fire a request per keystroke
    const timer = setTimeout(() => load(controller.signal), 250);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [load]);

  // Post a new todo to the API, then refresh the list to show it
  const handleAdd = useCallback(
    async (title: string) => {
      try {
        const res = await apiFetch(endpoints.todos, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, status }),
        });
        if (!res.ok) throw new Error(`Request failed (${res.status})`);
        await load();
      } catch (e) {
        setError((e as Error).message);
      }
    },
    [load, status],
  );

  // Flip a todo's done state. Update the UI immediately, then sync to the API.
  const handleToggle = useCallback((id: Todo['id']) => {
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
    apiFetch(endpoints.toggleTodo(id), { method: 'POST' }).catch(() => {});
  }, []);

  // Remove a todo. Drop it from the list straight away, then tell the API.
  const handleDelete = useCallback((id: Todo['id']) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
    apiFetch(endpoints.todo(id), { method: 'DELETE' }).catch(() => {});
  }, []);

  // Rename a todo from inline editing. Show the new title at once, then save it.
  const handleSave = useCallback((id: Todo['id'], title: string) => {
    setItems((prev) => prev.map((t) => (t.id === id ? { ...t, title } : t)));
    apiFetch(endpoints.todo(id), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    }).catch(() => {});
  }, []);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <View style={styles.header}>
        <ThemedText type="title">{heading}</ThemedText>
        {searchable && (
          <SearchBar value={query} onChangeText={setQuery} placeholder={`Search ${heading.toLowerCase()}`} />
        )}
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TodoRow todo={item} onToggle={handleToggle} onDelete={handleDelete} onSave={handleSave} />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            {loading ? (
              <ActivityIndicator />
            ) : error ? (
              <ThemedText>{error}</ThemedText>
            ) : (
              <ThemedText>No results</ThemedText>
            )}
          </View>
        }
        contentContainerStyle={items.length === 0 ? styles.emptyContainer : undefined}
      />
      {/* Floating add control: Inbox gets the field + button, ToDo gets the button only, Done gets nothing */}
      {addMode && <AddTodoBar mode={addMode} onAdd={handleAdd} />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: 16, gap: 12 },
  empty: { padding: 24, alignItems: 'center' },
  emptyContainer: { flexGrow: 1, justifyContent: 'center' },
});
