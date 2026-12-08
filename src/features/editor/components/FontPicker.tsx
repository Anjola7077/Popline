import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useTheme } from '../../../theme/ThemeProvider';
import type { ThemeColors } from '../../../theme/themes';
import { FONT_CATALOG } from '../fonts/fontRegistry';
import { useFontPreferences } from '../fonts/useFontPreferences';

type Props = {
  value?: string;
  onSelect: (fontFamily: string | undefined) => void;
};

const categories = [
  'All',
  'Sans-serif',
  'Modern',
  'Serif',
  'Display',
  'Handwriting',
  'Monospace',
];

export function FontPicker({ value, onSelect }: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const {
    favorites,
    recent,
    toggleFavorite,
    recordRecent,
  } = useFontPreferences();

  const selected = FONT_CATALOG.find(
    (font) => font.fontFamily === value
  );

  const filteredFonts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return FONT_CATALOG.filter((font) => {
      const matchesCategory =
        category === 'All' || font.category === category;

      const matchesSearch =
        !query ||
        font.name.toLowerCase().includes(query) ||
        font.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [search, category]);

  const choose = (fontFamily: string | undefined) => {
    const font = FONT_CATALOG.find(
      (item) => item.fontFamily === fontFamily
    );
    if (font) recordRecent(font.id);

    onSelect(fontFamily);
    setVisible(false);
    setSearch('');
    setCategory('All');
  };

  const renderFontItem = (font: typeof FONT_CATALOG[number]) => {
    const active = value === font.fontFamily;
    const favorite = favorites.includes(font.id);

    return (
      <View key={font.id} style={styles.fontItem}>
        <Pressable
          onPress={() => choose(font.fontFamily)}
          style={styles.fontItemMain}
        >
          <View style={styles.fontInfo}>
            <Text
              style={[
                styles.fontName,
                { fontFamily: font.fontFamily },
              ]}
            >
              {font.name}
            </Text>
            <Text
              style={[
                styles.fontPreview,
                { fontFamily: font.fontFamily },
              ]}
            >
              Aa Bb Cc 123
            </Text>
            <Text style={styles.fontCategory}>
              {font.category}
              {font.variable ? '  ·  Variable' : ''}
            </Text>
          </View>
          {active && <Text style={styles.check}>✓</Text>}
        </Pressable>

        <Pressable
          onPress={() => toggleFavorite(font.id)}
          accessibilityRole="button"
          accessibilityLabel={
            favorite ? 'Remove favorite font' : 'Add favorite font'
          }
          style={styles.favoriteButton}
        >
          <Text style={[
            styles.favoriteIcon,
            favorite && styles.favoriteActive,
          ]}>
            {favorite ? '★' : '☆'}
          </Text>
        </Pressable>
      </View>
    );
  };

  const visibleIds = new Set(filteredFonts.map((font) => font.id));
  const recentFonts = recent
    .map((id) => FONT_CATALOG.find((font) => font.id === id))
    .filter((font) => !!font && visibleIds.has(font.id)) as typeof FONT_CATALOG;
  const favoriteFonts = favorites
    .map((id) => FONT_CATALOG.find((font) => font.id === id))
    .filter((font) => !!font && visibleIds.has(font.id)) as typeof FONT_CATALOG;

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose font family"
        onPress={() => setVisible(true)}
        style={styles.selector}
      >
        <View style={styles.selectorInfo}>
          <Text style={styles.selectorLabel}>FONT FAMILY</Text>
          <Text
            numberOfLines={1}
            style={[
              styles.selectedName,
              selected ? { fontFamily: selected.fontFamily } : null,
            ]}
          >
            {selected?.name ?? 'System Default'}
          </Text>
        </View>
        <Text style={styles.selectorAction}>BROWSE  ›</Text>
      </Pressable>

      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modal}>
          <View style={styles.header}>
            <View>
              <Text style={styles.heading}>FONT LIBRARY</Text>
              <Text style={styles.subtitle}>
                {FONT_CATALOG.length} typefaces · Offline collection
              </Text>
            </View>
            <Pressable
              onPress={() => setVisible(false)}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close font library"
            >
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search fonts..."
            placeholderTextColor="#737B88"
            style={styles.search}
            autoCapitalize="none"
            autoCorrect={false}
            clearButtonMode="while-editing"
          />

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categories}
          >
            {categories.map((item) => {
              const active = category === item;
              return (
                <Pressable
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[
                    styles.category,
                    active && styles.categoryActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      active && styles.categoryTextActive,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
          >
            {recentFonts.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>RECENTLY USED</Text>
                {recentFonts.map(renderFontItem)}
              </>
            )}

            {favoriteFonts.length > 0 && (
              <>
                <Text style={styles.sectionLabel}>FAVOURITES</Text>
                {favoriteFonts.map(renderFontItem)}
              </>
            )}

            <Text style={styles.sectionLabel}>ALL FONTS</Text>

            <Pressable
              onPress={() => choose(undefined)}
              style={[
                styles.fontItem,
                !value && styles.fontItemActive,
              ]}
            >
              <View style={styles.fontInfo}>
                <Text style={styles.fontName}>System Default</Text>
                <Text style={styles.fontPreview}>Aa Bb Cc 123</Text>
              </View>
              {!value && <Text style={styles.check}>✓</Text>}
            </Pressable>

            {filteredFonts.map(renderFontItem)}

            {filteredFonts.length === 0 && (
              <Text style={styles.empty}>
                No fonts match your search.
              </Text>
            )}
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
  selector: {
    minHeight: 58,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.panel2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorInfo: {
    flex: 1,
    gap: 4,
  },
  selectorLabel: {
    color: theme.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  selectedName: {
    color: theme.white,
    fontSize: 15,
    fontWeight: '700',
  },
  selectorAction: {
    color: theme.lime,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  modal: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingTop: 20,
    paddingHorizontal: 16,
  },
  header: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heading: {
    color: theme.white,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 1,
  },
  subtitle: {
    color: theme.muted,
    fontSize: 11,
    marginTop: 4,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    color: theme.white,
    fontSize: 17,
  },
  search: {
    height: 46,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.panel,
    color: theme.white,
    paddingHorizontal: 14,
    marginTop: 12,
    fontSize: 13,
  },
  categories: {
    gap: 7,
    paddingVertical: 14,
  },
  category: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: theme.panel2,
    borderWidth: 1,
    borderColor: theme.border,
  },
  categoryActive: {
    backgroundColor: theme.lime,
    borderColor: theme.lime,
  },
  categoryText: {
    color: theme.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  categoryTextActive: {
    color: theme.bg,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 28,
    gap: 7,
  },
  sectionLabel: {
    color: theme.muted,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 2,
  },
  fontItemMain: {
    flex: 1,
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoriteButton: {
    width: 38,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteIcon: {
    color: theme.muted,
    fontSize: 21,
  },
  favoriteActive: {
    color: theme.lime,
  },
  fontItem: {
    minHeight: 76,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fontItemActive: {
    borderColor: theme.lime,
    backgroundColor: theme.panel2,
  },
  fontInfo: {
    flex: 1,
    gap: 3,
  },
  fontName: {
    color: theme.white,
    fontSize: 16,
    fontWeight: '700',
  },
  fontPreview: {
    color: theme.white,
    fontSize: 13,
  },
  fontCategory: {
    color: theme.muted,
    fontSize: 9,
  },
  check: {
    color: theme.lime,
    fontSize: 19,
    fontWeight: '900',
    marginLeft: 10,
  },
  empty: {
    color: theme.muted,
    textAlign: 'center',
    padding: 30,
    fontSize: 12,
  },
  });
}
