import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { themeNames, type ThemeColors } from '../theme/themes';

type Props = {
  projectCount: number;
  onOpenProjects: () => void;
};

function Section({ children, style }: { children: string; style: any }) {
  return <Text style={style}>{children}</Text>;
}

export default function SettingsScreen({ projectCount, onOpenProjects }: Props) {
  const { theme, themeName, setThemeName } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>MAKE IT YOURS</Text>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Your creative space, all in one place.</Text>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="options-outline" size={25} color={theme.lime} />
        </View>
      </View>

      <View style={styles.workspace}>
        <View style={styles.workspaceTop}>
          <View style={styles.iconBox}>
            <Ionicons name="layers-outline" size={20} color={theme.lime} />
          </View>
          <View style={styles.localBadge}>
            <View style={styles.dot} />
            <Text style={styles.badgeText}>ON THIS DEVICE</Text>
          </View>
        </View>

        <Text style={styles.workspaceTitle}>Your workspace</Text>
        <Text style={styles.description}>
          Your projects are saved locally on this device. No account or cloud connection required.
        </Text>

        <View style={styles.divider} />

        <View style={styles.stats}>
          <View>
            <Text style={styles.statValue}>{projectCount}</Text>
            <Text style={styles.statLabel}>
              SAVED PROJECT{projectCount === 1 ? '' : 'S'}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View>
            <Text style={styles.statValue}>Local</Text>
            <Text style={styles.statLabel}>STORAGE MODE</Text>
          </View>
        </View>
      </View>

      <Section style={styles.section}>WORKSPACE</Section>
      <Pressable
        onPress={onOpenProjects}
        style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
        accessibilityRole="button"
      >
        <View style={styles.rowIcon}>
          <Ionicons name="folder-open-outline" size={20} color={theme.lime} />
        </View>
        <View style={styles.rowCopy}>
          <Text style={styles.rowTitle}>Your projects</Text>
          <Text style={styles.rowDescription}>Browse, edit and organise your designs</Text>
        </View>
        <View style={styles.count}>
          <Text style={styles.countText}>{projectCount}</Text>
        </View>
        <Ionicons name="chevron-forward" size={17} color={theme.dim} />
      </Pressable>

      <Section style={styles.section}>APPEARANCE</Section>
      <View style={styles.themeList}>
        {themeNames.map((name) => {
          const palette = {
            'Spatial Dark': '#C8F36B',
            'Dark+': '#4FC1FF',
            Nocturne: '#BD93F9',
            Nord: '#88C0D0',
            Monokai: '#A6E22E',
            'Light+': '#007ACC',
          }[name];
          const active = themeName === name;

          return (
            <Pressable
              key={name}
              onPress={() => setThemeName(name)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={({ pressed }) => [
                styles.themeOption,
                active && styles.themeOptionActive,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.themePreview, { backgroundColor: themeName === name ? theme.panel2 : '#202126' }]}>
                <View style={[styles.previewBar, { backgroundColor: palette }]} />
                <View style={styles.previewLine} />
                <View style={[styles.previewLineShort, { backgroundColor: palette }]} />
              </View>
              <View style={styles.themeCopy}>
                <Text style={styles.rowTitle}>{name}</Text>
                <Text style={styles.rowDescription}>
                  {name === 'Spatial Dark' ? 'Popline signature' :
                   name === 'Dark+' ? 'VS Code inspired' :
                   name === 'Nocturne' ? 'Midnight violet' :
                   name === 'Nord' ? 'Arctic cool tones' :
                   name === 'Monokai' ? 'Classic editor palette' :
                   'Bright and minimal'}
                </Text>
              </View>
              {active ? (
                <Ionicons name="checkmark-circle" size={21} color={theme.lime} />
              ) : (
                <View style={[styles.themeRadio, { borderColor: theme.dim }]} />
              )}
            </Pressable>
          );
        })}
      </View>

      <Section style={styles.section}>ABOUT</Section>
      <View style={styles.about}>
        <View style={styles.aboutTop}>
          <Text style={styles.brand}>popline<Text style={{ color: theme.lime }}>.</Text></Text>
          <Text style={styles.version}>VERSION 1.0.0</Text>
        </View>
        <Text style={styles.aboutDescription}>
          A creative studio for ideas in motion. Make something that feels like you.
        </Text>
        <View style={styles.aboutFooter}>
          <Text style={styles.slogan}>YOUR IDEAS. YOUR SPACE. YOUR RULES.</Text>
          <Ionicons name="sparkles-outline" size={16} color={theme.lime} />
        </View>
      </View>

      <Text style={styles.footer}>Made for creating. Built to stay yours.</Text>
    </View>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 36,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 23,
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
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1.3,
  },
  subtitle: { color: theme.muted, fontSize: 11, marginTop: 5 },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#22291B',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  workspace: {
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 20,
    padding: 17,
    marginBottom: 25,
  },
  workspaceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 17,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#22291B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  localBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1B2117',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 20,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.lime,
  },
  badgeText: {
    color: theme.lime,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  workspaceTitle: { color: theme.white, fontSize: 17, fontWeight: '800' },
  description: {
    color: theme.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 6,
  },
  divider: {
    height: 1,
    backgroundColor: theme.border,
    marginVertical: 16,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
  },
  statValue: {
    color: theme.white,
    fontSize: 20,
    fontWeight: '900',
  },
  statLabel: {
    color: theme.dim,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 4,
  },
  statDivider: { width: 1, height: 30, backgroundColor: theme.border },
  section: {
    color: theme.dim,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.8,
    marginBottom: 10,
    marginTop: 3,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 16,
    padding: 12,
    marginBottom: 23,
  },
  pressed: { opacity: 0.72, transform: [{ scale: 0.99 }] },
  rowIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: '#20251B',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  rowCopy: { flex: 1 },
  rowTitle: { color: theme.white, fontSize: 12, fontWeight: '800' },
  rowDescription: { color: theme.muted, fontSize: 9, marginTop: 4 },
  count: {
    minWidth: 27,
    height: 25,
    borderRadius: 9,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
    marginRight: 8,
  },
  countText: { color: theme.white, fontSize: 10, fontWeight: '800' },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#1B2117',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  themeList: {
    gap: 9,
    marginBottom: 24,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 15,
    padding: 10,
    minHeight: 69,
  },
  themeOptionActive: {
    borderColor: theme.lime,
    backgroundColor: theme.panel2,
  },
  themePreview: {
    width: 49,
    height: 43,
    borderRadius: 10,
    padding: 7,
    justifyContent: 'center',
    gap: 4,
    marginRight: 11,
  },
  previewBar: {
    width: 20,
    height: 5,
    borderRadius: 3,
  },
  previewLine: {
    width: '100%',
    height: 3,
    borderRadius: 2,
    backgroundColor: '#858B95',
    opacity: 0.65,
  },
  previewLineShort: {
    width: '65%',
    height: 3,
    borderRadius: 2,
  },
  themeCopy: {
    flex: 1,
  },
  themeRadio: {
    width: 17,
    height: 17,
    borderRadius: 9,
    borderWidth: 1.5,
    marginHorizontal: 2,
  },
  about: {
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 18,
    padding: 16,
  },
  aboutTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  brand: {
    color: theme.white,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -1,
  },
  version: {
    color: theme.dim,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1,
  },
  aboutDescription: {
    color: theme.muted,
    fontSize: 10,
    lineHeight: 16,
    marginTop: 9,
  },
  aboutFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: theme.border,
    marginTop: 14,
    paddingTop: 12,
  },
  slogan: {
    color: theme.dim,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  footer: {
    color: theme.dim,
    fontSize: 9,
    textAlign: 'center',
    marginTop: 22,
  },
  });
}
