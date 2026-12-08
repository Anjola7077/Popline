from pathlib import Path

def patch(path, changes):
    p = Path(path)
    s = p.read_text()
    for old, new, label in changes:
        count = s.count(old)
        if count != 1:
            raise SystemExit(f"ABORT: {path}: {label} anchor count {count}, expected 1")
        s = s.replace(old, new, 1)
    p.write_text(s)

# Shared project menu now opens the app-level action sheet.
patch("src/features/projects/utils/projectActions.ts", [
("""type ProjectAction = 'edit' | 'rename' | 'delete';""",
 """type ProjectAction = 'menu' | 'edit' | 'rename' | 'delete' | 'export-png' | 'export-pdf' | 'share';""",
 "action type"),
("""  Alert.alert(project.name, 'Choose a project action', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Rename', onPress: () => onAction('rename', project) },
    { text: 'Delete project', style: 'destructive', onPress: () => onAction('delete', project) },
  ]);""",
 """  onAction('menu', project);""",
 "menu callback"),
])

# Remove now-unused Alert import.
p = Path("src/features/projects/utils/projectActions.ts")
s = p.read_text()
s = s.replace("import { Alert } from 'react-native';\n", "")
p.write_text(s)

# Extend both screen callback types.
for file in ["src/screens/HomeScreen.tsx", "src/screens/ProjectsScreen.tsx"]:
    p = Path(file)
    s = p.read_text()
    old = "onProjectAction: (action: 'edit' | 'rename' | 'delete', project: Project) => void;"
    new = "onProjectAction: (action: 'menu' | 'edit' | 'rename' | 'delete' | 'export-png' | 'export-pdf' | 'share', project: Project) => void;"
    if s.count(old) != 1:
        raise SystemExit(f"ABORT: {file}: action prop anchor mismatch")
    p.write_text(s.replace(old, new, 1))

# App state and action routing.
patch("App.tsx", [
("""  const [renameProjectName, setRenameProjectName] = useState('');
""",
 """  const [renameProjectName, setRenameProjectName] = useState('');
  const [actionMenuProject, setActionMenuProject] = useState<Project | null>(null);
  const [pendingEditorAction, setPendingEditorAction] = useState<'export-png' | 'export-pdf' | 'share' | null>(null);
""",
 "action menu state"),
("""  const handleProjectAction = (
    action: 'edit' | 'rename' | 'delete',
    project: Project,
  ) => {
    if (action === 'edit') openProject(project);
    else if (action === 'rename') openRenameProject(project);
    else deleteProject(project);
  };""",
 """  const handleProjectAction = (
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
  };""",
 "project action handler"),
("""          onChange={updateProjectDesign}
        />""",
 """          onChange={updateProjectDesign}
          initialAction={pendingEditorAction}
          onActionHandled={() => setPendingEditorAction(null)}
        />""",
 "editor props"),
])

# Insert the shared action sheet before the rename modal.
p = Path("App.tsx")
s = p.read_text()
anchor = """      <Modal
        visible={renameProject !== null}"""
modal = """      <Modal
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
                <Ionicons name="close" size={21} color={C.white} />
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
                  borderColor: item.danger ? '#633B3B' : C.border,
                  backgroundColor: item.danger ? '#281B1D' : C.panel,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <Ionicons
                  name={item.icon}
                  size={19}
                  color={item.danger ? '#FF7777' : C.lime}
                />
                <Text style={{
                  color: item.danger ? '#FF8585' : C.white,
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
        visible={renameProject !== null}"""
if s.count(anchor) != 1:
    raise SystemExit("ABORT: action sheet insertion anchor mismatch")
p.write_text(s.replace(anchor, modal, 1))

# Editor receives an optional one-shot action and runs it after canvas layout.
patch("src/screens/EditorScreen.tsx", [
("""  onChange: (design: ProjectDesign) => void;
};""",
 """  onChange: (design: ProjectDesign) => void;
  initialAction: 'export-png' | 'export-pdf' | 'share' | null;
  onActionHandled: () => void;
};""",
 "editor props type"),
("""  onChange,
}: Props) {""",
 """  onChange,
  initialAction,
  onActionHandled,
}: Props) {""",
 "editor props destructure"),
])

p = Path("src/screens/EditorScreen.tsx")
s = p.read_text()
anchor = """  const canvasRef = useRef<React.ElementRef<typeof View>>(null);
  designRef.current = design;"""
effect = """  const canvasRef = useRef<React.ElementRef<typeof View>>(null);
  designRef.current = design;

  useEffect(() => {
    if (!initialAction || canvasWidth <= 0 || !canvasRef.current) return;

    const runExport = async () => {
      try {
        if (initialAction === 'export-png') {
          await exportCanvasPng(canvasRef.current, design.width, design.height);
          Alert.alert('Saved', 'Your PNG was saved to the device gallery.');
        } else if (initialAction === 'export-pdf') {
          await exportCanvasPdf(canvasRef.current, design.width, design.height);
        } else if (initialAction === 'share') {
          await shareCanvasPng(canvasRef.current, design.width, design.height);
        }
      } catch (error) {
        showExportError(error);
      } finally {
        onActionHandled();
      }
    };

    void runExport();
  }, [initialAction, canvasWidth, project.id, design.width, design.height]);"""
if s.count(anchor) != 1:
    raise SystemExit("ABORT: editor export effect anchor mismatch")
p.write_text(s.replace(anchor, effect, 1))

print("PATCHED: shared project action sheet and editor export hand-off")
