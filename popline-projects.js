const fs = require('fs');
const file = 'App.tsx';
let s = fs.readFileSync(file, 'utf8');

function replaceOnce(oldText, newText, label) {
  const count = s.split(oldText).length - 1;
  if (count !== 1) {
    console.error(`STOP: ${label}: expected 1 match, found ${count}`);
    process.exit(1);
  }
  s = s.replace(oldText, newText);
}

replaceOnce(
  "import React, { useEffect, useRef, useState } from 'react';",
  "import React, { useEffect, useRef, useState } from 'react';\nimport AsyncStorage from '@react-native-async-storage/async-storage';",
  'AsyncStorage import'
);

replaceOnce(
  "  Alert,\n  Animated,",
  "  Alert,\n  Animated,\n  Modal,",
  'Modal import'
);

replaceOnce(
  "const projects = [\n  { name: 'Untitled design', type: 'Instagram post', date: 'Recently edited', icon: 'image-outline' as const, color: '#344339' },\n  { name: 'Creative direction', type: 'Story design', date: 'Recently edited', icon: 'shapes-outline' as const, color: '#493633' },\n];",
  "type Project = {\n  id: string;\n  name: string;\n  type: string;\n  date: string;\n  createdAt: number;\n  icon: IconName;\n  color: string;\n};\n\nconst PROJECTS_KEY = '@popline/projects';\n\nconst projectStyles = [\n  { icon: 'image-outline' as IconName, color: '#344339' },\n  { icon: 'shapes-outline' as IconName, color: '#493633' },\n  { icon: 'easel-outline' as IconName, color: '#343D50' },\n  { icon: 'resize-outline' as IconName, color: '#494333' },\n];",
  'sample projects replacement'
);

replaceOnce(
  "  const [projectSort, setProjectSort] = useState<'Recent' | 'A-Z'>('Recent');",
  "  const [projectSort, setProjectSort] = useState<'Recent' | 'A-Z'>('Recent');\n  const [savedProjects, setSavedProjects] = useState<Project[]>([]);\n  const [storageReady, setStorageReady] = useState(false);\n  const [createVisible, setCreateVisible] = useState(false);\n  const [newProjectName, setNewProjectName] = useState('');\n  const [selectedFormat, setSelectedFormat] = useState(formats[0].name);",
  'project state'
);

replaceOnce(
  "  useEffect(() => {\n    Animated.timing(entrance, {",
  "  useEffect(() => {\n    let mounted = true;\n    AsyncStorage.getItem(PROJECTS_KEY)\n      .then((value) => {\n        if (!mounted) return;\n        if (value) {\n          const parsed = JSON.parse(value);\n          if (Array.isArray(parsed)) setSavedProjects(parsed);\n        }\n      })\n      .catch(() => Alert.alert('Storage error', 'Your saved projects could not be loaded.'))\n      .finally(() => {\n        if (mounted) setStorageReady(true);\n      });\n    return () => { mounted = false; };\n  }, []);\n\n  useEffect(() => {\n    if (!storageReady) return;\n    AsyncStorage.setItem(PROJECTS_KEY, JSON.stringify(savedProjects)).catch(() =>\n      Alert.alert('Storage error', 'Your project changes could not be saved.')\n    );\n  }, [savedProjects, storageReady]);\n\n  useEffect(() => {\n    Animated.timing(entrance, {",
  'storage effects'
);

replaceOnce(
  "  const showComingSoon = (feature: string) => {",
  "  const openCreate = (format?: string) => {\n    if (format) setSelectedFormat(format);\n    setNewProjectName('');\n    setCreateVisible(true);\n  };\n\n  const createProject = () => {\n    const name = newProjectName.trim();\n    if (!name) {\n      Alert.alert('Give it a name', 'Enter a name for your new project.');\n      return;\n    }\n    const styleIndex = Math.max(0, formats.findIndex((item) => item.name === selectedFormat));\n    const style = projectStyles[styleIndex] || projectStyles[0];\n    const now = Date.now();\n    const project: Project = {\n      id: `${now}-${Math.random().toString(36).slice(2, 8)}`,\n      name,\n      type: selectedFormat,\n      date: 'Just created',\n      createdAt: now,\n      icon: style.icon,\n      color: style.color,\n    };\n    setSavedProjects((current) => [project, ...current]);\n    setCreateVisible(false);\n    setProjectQuery('');\n    setProjectFilter('All');\n    setActiveTab('Projects');\n  };\n\n  const deleteProject = (project: Project) => {\n    Alert.alert(\n      'Delete project?',\n      `“${project.name}” will be removed from this device.`,\n      [\n        { text: 'Cancel', style: 'cancel' },\n        { text: 'Delete', style: 'destructive', onPress: () =>\n          setSavedProjects((current) => current.filter((item) => item.id !== project.id))\n        },\n      ],\n    );\n  };\n\n  const showComingSoon = (feature: string) => {",
  'project actions'
);

replaceOnce(
  "  const visibleProjects = projects\n",
  "  const visibleProjects = savedProjects\n",
  'project data source'
);

replaceOnce(
  "      onPress={() => showComingSoon('New design')}",
  "      onPress={() => openCreate()}",
  'home create action'
);

replaceOnce(
  "                onPress={() => showComingSoon(format.name)}",
  "                onPress={() => openCreate(format.name)}",
  'format create action'
);

replaceOnce(
  "              <Text style={styles.librarySubtitle}>\n                Every idea starts somewhere.\n              </Text>",
  "              <Text style={styles.librarySubtitle}>\n                Every idea starts somewhere.\n              </Text>\n\n              <Pressable style={styles.newProjectButton} onPress={() => openCreate()}>\n                <Ionicons name=\"add\" size={19} color={C.bg} />\n                <Text style={styles.newProjectButtonText}>New project</Text>\n              </Pressable>",
  'projects create button'
);

replaceOnce(
  "                      key={project.name}",
  "                      key={project.id}",
  'project key'
);

replaceOnce(
  "                      onPress={() => showComingSoon(project.name)}",
  "                      onPress={() => showComingSoon('Project editor')}\n                      onLongPress={() => deleteProject(project)}",
  'project press actions'
);

replaceOnce(
  "                        <Text style={styles.projectDate}>\n                          Sample preview\n                        </Text>",
  "                        <Text style={styles.projectDate}>\n                          {project.date}\n                        </Text>",
  'project date'
);

replaceOnce(
  "              <View style={styles.libraryNote}>\n                <Ionicons name=\"information-circle-outline\" size={16} color={C.dim} />\n                <Text style={styles.libraryNoteText}>\n                  These are sample previews. Your saved designs will appear here once local project storage is implemented.\n                </Text>\n              </View>",
  "              <View style={styles.libraryNote}>\n                <Ionicons name=\"information-circle-outline\" size={16} color={C.dim} />\n                <Text style={styles.libraryNoteText}>\n                  Your projects are saved locally on this device. Long-press a project to delete it.\n                </Text>\n              </View>",
  'library note'
);

replaceOnce(
  "      <View style={styles.bottomBar}>",
  "      <Modal\n        visible={createVisible}\n        transparent\n        animationType=\"fade\"\n        onRequestClose={() => setCreateVisible(false)}\n      >\n        <View style={styles.modalBackdrop}>\n          <View style={styles.createModal}>\n            <View style={styles.modalTopRow}>\n              <View>\n                <Text style={styles.modalEyebrow}>START WITH AN IDEA</Text>\n                <Text style={styles.modalTitle}>New project</Text>\n              </View>\n              <Pressable style={styles.modalClose} onPress={() => setCreateVisible(false)}>\n                <Ionicons name=\"close\" size={21} color={C.white} />\n              </Pressable>\n            </View>\n\n            <Text style={styles.modalLabel}>PROJECT NAME</Text>\n            <TextInput\n              value={newProjectName}\n              onChangeText={setNewProjectName}\n              placeholder=\"Give your idea a name\"\n              placeholderTextColor={C.dim}\n              style={styles.modalInput}\n              selectionColor={C.lime}\n              autoFocus\n              maxLength={50}\n              returnKeyType=\"done\"\n              onSubmitEditing={createProject}\n            />\n\n            <Text style={styles.modalLabel}>CHOOSE A FORMAT</Text>\n            <View style={styles.modalFormats}>\n              {formats.map((format) => {\n                const selected = selectedFormat === format.name;\n                return (\n                  <Pressable\n                    key={format.name}\n                    onPress={() => setSelectedFormat(format.name)}\n                    style={[styles.modalFormat, selected && styles.modalFormatActive]}\n                  >\n                    <Ionicons name={format.icon} size={19} color={selected ? C.lime : C.muted} />\n                    <Text style={[styles.modalFormatText, selected && styles.modalFormatTextActive]}>\n                      {format.name}\n                    </Text>\n                    {selected && <Ionicons name=\"checkmark-circle\" size={16} color={C.lime} />}\n                  </Pressable>\n                );\n              })}\n            </View>\n\n            <Pressable style={styles.createSubmit} onPress={createProject}>\n              <Text style={styles.createSubmitText}>Create project</Text>\n              <Ionicons name=\"arrow-forward\" size={18} color={C.bg} />\n            </Pressable>\n          </View>\n        </View>\n      </Modal>\n\n      <View style={styles.bottomBar}>",
  'creation modal'
);

replaceOnce(
  "  pressed: {\n    opacity: 0.7,\n  },",
  "  newProjectButton: {\n    alignSelf: 'flex-start',\n    flexDirection: 'row',\n    alignItems: 'center',\n    gap: 7,\n    backgroundColor: C.lime,\n    paddingHorizontal: 15,\n    paddingVertical: 11,\n    borderRadius: 13,\n    marginTop: 19,\n    marginBottom: 23,\n  },\n  newProjectButtonText: {\n    color: C.bg,\n    fontSize: 12,\n    fontWeight: '800',\n  },\n  modalBackdrop: {\n    flex: 1,\n    backgroundColor: 'rgba(0,0,0,0.78)',\n    justifyContent: 'center',\n    padding: 20,\n  },\n  createModal: {\n    backgroundColor: '#15181D',\n    borderRadius: 25,\n    borderWidth: 1,\n    borderColor: '#343A42',\n    padding: 21,\n  },\n  modalTopRow: {\n    flexDirection: 'row',\n    justifyContent: 'space-between',\n    alignItems: 'center',\n    marginBottom: 25,\n  },\n  modalEyebrow: {\n    color: C.lime,\n    fontSize: 9,\n    fontWeight: '900',\n    letterSpacing: 1.7,\n    marginBottom: 7,\n  },\n  modalTitle: {\n    color: C.white,\n    fontSize: 24,\n    fontWeight: '800',\n    letterSpacing: -0.8,\n  },\n  modalClose: {\n    width: 38,\n    height: 38,\n    borderRadius: 13,\n    backgroundColor: C.panel2,\n    alignItems: 'center',\n    justifyContent: 'center',\n  },\n  modalLabel: {\n    color: C.muted,\n    fontSize: 9,\n    fontWeight: '800',\n    letterSpacing: 1.3,\n    marginBottom: 10,\n    marginTop: 8,\n  },\n  modalInput: {\n    backgroundColor: C.panel2,\n    borderWidth: 1,\n    borderColor: C.border,\n    borderRadius: 13,\n    color: C.white,\n    fontSize: 14,\n    paddingHorizontal: 14,\n    paddingVertical: 13,\n    marginBottom: 18,\n  },\n  modalFormats: {\n    gap: 8,\n  },\n  modalFormat: {\n    minHeight: 43,\n    flexDirection: 'row',\n    alignItems: 'center',\n    gap: 10,\n    paddingHorizontal: 12,\n    borderRadius: 11,\n    borderWidth: 1,\n    borderColor: C.border,\n    backgroundColor: C.panel,\n  },\n  modalFormatActive: {\n    borderColor: '#718B45',\n    backgroundColor: '#202A17',\n  },\n  modalFormatText: {\n    flex: 1,\n    color: C.muted,\n    fontSize: 11,\n    fontWeight: '600',\n  },\n  modalFormatTextActive: {\n    color: C.white,\n  },\n  createSubmit: {\n    minHeight: 49,\n    borderRadius: 14,\n    backgroundColor: C.lime,\n    marginTop: 22,\n    paddingHorizontal: 16,\n    flexDirection: 'row',\n    alignItems: 'center',\n    justifyContent: 'space-between',\n  },\n  createSubmitText: {\n    color: C.bg,\n    fontSize: 13,\n    fontWeight: '900',\n  },\n  pressed: {\n    opacity: 0.7,\n  },",
  'modal and button styles'
);

fs.copyFileSync(file, 'App.tsx.before-local-projects');
fs.writeFileSync(file, s);
console.log('Popline project creation patch applied.');
