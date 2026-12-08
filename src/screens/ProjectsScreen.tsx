import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors } from '../theme/themes';
import { showProjectActions } from '../features/projects/utils/projectActions';
import type { Project } from '../types/project';

type Props = {
  visibleProjects: Project[];
  projectQuery: string;
  setProjectQuery: (value: string) => void;
  projectFilter: string;
  setProjectFilter: (value: string) => void;
  projectSort: 'Recent' | 'A-Z';
  toggleProjectSort: () => void;
  openCreate: () => void;
  showComingSoon: (feature: string) => void;
  deleteProject: (project: Project) => void;
  onOpenProject: (project: Project) => void;
  onProjectAction: (action: 'menu' | 'edit' | 'rename' | 'delete' | 'export-png' | 'export-pdf' | 'share', project: Project) => void;
};

const filters = ['All', 'Posts', 'Stories', 'Presentations'];

export default function ProjectsScreen({
  visibleProjects,
  projectQuery,
  setProjectQuery,
  projectFilter,
  setProjectFilter,
  projectSort,
  toggleProjectSort,
  openCreate,
  showComingSoon,
  deleteProject,
  onOpenProject,
  onProjectAction,
}: Props) {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.library}>
      <Text style={styles.eyebrow}>YOUR WORKSPACE</Text>
      <Text style={styles.libraryTitle}>Projects</Text>
      <Text style={styles.librarySubtitle}>
        Every idea starts somewhere.
      </Text>

      <Pressable
        style={styles.newProjectButton}
        onPress={openCreate}
      >
        <Ionicons name="add" size={19} color={theme.bg} />
        <Text style={styles.newProjectButtonText}>New project</Text>
      </Pressable>

      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={19} color={theme.muted} />
        <TextInput
          value={projectQuery}
          onChangeText={setProjectQuery}
          placeholder="Search your projects..."
          placeholderTextColor={theme.dim}
          style={styles.searchInput}
          selectionColor={theme.lime}
          returnKeyType="search"
        />
        {projectQuery.length > 0 && (
          <Pressable onPress={() => setProjectQuery('')}>
            <Ionicons name="close-circle" size={19} color={theme.muted} />
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterList}
      >
        {filters.map((filter) => {
          const selected = projectFilter === filter;

          return (
            <Pressable
              key={filter}
              onPress={() => setProjectFilter(filter)}
              style={[
                styles.filterChip,
                selected && styles.filterChipActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  selected && styles.filterTextActive,
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.libraryToolbar}>
        <Text style={styles.resultCount}>
          {visibleProjects.length}{' '}
          {visibleProjects.length === 1 ? 'PROJECT' : 'PROJECTS'}
        </Text>

        <Pressable style={styles.sortButton} onPress={toggleProjectSort}>
          <Ionicons name="swap-vertical-outline" size={15} color={theme.lime} />
          <Text style={styles.sortText}>
            {projectSort === 'Recent' ? 'Recent' : 'A–Z'}
          </Text>
        </Pressable>
      </View>

      {visibleProjects.length > 0 ? (
        <View style={styles.projectList}>
          {visibleProjects.map((project, index) => (
            <Pressable
              key={project.id}
              style={({ pressed }) => [
                styles.projectRow,
                pressed && styles.pressed,
              ]}
              onPress={() => onOpenProject(project)}
              onLongPress={() => deleteProject(project)}
            >
              <View
                style={[
                  styles.projectArtwork,
                  { backgroundColor: project.color },
                ]}
              >
                <Ionicons
                  name={project.icon}
                  size={27}
                  color="#F3F0E7"
                />
                <View style={styles.artworkRing} />
                <Text style={styles.artworkNumber}>
                  0{index + 1}
                </Text>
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
      ) : (
        <View style={styles.emptyProjects}>
          <View style={styles.emptyIcon}>
            <Ionicons name="search-outline" size={27} color={theme.lime} />
          </View>
          <Text style={styles.emptyTitle}>Nothing found</Text>
          <Text style={styles.emptyDescription}>
            Try another search or change your filters.
          </Text>
          <Pressable
            onPress={() => {
              setProjectQuery('');
              setProjectFilter('All');
            }}
          >
            <Text style={styles.resetText}>Clear filters</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.libraryNote}>
        <Ionicons
          name="information-circle-outline"
          size={16}
          color={theme.dim}
        />
        <Text style={styles.libraryNoteText}>
          Your projects are saved locally on this device. Long-press a project to delete it.
        </Text>
      </View>
    </View>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
  library: {
    flex: 1,
  },
  eyebrow: {
    color: theme.lime,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },
  libraryTitle: {
    color: theme.white,
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -1.5,
    marginTop: 7,
  },
  librarySubtitle: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 7,
    marginBottom: 25,
  },
  newProjectButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: theme.lime,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 13,
    marginTop: 19,
    marginBottom: 23,
  },
  newProjectButtonText: {
    color: theme.bg,
    fontSize: 12,
    fontWeight: '800',
  },
  searchBox: {
    height: 51,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 15,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 15,
  },
  searchInput: {
    flex: 1,
    color: theme.white,
    fontSize: 12,
    paddingVertical: 0,
  },
  filterList: {
    gap: 8,
    paddingVertical: 19,
  },
  filterChip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
  },
  filterChipActive: {
    backgroundColor: theme.panel2,
    borderColor: theme.lime,
  },
  filterText: {
    color: theme.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  filterTextActive: {
    color: theme.lime,
  },
  libraryToolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  resultCount: {
    color: theme.dim,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: theme.panel2,
  },
  sortText: {
    color: theme.white,
    fontSize: 10,
    fontWeight: '600',
  },
  projectList: {
    gap: 11,
  },
  projectMenuButton: { padding: 8, marginRight: -5 },
  projectRow: {
    minHeight: 86,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 11,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 17,
  },
  projectArtwork: {
    width: 61,
    height: 61,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  artworkRing: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  artworkNumber: {
    position: 'absolute',
    right: 5,
    bottom: 4,
    color: 'rgba(255,255,255,0.65)',
    fontSize: 7,
    fontWeight: '900',
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    color: theme.white,
    fontSize: 13,
    fontWeight: '800',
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
  emptyProjects: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 65,
    paddingHorizontal: 25,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 20,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },
  emptyTitle: {
    color: theme.white,
    fontSize: 17,
    fontWeight: '800',
  },
  emptyDescription: {
    color: theme.muted,
    fontSize: 11,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 9,
  },
  resetText: {
    color: theme.lime,
    fontSize: 11,
    fontWeight: '800',
    marginTop: 19,
  },
  libraryNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 24,
    paddingHorizontal: 5,
  },
  libraryNoteText: {
    flex: 1,
    color: theme.dim,
    fontSize: 9,
    lineHeight: 15,
  },
  pressed: {
    opacity: 0.7,
  },
  });
}
