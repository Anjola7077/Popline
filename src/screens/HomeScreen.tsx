
import React, { useMemo } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors } from '../theme/themes';
import { formats, type Project } from '../types/project';
import SectionHeading from '../components/SectionHeading';
import { showProjectActions } from '../features/projects/utils/projectActions';

type Props = {
  visibleProjects: Project[];
  openCreate: (format?: string) => void;
  createScale: Animated.Value;
  floating: Animated.Value;
  pressCreate: (pressed: boolean) => void;
  showComingSoon: (feature: string) => void;
  onOpenProject: (project: Project) => void;
  onProjectAction: (action: 'menu' | 'edit' | 'rename' | 'delete' | 'export-png' | 'export-pdf' | 'share', project: Project) => void;
  onViewAll: () => void;
};

export default function HomeScreen({
  visibleProjects,
  openCreate,
  createScale,
  floating,
  pressCreate,
  showComingSoon,
  onOpenProject,
  onProjectAction,
  onViewAll,
}: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const floatY = floating.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });

  return (
    <>

          <View style={styles.hero}>
            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>YOUR CREATIVE SPACE</Text>
              <Text style={styles.heroTitle}>
                Ideas deserve{'\n'}
                <Text style={styles.heroMuted}>to take shape.</Text>
              </Text>
            </View>

            <Animated.View
              style={[
                styles.orbit,
                { transform: [{ translateY: floatY }] },
              ]}
            >
              <View style={styles.orbitInner}>
                <Ionicons name="sparkles" size={27} color={theme.lime} />
              </View>
            </Animated.View>
          </View>

          <Text style={styles.heroDescription}>
            Imagine it. Design it. Make it yours.
          </Text>

          <Animated.View style={{ transform: [{ scale: createScale }] }}>
            <Pressable
              style={styles.createCard}
              onPress={() => openCreate()}
              onPressIn={() => pressCreate(true)}
              onPressOut={() => pressCreate(false)}
            >
              <View style={styles.createTop}>
                <View style={styles.createIcon}>
                  <Ionicons name="add" size={27} color={theme.lime} />
                </View>
                <View style={styles.createBadge}>
                  <View style={styles.statusDot} />
                  <Text style={styles.createBadgeText}>YOUR NEXT IDEA</Text>
                </View>
              </View>

              <View style={styles.createBottom}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.createTitle}>Create something new</Text>
                  <Text style={styles.createSubtitle}>
                    Start with a blank canvas
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={23} color={theme.bg} />
              </View>
            </Pressable>
          </Animated.View>

          <SectionHeading title="Start creating" />

          <View style={styles.formatGrid}>
            {formats.map((format) => (
              <Pressable
                key={format.name}
                style={({ pressed }) => [
                  styles.formatCard,
                  pressed && styles.pressed,
                ]}
                onPress={() => openCreate(format.name)}
              >
                <View style={styles.formatTop}>
                  <View style={styles.formatIcon}>
                    <Ionicons
                      name={format.icon}
                      size={21}
                      color={theme.lime}
                    />
                  </View>
                  <Ionicons
                    name="arrow-forward"
                    size={13}
                    color={theme.dim}
                  />
                </View>
                <Text style={styles.formatName}>{format.name}</Text>
                <Text style={styles.formatSize}>{format.size}</Text>
              </Pressable>
            ))}
          </View>

          <SectionHeading
            title="Recent projects"
            action="View all"
            onAction={() => onViewAll()}
          />

          <View style={styles.projectList}>
            {visibleProjects.map((project, index) => (
              <Pressable
                key={project.id}
                style={({ pressed }) => [
                  styles.projectRow,
                  pressed && styles.pressed,
                ]}
                onPress={() => onOpenProject(project)}
              >
                <View
                  style={[
                    styles.projectArtwork,
                    { backgroundColor: project.color },
                  ]}
                >
                  <Ionicons name={project.icon} size={26} color="#F3F0E7" />
                  <View style={styles.artworkRing} />
                  <Text style={styles.artworkNumber}>0{index + 1}</Text>
                </View>

                <View style={styles.projectInfo}>
                  <Text style={styles.projectName}>{project.name}</Text>
                  <Text style={styles.projectType}>{project.type}</Text>
                  <Text style={styles.projectDate}>{project.date}</Text>
                </View>

                <Pressable
                  hitSlop={10}
                  onPress={() => showProjectActions(project, onProjectAction)}
                  style={styles.projectMenuButton}
                >
                  <Ionicons name="ellipsis-horizontal" size={21} color={theme.muted} />
                </Pressable>
              </Pressable>
            ))}
          </View>

          <View style={styles.footer}>
            <Ionicons name="infinite-outline" size={18} color={theme.dim} />
            <Text style={styles.footerText}>
              YOUR IDEAS. YOUR SPACE. YOUR RULES.
            </Text>
          </View>
            
    </>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({

  eyebrow: {
    color: theme.lime,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
    marginBottom: 14,
  },
  projectList: {
    gap: 11,
  },
  projectMenuButton: { padding: 8, marginRight: -5 },
  projectRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 16,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
  },
  projectArtwork: {
    width: 62,
    height: 65,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  artworkRing: {
    position: 'absolute',
    width: 45,
    height: 45,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#FFFFFF30',
    top: -18,
    right: -10,
  },
  artworkNumber: {
    position: 'absolute',
    bottom: 5,
    right: 7,
    color: '#FFFFFF99',
    fontSize: 8,
    fontWeight: '800',
  },
  projectInfo: {
    flex: 1,
    marginLeft: 13,
  },
  projectName: {
    color: theme.white,
    fontSize: 12,
    fontWeight: '700',
  },
  projectType: {
    color: theme.muted,
    fontSize: 10,
    marginTop: 5,
  },
  projectDate: {
    color: theme.dim,
    fontSize: 9,
    marginTop: 5,
  },
  pressed: {
    opacity: 0.7,
  },

hero: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
heroCopy: {
    flex: 1,
  },
heroTitle: {
    color: theme.white,
    fontSize: 35,
    lineHeight: 41,
    fontWeight: '800',
    letterSpacing: -1.7,
  },
heroMuted: {
    color: theme.muted,
  },
orbit: {
    width: 73,
    height: 73,
    borderRadius: 37,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
orbitInner: {
    width: 53,
    height: 53,
    borderRadius: 27,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
  },
heroDescription: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 13,
    marginBottom: 26,
  },
createCard: {
    minHeight: 160,
    backgroundColor: theme.lime,
    borderRadius: 20,
    padding: 19,
    marginBottom: 34,
    justifyContent: 'space-between',
  },
createTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
createIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
  },
createBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: theme.panel2,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },
statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.lime,
  },
createBadgeText: {
    color: theme.white,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
createBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
createTitle: {
    color: theme.accentText,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
createSubtitle: {
    color: theme.accentText,
    fontSize: 11,
    marginTop: 6,
  },
formatGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 33,
  },
formatCard: {
    width: '48.3%',
    height: 113,
    padding: 13,
    borderRadius: 16,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    justifyContent: 'space-between',
    marginBottom: 10,
  },
formatTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
formatIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
  },
formatName: {
    color: theme.white,
    fontSize: 12,
    fontWeight: '700',
  },
formatSize: {
    color: theme.muted,
    fontSize: 9,
  },
footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginTop: 32,
  },
footerText: {
    color: theme.dim,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.3,
  },
  });
}
