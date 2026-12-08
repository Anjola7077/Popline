from pathlib import Path

root = Path("src")
utility = root / "features/projects/utils/projectActions.ts"
utility.parent.mkdir(parents=True, exist_ok=True)

utility.write_text("""import { Alert } from 'react-native';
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
""")

patches = {
    "src/screens/HomeScreen.tsx": [
        (
            "import SectionHeading from '../components/SectionHeading';",
            "import SectionHeading from '../components/SectionHeading';\nimport { showProjectActions } from '../features/projects/utils/projectActions';"
        ),
        (
            "  onOpenProject: (project: Project) => void;\n  onViewAll: () => void;",
            "  onOpenProject: (project: Project) => void;\n  onProjectAction: (action: 'edit' | 'delete', project: Project) => void;\n  onViewAll: () => void;"
        ),
        (
            "  onOpenProject,\n  onViewAll,",
            "  onOpenProject,\n  onProjectAction,\n  onViewAll,"
        ),
        (
            """                <Ionicons
                  name="ellipsis-horizontal"
                  size={21}
                  color={C.muted}
                />""",
            """                <Pressable
                  hitSlop={10}
                  onPress={() => showProjectActions(project, onProjectAction)}
                  style={styles.projectMenuButton}
                >
                  <Ionicons name="ellipsis-horizontal" size={21} color={C.muted} />
                </Pressable>"""
        ),
        (
            "  projectRow: {",
            "  projectMenuButton: { padding: 8, marginRight: -5 },\n  projectRow: {"
        ),
    ],
    "src/screens/ProjectsScreen.tsx": [
        (
            "import { C } from '../theme/colors';",
            "import { C } from '../theme/colors';\nimport { showProjectActions } from '../features/projects/utils/projectActions';"
        ),
        (
            "  onOpenProject: (project: Project) => void;",
            "  onOpenProject: (project: Project) => void;\n  onProjectAction: (action: 'edit' | 'delete', project: Project) => void;"
        ),
        (
            "  onOpenProject,\n}: Props)",
            "  onOpenProject,\n  onProjectAction,\n}: Props)"
        ),
        (
            """              <Ionicons
                name="ellipsis-horizontal"
                size={21}
                color={C.muted}
              />""",
            """              <Pressable
                hitSlop={10}
                onPress={() => showProjectActions(project, onProjectAction)}
                style={styles.projectMenuButton}
              >
                <Ionicons name="ellipsis-horizontal" size={21} color={C.muted} />
              </Pressable>"""
        ),
        (
            "  projectRow: {",
            "  projectMenuButton: { padding: 8, marginRight: -5 },\n  projectRow: {"
        ),
    ],
}

for filename, replacements in patches.items():
    path = root / filename.replace("src/", "")
    content = path.read_text()
    for old, new in replacements:
        count = content.count(old)
        if count != 1:
            raise SystemExit(f"ABORT: {filename}: expected 1 anchor, found {count}: {old[:90]!r}")
        content = content.replace(old, new, 1)
    path.write_text(content)
    print(f"PATCHED: {filename}")

app = Path("App.tsx")
content = app.read_text()
anchor = """              onOpenProject={openProject}
              onViewAll={() => setActiveTab('Projects')}"""
replacement = """              onOpenProject={openProject}
              onProjectAction={(action, project) => {
                if (action === 'edit') openProject(project);
                else deleteProject(project);
              }}
              onViewAll={() => setActiveTab('Projects')}"""
if content.count(anchor) != 1:
    raise SystemExit("ABORT: HomeScreen App props anchor mismatch")
content = content.replace(anchor, replacement, 1)

anchor = """              deleteProject={deleteProject}
              onOpenProject={openProject}"""
replacement = """              deleteProject={deleteProject}
              onOpenProject={openProject}
              onProjectAction={(action, project) => {
                if (action === 'edit') openProject(project);
                else deleteProject(project);
              }}"""
if content.count(anchor) != 1:
    raise SystemExit("ABORT: ProjectsScreen App props anchor mismatch")
content = content.replace(anchor, replacement, 1)
app.write_text(content)
print("PATCHED: App.tsx")
