import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type FoodItem = { id: string; name: string; expires: string };

// Whole days from today until the date (negative = already past)
function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function describe(days: number): string {
  if (days < 0) return `Expired ${-days} day(s) ago`;
  if (days === 0) return 'Expires today';
  if (days === 1) return 'Expires tomorrow';
  return `${days} days left`;
}

const palette = {
  light: { background: '#ffffff', text: '#000000', subtext: '#666666', border: '#cccccc', placeholder: '#999999' },
  dark: { background: '#121212', text: '#ffffff', subtext: '#aaaaaa', border: '#444444', placeholder: '#777777' },
};

export default function HomeScreen() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? palette.dark : palette.light;
  const [name, setName] = useState('');
  const [expires, setExpires] = useState('');
  const [items, setItems] = useState<FoodItem[]>([]);
  const [error, setError] = useState('');

  function addItem() {
    if (!name.trim()) {
      setError('Enter a food name.');
      return;
    }
    const validFormat = /^\d{4}-\d{2}-\d{2}$/.test(expires);
    if (!validFormat || isNaN(new Date(expires + 'T00:00:00').getTime())) {
      setError('Enter the date as YYYY-MM-DD, like 2026-12-25.');
      return;
    }
    setItems([...items, { id: Date.now().toString(), name: name.trim(), expires }]);
    setName('');
    setExpires('');
    setError('');
  }

  function removeItem(id: string) {
    setItems(items.filter((item) => item.id !== id));
  }

  // YYYY-MM-DD strings sort correctly as plain text
  const sorted = [...items].sort((a, b) => a.expires.localeCompare(b.expires));

  return (
  <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
    <Text style={[styles.title, { color: theme.text }]}>My Fridge</Text>

    <TextInput
      style={[styles.input, { color: theme.text, borderColor: theme.border }]}
      placeholder="Food name (e.g. milk)"
      placeholderTextColor={theme.placeholder}
      value={name}
      onChangeText={setName}
    />
    <TextInput
      style={[styles.input, { color: theme.text, borderColor: theme.border }]}
      placeholder="Expires (YYYY-MM-DD)"
      placeholderTextColor={theme.placeholder}
      value={expires}
      onChangeText={setExpires}
      autoCapitalize="none"
    />
    {error ? <Text style={styles.error}>{error}</Text> : null}

    <Pressable style={styles.addButton} onPress={addItem}>
      <Text style={styles.addButtonText}>Add</Text>
    </Pressable>

    <FlatList
      data={sorted}
      keyExtractor={(item) => item.id}
      ListEmptyComponent={<Text style={[styles.empty, { color: theme.subtext }]}>Nothing added yet.</Text>}
      renderItem={({ item }) => {
        const days = daysUntil(item.expires);
        return (
          <View style={[styles.row, { borderBottomColor: theme.border }]}>
            <View>
              <Text style={[styles.itemName, { color: theme.text }]}>{item.name}</Text>
              <Text style={[styles.itemDays, { color: theme.subtext }, days <= 2 && styles.soon]}>
                {describe(days)}
              </Text>
            </View>
            <Pressable onPress={() => removeItem(item.id)}>
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          </View>
        );
      }}
    />
  </SafeAreaView>
);
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 10, fontSize: 16 },
  TextInput: { color: 'white', fontSize: 16, fontWeight: '600' },
  error: { color: '#c0392b', marginBottom: 10 },
  addButton: { backgroundColor: '#2e86de', borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 20 },
  addButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
  empty: { color: '#888', textAlign: 'center', marginTop: 20 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  itemName: { fontSize: 18, color: '#ffffff' },
  itemDays: { color: '#666', marginTop: 2 },
  soon: { color: '#c0392b', fontWeight: '600' },
  remove: { color: '#c0392b' },
});
