import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { formats, projectStyles, createDefaultDesign, type Project, type ProjectDesign, type IconName } from './src/types/project';
import { loadProjects, saveProjects } from './src/storage/projects';
import IconButton from './src/components/IconButton';
import SectionHeading from './src/components/SectionHeading';
import HomeScreen from './src/screens/HomeScreen';
import ProjectsScreen from './src/screens/ProjectsScreen';
import ExploreScreen from './src/screens/ExploreScreen';
import type { PoplineTemplate } from './src/features/explore/data/templates';
import SettingsScreen from './src/screens/SettingsScreen';
import EditorScreen from './src/screens/EditorScreen';
import usePoplineFonts from './src/features/editor/fonts/usePoplineFonts';
import { ThemeProvider, useTheme } from './src/theme/ThemeProvider';
import type { ThemeColors } from './src/theme/themes';

function AppContent() {
  const { theme } = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [fontsLoaded, fontError] = usePoplineFonts();
  const [activeTab, setActiveTab] = useState('Home');
  const [projectQuery, setProjectQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('All');
  const [projectSort, setProjectSort] = useState<'Recent' | 'A-Z'>('Recent');
  const [savedProjects, setSavedProjects] = useState<Project[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [createVisible, setCreateVisible] = useState(false);
  const [pendingTemplate, setPendingTemplate] = useState<PoplineTemplate | null>(null);
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedFormat, setSelectedFormat] = useState(formats[0].name);
  const [customWidth, setCustomWidth] = useState('1080');
  const [customHeight, setCustomHeight] = useState('1080');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [renameProject, setRenameProject] = useState<Project | null>(null);
  const [renameProjectName, setRenameProjectName] = useState('');
  const [actionMenuProject, setActionMenuProject] = useState<Project | null>(null);
  const [pendingEditorAction, setPendingEditorAction] = useState<'export-png' | 'export-pdf' | 'share' | null>(null);

  const entrance = useRef(new Animated.Value(0)).current;
  const floating = useRef(new Animated.Value(0)).current;
  const createScale = useRef(new Animated.Value(1)).current;

  const navAnimations = useRef([
    new Animated.Value(1),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    let mounted = true;
    loadProjects()
      .then((value) => {
        if (!mounted) return;
        if (value) {
          const parsed = JSON.parse(value);
          if (Array.isArray(parsed)) setSavedProjects(parsed);
        }
      })
      .catch(() => Alert.alert('Storage error', 'Your saved projects could not be loaded.'))
      .finally(() => {
        if (mounted) setStorageReady(true);
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    saveProjects(savedProjects).catch(() =>
      Alert.alert('Storage error', 'Your project changes could not be saved.')
    );
  }, [savedProjects, storageReady]);

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 700,
      useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floating, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),
        Animated.timing(floating, {
          toValue: 0,
          duration: 2200,
          useNativeDriver: true,
        }),
      ]),
    );

    loop.start();

    return () => loop.stop();
  }, [entrance, floating]);

  useEffect(() => {
    const tabs = ['Home', 'Projects', 'Explore', 'Settings'];

    navAnimations.forEach((animation, index) => {
      Animated.spring(animation, {
        toValue: activeTab === tabs[index] ? 1 : 0,
        friction: 7,
        tension: 90,
        useNativeDriver: false,
      }).start();
    });
  }, [activeTab]);

  const closeCreate = () => {
    setCreateVisible(false);
    setPendingTemplate(null);
  };

  const openCreate = (format?: string) => {
    setPendingTemplate(null);
    if (format) setSelectedFormat(format);
    setNewProjectName('');
    setCustomWidth('1080');
    setCustomHeight('1080');
    setCreateVisible(true);
  };

  const openTemplate = (template: PoplineTemplate) => {
    setPendingTemplate(template);
    setSelectedFormat(template.format);
    setNewProjectName(template.name);
    setCustomWidth('1080');
    setCustomHeight('1080');
    setCreateVisible(true);
  };

  const createProject = () => {
    const name = newProjectName.trim();
    if (!name) {
      Alert.alert('Give it a name', 'Enter a name for your new project.');
      return;
    }
    const customCanvas = selectedFormat === 'Custom canvas' && !pendingTemplate;
    const width = Number(customWidth);
    const height = Number(customHeight);
    if (customCanvas && (
      !Number.isInteger(width) || !Number.isInteger(height) ||
      width < 1 || width > 10000 || height < 1 || height > 10000
    )) {
      Alert.alert('Invalid canvas size', 'Enter a width and height between 1 and 10,000 pixels.');
      return;
    }
    const styleIndex = Math.max(0, formats.findIndex((item) => item.name === selectedFormat));
    const style = projectStyles[styleIndex] || projectStyles[0];
    const now = Date.now();
    const project: Project = {
      id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      type: selectedFormat,
      date: 'Just created',
      createdAt: now,
      icon: style.icon,
      color: style.color,
      design: pendingTemplate
        ? pendingTemplate.createDesign()
        : customCanvas
          ? { ...createDefaultDesign(selectedFormat), width, height }
          : createDefaultDesign(selectedFormat),
    };
    setSavedProjects((current) => [project, ...current]);
    setCreateVisible(false);
    setPendingTemplate(null);
    setProjectQuery('');
    setProjectFilter('All');

    if (pendingTemplate) {
      setSelectedProjectId(project.id);
      setActiveTab('Editor');
    } else {
      setActiveTab('Projects');
    }
  };

  const openProject = (project: Project) => {
    setSelectedProjectId(project.id);
    setActiveTab('Editor');
  };

  const updateProjectDesign = (design: ProjectDesign) => {
    if (!selectedProjectId) return;

    setSavedProjects((current) =>
      current.map((project) =>
        project.id === selectedProjectId
          ? { ...project, design }
          : project
      )
    );
  };

  const deleteProject = (project: Project) => {
    Alert.alert(
      'Delete project?',
      `“${project.name}” will be removed from this device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () =>
          setSavedProjects((current) => current.filter((item) => item.id !== project.id))
        },
      ],
    );
  };

  const openRenameProject = (project: Project) => {
    setRenameProject(project);
    setRenameProjectName(project.name);
  };

  const saveRenameProject = () => {
    const nextName = renameProjectName.trim();

    if (!renameProject) return;
    if (!nextName) {
      Alert.alert('Project name required', 'Enter a name before saving.');
      return;
    }

    setSavedProjects((current) =>
      current.map((item) =>
        item.id === renameProject.id ? { ...item, name: nextName } : item
      )
    );
    setRenameProject(null);
    setRenameProjectName('');
  };

  const handleProjectAction = (
    action: 'menu' | 'edit' | 'rename' | 'delete' | 'export-png' | 'export-pdf' | 'share',
    project: Project,
  ) => {
    if (action === 'menu') {
      setActionMenuProject(project);
    } else if (action === 'edit') {
      setActionMenuProject(null);
      openProject(project);
    } else if (action === 'rename') {
      setActionMenuProject(null);
      openRenameProject(project);
    } else if (action === 'delete') {
      setActionMenuProject(null);
      deleteProject(project);
    } else {
      setActionMenuProject(null);
      setSelectedProjectId(project.id);
      setPendingEditorAction(action);
      setActiveTab('Editor');
    }
  };

  const showComingSoon = (feature: string) => {
    Alert.alert(
      feature,
      'This feature is part of the upcoming Popline editor.',
      [{ text: 'Understood' }],
    );
  };

  const pressCreate = (pressed: boolean) => {
    Animated.spring(createScale, {
      toValue: pressed ? 0.97 : 1,
      useNativeDriver: true,
      speed: 22,
      bounciness: 5,
    }).start();
  };

  const visibleProjects = savedProjects
    .filter((project) => {
      const query = projectQuery.trim().toLowerCase();
      const matchesQuery =
        project.name.toLowerCase().includes(query) ||
        project.type.toLowerCase().includes(query);

      const matchesFilter =
        projectFilter === 'All' ||
        (projectFilter === 'Posts' && project.type.toLowerCase().includes('post')) ||
        (projectFilter === 'Stories' && project.type.toLowerCase().includes('story')) ||
        (projectFilter === 'Presentations' && project.type.toLowerCase().includes('presentation'));

      return matchesQuery && matchesFilter;
    })
    .sort((a, b) =>
      projectSort === 'A-Z'
        ? a.name.localeCompare(b.name)
        : 0
    );

  const selectedProject = savedProjects.find((project) => project.id === selectedProjectId);

  const translateY = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.screen}>
        <StatusBar barStyle={theme.bg === "#F5F5F5" ? "dark-content" : "light-content"} />
        <Text style={{ color: theme.lime, textAlign: 'center' }}>
          Loading Popline fonts...
        </Text>
      </View>
    );
  }

return (
    <View style={styles.screen}>
      <StatusBar barStyle={theme.bg === "#F5F5F5" ? "dark-content" : "light-content"} />

      {activeTab !== 'Editor' && <View style={styles.header}>
        <View style={styles.brandContainer}>
          <View style={styles.brandIcon}>
            <Ionicons name="aperture" size={22} color={theme.bg} />
          </View>
          <View>
            <Text style={styles.brand}>
              popline<Text style={styles.brandAccent}>.</Text>
            </Text>
            <Text style={styles.brandCaption}>CREATIVE STUDIO</Text>
          </View>
        </View>

        <IconButton
          icon="settings-outline"
          onPress={() => setActiveTab('Settings')}
        />
      </View>}

      {activeTab === 'Editor' && selectedProject ? (
        <EditorScreen
          project={selectedProject}
          onBack={() => setActiveTab('Projects')}
          onChange={updateProjectDesign}
          initialAction={pendingEditorAction}
          onActionHandled={() => setPendingEditorAction(null)}
        />
      ) : (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Animated.View
          style={{
            opacity: entrance,
            transform: [{ translateY }],
          }}
        >
          {activeTab === 'Home' ? (
            <HomeScreen
              visibleProjects={visibleProjects}
              openCreate={openCreate}
              createScale={createScale}
              floating={floating}
              pressCreate={pressCreate}
              showComingSoon={showComingSoon}
              onOpenProject={openProject}
              onProjectAction={handleProjectAction}
              onViewAll={() => setActiveTab('Projects')}
            />          ) : activeTab === 'Projects' ? (
            <ProjectsScreen
              visibleProjects={visibleProjects}
              projectQuery={projectQuery}
              setProjectQuery={setProjectQuery}
              projectFilter={projectFilter}
              setProjectFilter={setProjectFilter}
              projectSort={projectSort}
              toggleProjectSort={() =>
                setProjectSort((current) =>
                  current === 'Recent' ? 'A-Z' : 'Recent'
                )
              }
              openCreate={() => openCreate()}
              showComingSoon={showComingSoon}
              deleteProject={deleteProject}
              onOpenProject={openProject}
              onProjectAction={handleProjectAction}
            />
          ) : activeTab === 'Explore' ? (
            <ExploreScreen
              onSelectTemplate={openTemplate}
              onCreateBlank={() => openCreate()}
            />
          ) : (
            <SettingsScreen
              projectCount={savedProjects.length}
              onOpenProjects={() => setActiveTab('Projects')}
            />
          )}
        </Animated.View>
      </ScrollView>
      )}

      <Modal
        visible={createVisible && activeTab !== 'Editor'}
        transparent
        animationType="fade"
        onRequestClose={closeCreate}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.createModal}>
            <View style={styles.modalTopRow}>
              <View>
                <Text style={styles.modalEyebrow}>START WITH AN IDEA</Text>
                <Text style={styles.modalTitle}>New project</Text>
              </View>
              <Pressable style={styles.modalClose} onPress={closeCreate}>
                <Ionicons name="close" size={21} color={theme.white} />
              </Pressable>
            </View>

            <Text style={styles.modalLabel}>PROJECT NAME</Text>
            <TextInput
              value={newProjectName}
              onChangeText={setNewProjectName}
              placeholder="Give your idea a name"
              placeholderTextColor={theme.dim}
              style={styles.modalInput}
              selectionColor={theme.lime}
              autoFocus
              maxLength={50}
              returnKeyType="done"
              onSubmitEditing={createProject}
            />

            <Text style={styles.modalLabel}>CHOOSE A FORMAT</Text>
            <View style={styles.modalFormats}>
              {formats.map((format) => {
                const selected = selectedFormat === format.name;
                return (
                  <Pressable
                    key={format.name}
                    onPress={() => setSelectedFormat(format.name)}
                    style={[styles.modalFormat, selected && styles.modalFormatActive]}
                  >
                    <Ionicons name={format.icon} size={19} color={selected ? theme.lime : theme.muted} />
                    <Text style={[styles.modalFormatText, selected && styles.modalFormatTextActive]}>
                      {format.name}
                    </Text>
                    {selected && <Ionicons name="checkmark-circle" size={16} color={theme.lime} />}
                  </Pressable>
                );
              })}
            </View>

            {selectedFormat === 'Custom canvas' && !pendingTemplate && (
              <>
                <Text style={styles.modalLabel}>CANVAS DIMENSIONS (PX)</Text>
                <View style={styles.customDimensionsRow}>
                  <View style={styles.customDimensionField}>
                    <Text style={styles.customDimensionLabel}>WIDTH</Text>
                    <TextInput
                      value={customWidth}
                      onChangeText={(value) => setCustomWidth(value.replace(/[^0-9]/g, '').slice(0, 5))}
                      keyboardType="number-pad"
                      placeholder="1080"
                      placeholderTextColor={theme.dim}
                      style={styles.customDimensionInput}
                      selectionColor={theme.lime}
                      maxLength={5}
                    />
                  </View>
                  <View style={styles.customDimensionField}>
                    <Text style={styles.customDimensionLabel}>HEIGHT</Text>
                    <TextInput
                      value={customHeight}
                      onChangeText={(value) => setCustomHeight(value.replace(/[^0-9]/g, '').slice(0, 5))}
                      keyboardType="number-pad"
                      placeholder="1080"
                      placeholderTextColor={theme.dim}
                      style={styles.customDimensionInput}
                      selectionColor={theme.lime}
                      maxLength={5}
                    />
                  </View>
                </View>
                <Text style={styles.customDimensionHint}>Choose any size from 1 to 10,000 pixels.</Text>
              </>
            )}

            <Pressable style={styles.createSubmit} onPress={createProject}>
              <Text style={styles.createSubmitText}>Create project</Text>
              <Ionicons name="arrow-forward" size={18} color={theme.bg} />
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={actionMenuProject !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActionMenuProject(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.createModal}>
            <View style={styles.modalTopRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalEyebrow}>PROJECT ACTIONS</Text>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {actionMenuProject?.name ?? 'Project'}
                </Text>
              </View>
              <Pressable
                style={styles.modalClose}
                onPress={() => setActionMenuProject(null)}
              >
                <Ionicons name="close" size={21} color={theme.white} />
              </Pressable>
            </View>

            {([
              { action: 'edit', label: 'Open editor', icon: 'create-outline' },
              { action: 'rename', label: 'Rename project', icon: 'pencil-outline' },
              { action: 'export-png', label: 'Export PNG', icon: 'image-outline' },
              { action: 'export-pdf', label: 'Export PDF', icon: 'document-outline' },
              { action: 'share', label: 'Share design', icon: 'share-social-outline' },
              { action: 'delete', label: 'Delete project', icon: 'trash-outline', danger: true },
            ] as const).map((item) => (
              <Pressable
                key={item.action}
                onPress={() => {
                  if (actionMenuProject) {
                    handleProjectAction(item.action, actionMenuProject);
                  }
                }}
                style={{
                  minHeight: 49,
                  paddingHorizontal: 13,
                  marginBottom: 7,
                  borderRadius: 13,
                  borderWidth: 1,
                  borderColor: ('danger' in item && item.danger) ? '#633B3B' : theme.border,
                  backgroundColor: ('danger' in item && item.danger) ? '#281B1D' : theme.panel,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <Ionicons
                  name={item.icon}
                  size={19}
                  color={('danger' in item && item.danger) ? '#FF7777' : theme.lime}
                />
                <Text style={{
                  color: ('danger' in item && item.danger) ? '#FF8585' : theme.white,
                  fontSize: 13,
                  fontWeight: '700',
                }}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      <Modal
        visible={renameProject !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setRenameProject(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.createModal}>
            <View style={styles.modalTopRow}>
              <View>
                <Text style={styles.modalEyebrow}>PROJECT DETAILS</Text>
                <Text style={styles.modalTitle}>Rename project</Text>
              </View>
              <Pressable
                style={styles.modalClose}
                onPress={() => setRenameProject(null)}
              >
                <Ionicons name="close" size={21} color={theme.white} />
              </Pressable>
            </View>

            <Text style={styles.modalLabel}>NEW PROJECT NAME</Text>
            <TextInput
              value={renameProjectName}
              onChangeText={setRenameProjectName}
              placeholder="Enter project name"
              placeholderTextColor={theme.dim}
              style={styles.modalInput}
              selectionColor={theme.lime}
              autoFocus
              maxLength={50}
              returnKeyType="done"
              onSubmitEditing={saveRenameProject}
            />

            <Pressable style={styles.createSubmit} onPress={saveRenameProject}>
              <Text style={styles.createSubmitText}>Save name</Text>
              <Ionicons name="checkmark" size={18} color={theme.bg} />
            </Pressable>
          </View>
        </View>
      </Modal>

      {activeTab !== 'Editor' && <View style={styles.bottomBar}>
        {[
          { name: 'Home', active: 'home', inactive: 'home-outline' },
          { name: 'Projects', active: 'folder', inactive: 'folder-outline' },
          { name: 'Explore', active: 'compass', inactive: 'compass-outline' },
          { name: 'Settings', active: 'settings', inactive: 'settings-outline' },
        ].map((tab, index) => {
          const selected = activeTab === tab.name;
          const animation = navAnimations[index];

          return (
            <Pressable
              key={tab.name}
              style={styles.tab}
              onPress={() => setActiveTab(tab.name)}
            >
              <Animated.View
                style={[
                  styles.tabIconWrap,
                  {
                    backgroundColor: animation.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['transparent', theme.panel2],
                    }),
                    transform: [{
                      scale: animation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.88, 1.08],
                      }),
                    }],
                  },
                ]}
              >
                <Ionicons
                  name={(selected ? tab.active : tab.inactive) as IconName}
                  size={21}
                  color={selected ? theme.lime : theme.muted}
                />
              </Animated.View>

              <Animated.Text
                style={[
                  styles.tabLabel,
                  {
                    color: animation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [theme.muted, theme.lime],
                    }),
                    opacity: animation,
                    height: animation.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0, 12],
                    }),
                    transform: [{
                      translateY: animation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [5, 0],
                      }),
                    }],
                  },
                ]}
              >
                {tab.name}
              </Animated.Text>
            </Pressable>
          );
        })}
      </View>}
    </View>
  );
}

function createStyles(theme: ThemeColors) {
  return StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.bg,
    paddingTop:
      Platform.OS === 'android' && Number(Platform.Version) >= 35
        ? StatusBar.currentHeight ?? 0
        : 0,
  },
  header: {
    height: 76,
    paddingHorizontal: 22,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandIcon: {
    width: 37,
    height: 37,
    borderRadius: 13,
    backgroundColor: theme.lime,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    color: theme.white,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  brandAccent: {
    color: theme.lime,
  },
  brandCaption: {
    color: theme.dim,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.7,
    marginTop: -2,
  },
  content: {
    paddingHorizontal: 21,
    paddingTop: 32,
    paddingBottom: 125,
  },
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
  library: {
    flex: 1,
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
  placeholderScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 100,
  },
  comingSoonLabel: {
    color: theme.lime,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 22,
  },
  bottomBar: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 20,
    height: 74,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 7,
    paddingVertical: 7,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 9 },
    shadowOpacity: 0.38,
    shadowRadius: 18,
    elevation: 16,
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabIconWrap: {
    width: 47,
    height: 39,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: '700',
    overflow: 'hidden',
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    padding: 20,
  },
  createModal: {
    backgroundColor: theme.panel,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: theme.border,
    padding: 21,
  },
  modalTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  modalEyebrow: {
    color: theme.lime,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.7,
    marginBottom: 7,
  },
  modalTitle: {
    color: theme.white,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  modalClose: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: theme.panel2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalLabel: {
    color: theme.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.3,
    marginBottom: 10,
    marginTop: 8,
  },
  modalInput: {
    backgroundColor: theme.panel2,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 13,
    color: theme.white,
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 18,
  },
  modalFormats: {
    gap: 8,
  },
  customDimensionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  customDimensionField: {
    flex: 1,
  },
  customDimensionLabel: {
    color: theme.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 7,
  },
  customDimensionInput: {
    backgroundColor: theme.panel2,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 12,
    color: theme.white,
    fontSize: 15,
    fontWeight: '700',
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  customDimensionHint: {
    color: theme.dim,
    fontSize: 10,
    marginTop: 8,
  },
  modalFormat: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.panel,
  },
  modalFormatActive: {
    borderColor: theme.lime,
    backgroundColor: theme.panel2,
  },
  modalFormatText: {
    flex: 1,
    color: theme.muted,
    fontSize: 11,
    fontWeight: '600',
  },
  modalFormatTextActive: {
    color: theme.white,
  },
  createSubmit: {
    minHeight: 49,
    borderRadius: 14,
    backgroundColor: theme.lime,
    marginTop: 22,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  renameModalHint: {
    color: theme.muted,
    fontSize: 11,
  },
  createSubmitText: {
    color: theme.bg,
    fontSize: 13,
    fontWeight: '900',
  },
  pressed: {
    opacity: 0.7,
  },
  });
}




export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
