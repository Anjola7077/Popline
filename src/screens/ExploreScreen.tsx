import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors } from '../theme/themes';
import {
  exploreTemplates,
  templateCategories,
  type PoplineTemplate,
} from '../features/explore/data/templates';
import TemplatePreview from '../features/explore/components/TemplatePreview';

type Props = {
  onSelectTemplate: (template: PoplineTemplate) => void;
  onCreateBlank: () => void;
};

export default function ExploreScreen({
  onSelectTemplate,
  onCreateBlank,
}: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const filteredTemplates = useMemo(
    () =>
      activeCategory === 'All'
        ? exploreTemplates
        : exploreTemplates.filter(
            (template) => template.category === activeCategory,
          ),
    [activeCategory],
  );

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <View style={styles.headingCopy}>
          <Text style={styles.eyebrow}>THE CREATIVE LIBRARY</Text>
          <Text style={styles.title}>Explore</Text>
          <Text style={styles.description}>
            A little inspiration. A lot of possibilities.
          </Text>
        </View>
        <View style={styles.headingIcon}>
          <Ionicons name="compass-outline" size={25} color={theme.lime} />
        </View>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.blankCard,
          pressed && styles.pressed,
        ]}
        onPress={onCreateBlank}
        accessibilityRole="button"
        accessibilityLabel="Create a blank project"
      >
        <View style={styles.blankIcon}>
          <Ionicons name="add" size={25} color={theme.lime} />
        </View>
        <View style={styles.blankCopy}>
          <Text style={styles.blankTitle}>Start from scratch</Text>
          <Text style={styles.blankDescription}>
            Bring a fresh idea to an empty canvas.
          </Text>
        </View>
        <Ionicons name="arrow-forward" size={18} color={theme.lime} />
      </Pressable>

      <View style={styles.sectionHeading}>
        <View>
          <Text style={styles.sectionTitle}>Templates</Text>
          <Text style={styles.sectionSubtitle}>
            Start with a layout, make it yours.
          </Text>
        </View>
        <Text style={styles.count}>
          {filteredTemplates.length.toString().padStart(2, '0')}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
      >
        {templateCategories.map((category) => {
          const selected = activeCategory === category;

          return (
            <Pressable
              key={category}
              onPress={() => setActiveCategory(category)}
              style={[
                styles.categoryChip,
                selected && styles.categoryChipActive,
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text
                style={[
                  styles.categoryText,
                  selected && styles.categoryTextActive,
                ]}
              >
                {category}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.templateList}>
        {filteredTemplates.map((template) => (
          <Pressable
            key={template.id}
            onPress={() => onSelectTemplate(template)}
            style={({ pressed }) => [
              styles.templateCard,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Use ${template.name} template`}
          >
            <TemplatePreview template={template} />

            <View style={styles.templateInfo}>
              <View style={styles.templateMeta}>
                <Text style={styles.templateCategory}>
                  {template.category.toUpperCase()}
                </Text>
                <View style={styles.metaDot} />
                <Text style={styles.templateFormat}>
                  {template.format}
                </Text>
              </View>
              <Text style={styles.templateName}>{template.name}</Text>
              <Text style={styles.templateDescription}>
                {template.description}
              </Text>
              <View style={styles.useTemplate}>
                <Text style={styles.useTemplateText}>USE TEMPLATE</Text>
                <Ionicons name="arrow-forward" size={13} color={theme.lime} />
              </View>
            </View>
          </Pressable>
        ))}

        {filteredTemplates.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="layers-outline" size={25} color={theme.dim} />
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptyDescription}>
              More templates are on the way.
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 27,
    paddingBottom: 35,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headingCopy: {
    flex: 1,
  },
  eyebrow: {
    color: theme.lime,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 7,
  },
  title: {
    color: theme.white,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  description: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 5,
  },
  headingIcon: {
    width: 48,
    height: 48,
    borderRadius: 17,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  blankCard: {
    minHeight: 82,
    borderRadius: 18,
    backgroundColor: theme.lime,
    paddingHorizontal: 15,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 29,
  },
  blankIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  blankCopy: {
    flex: 1,
  },
  blankTitle: {
    color: theme.bg,
    fontSize: 14,
    fontWeight: '900',
  },
  blankDescription: {
    color: theme.accentText,
    fontSize: 10,
    marginTop: 4,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    color: theme.white,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  sectionSubtitle: {
    color: theme.muted,
    fontSize: 10,
    marginTop: 4,
  },
  count: {
    color: theme.dim,
    fontSize: 12,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  categoryList: {
    gap: 8,
    paddingBottom: 17,
  },
  categoryChip: {
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.panel,
    borderRadius: 30,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  categoryChipActive: {
    backgroundColor: theme.lime,
    borderColor: theme.lime,
  },
  categoryText: {
    color: theme.muted,
    fontSize: 10,
    fontWeight: '800',
  },
  categoryTextActive: {
    color: theme.bg,
  },
  templateList: {
    gap: 11,
  },
  templateCard: {
    minHeight: 158,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.panel,
    paddingHorizontal: 9,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  templateInfo: {
    flex: 1,
    paddingLeft: 9,
    paddingRight: 5,
    paddingVertical: 5,
  },
  templateMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 7,
  },
  templateCategory: {
    color: theme.lime,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: theme.dim,
    marginHorizontal: 6,
  },
  templateFormat: {
    color: theme.muted,
    fontSize: 8,
  },
  templateName: {
    color: theme.white,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  templateDescription: {
    color: theme.muted,
    fontSize: 9,
    lineHeight: 14,
    marginTop: 5,
  },
  useTemplate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  useTemplateText: {
    color: theme.lime,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  pressed: {
    opacity: 0.72,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 35,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.panel,
  },
  emptyTitle: {
    color: theme.white,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 10,
  },
  emptyDescription: {
    color: theme.muted,
    fontSize: 10,
    marginTop: 5,
  },
  });
}
