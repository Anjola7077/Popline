from pathlib import Path

app = Path("App.tsx")
s = app.read_text()

def replace_once(source, old, new, label):
    count = source.count(old)
    if count != 1:
        raise SystemExit(f"ABORT: {label} anchor count is {count}, expected 1")
    return source.replace(old, new, 1)

s = replace_once(
    s,
    "  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);",
    """  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [renameProject, setRenameProject] = useState<Project | null>(null);
  const [renameProjectName, setRenameProjectName] = useState('');""",
    "rename state",
)

anchor = """  const showComingSoon = (feature: string) => {"""
insert = """  const openRenameProject = (project: Project) => {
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
    action: 'edit' | 'rename' | 'delete',
    project: Project,
  ) => {
    if (action === 'edit') openProject(project);
    else if (action === 'rename') openRenameProject(project);
    else deleteProject(project);
  };

"""
s = replace_once(s, anchor, insert + anchor, "rename handlers")

old_callback = """onProjectAction={(action, project) => {
                if (action === 'edit') openProject(project);
                else deleteProject(project);
              }}"""
if s.count(old_callback) != 2:
    raise SystemExit(f"ABORT: project action callback count is {s.count(old_callback)}, expected 2")
s = s.replace(old_callback, "onProjectAction={handleProjectAction}")

modal_anchor = """      </Modal>

      {activeTab !== 'Editor' && <View style={styles.bottomBar}>"""
rename_modal = """      </Modal>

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
                <Ionicons name="close" size={21} color={C.white} />
              </Pressable>
            </View>

            <Text style={styles.modalLabel}>NEW PROJECT NAME</Text>
            <TextInput
              value={renameProjectName}
              onChangeText={setRenameProjectName}
              placeholder="Enter project name"
              placeholderTextColor={C.dim}
              style={styles.modalInput}
              selectionColor={C.lime}
              autoFocus
              maxLength={50}
              returnKeyType="done"
              onSubmitEditing={saveRenameProject}
            />

            <Pressable style={styles.createSubmit} onPress={saveRenameProject}>
              <Text style={styles.createSubmitText}>Save name</Text>
              <Ionicons name="checkmark" size={18} color={C.bg} />
            </Pressable>
          </View>
        </View>
      </Modal>

      {activeTab !== 'Editor' && <View style={styles.bottomBar}>"""
s = replace_once(s, modal_anchor, rename_modal, "rename modal")

style_anchor = """  createSubmitText: {"""
style_insert = """  renameModalHint: {
    color: C.muted,
    fontSize: 11,
  },
"""
if style_anchor not in s:
    raise SystemExit("ABORT: modal style insertion anchor missing")
s = s.replace(style_anchor, style_insert + style_anchor, 1)

app.write_text(s)

menu = Path("src/features/projects/utils/projectActions.ts")
m = menu.read_text()
expected = """import { Alert } from 'react-native';
import type { Project } from '../../../types/project';

type ProjectAction = 'edit' | 'delete';

export function showProjectActions(
  project: Project,
  onAction: (action: ProjectAction, project: Project) => void,
) {
  Alert.alert(project.name, 'Choose a project action', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Open editor', onPress: () => onAction('edit', project) },
    { text: 'Delete project', style: 'destructive', onPress: () => onAction('delete', project) },
  ]);
}
"""
if m != expected:
    raise SystemExit("ABORT: projectActions.ts differs from expected version")

menu.write_text("""import { Alert } from 'react-native';
import type { Project } from '../../../types/project';

type ProjectAction = 'edit' | 'rename' | 'delete';

export function showProjectActions(
  project: Project,
  onAction: (action: ProjectAction, project: Project) => void,
) {
  Alert.alert(project.name, 'Choose a project action', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Rename', onPress: () => onAction('rename', project) },
    { text: 'Delete project', style: 'destructive', onPress: () => onAction('delete', project) },
  ]);
}
""")

for file_name in ["src/screens/HomeScreen.tsx", "src/screens/ProjectsScreen.tsx"]:
    path = Path(file_name)
    content = path.read_text()
    old = "onProjectAction: (action: 'edit' | 'delete', project: Project) => void;"
    new = "onProjectAction: (action: 'edit' | 'rename' | 'delete', project: Project) => void;"
    if content.count(old) != 1:
        raise SystemExit(f"ABORT: {file_name} action prop anchor mismatch")
    path.write_text(content.replace(old, new, 1))

print("PATCHED: project rename modal and menu action")
