from pathlib import Path

p = Path("src/screens/EditorScreen.tsx")
s = p.read_text()

def replace_once(old, new, label):
    global s
    n = s.count(old)
    if n != 1:
        raise SystemExit(f"ABORT: {label}: expected 1 match, found {n}. File unchanged.")
    s = s.replace(old, new, 1)

replace_once(
    "  const [textSelection, setTextSelection] = useState({ start: 0, end: 0 });",
    "  const [textSelection, setTextSelection] = useState({ start: 0, end: 0 });\n  const [activeTool, setActiveTool] = useState<'add' | 'edit' | 'arrange' | 'canvas'>('add');",
    "mode state"
)

replace_once(
    '        <ScrollView\n          horizontal\n          showsHorizontalScrollIndicator={false}\n          contentContainerStyle={styles.addToolsRow}\n        >',
    '      {activeTool === "add" && (\n      <ScrollView horizontal contentContainerStyle={styles.addToolsRow}>',
    "add toolbar opening"
)

replace_once(
    "        </ScrollView>\n      </View>\n\n      <ScrollView\n        style={styles.controlsScroll}",
    "        </ScrollView>\n      )}\n      </View>\n\n      <View style={styles.toolDock}>\n"
    "        <Pressable style={[styles.toolTab, activeTool === 'add' && styles.toolTabActive]} onPress={() => setActiveTool('add')}>\n"
    "          <Ionicons name=\"add-circle-outline\" size={20} color={activeTool === 'add' ? C.lime : C.muted} />\n"
    "          <Text style={[styles.toolTabLabel, activeTool === 'add' && styles.toolTabLabelActive]}>Add</Text>\n"
    "        </Pressable>\n"
    "        <Pressable style={[styles.toolTab, activeTool === 'edit' && styles.toolTabActive]} onPress={() => setActiveTool('edit')}>\n"
    "          <Ionicons name=\"options-outline\" size={20} color={activeTool === 'edit' ? C.lime : C.muted} />\n"
    "          <Text style={[styles.toolTabLabel, activeTool === 'edit' && styles.toolTabLabelActive]}>Edit</Text>\n"
    "        </Pressable>\n"
    "        <Pressable style={[styles.toolTab, activeTool === 'arrange' && styles.toolTabActive]} onPress={() => setActiveTool('arrange')}>\n"
    "          <Ionicons name=\"layers-outline\" size={20} color={activeTool === 'arrange' ? C.lime : C.muted} />\n"
    "          <Text style={[styles.toolTabLabel, activeTool === 'arrange' && styles.toolTabLabelActive]}>Arrange</Text>\n"
    "        </Pressable>\n"
    "        <Pressable style={[styles.toolTab, activeTool === 'canvas' && styles.toolTabActive]} onPress={() => setActiveTool('canvas')}>\n"
    "          <Ionicons name=\"color-palette-outline\" size={20} color={activeTool === 'canvas' ? C.lime : C.muted} />\n"
    "          <Text style={[styles.toolTabLabel, activeTool === 'canvas' && styles.toolTabLabelActive]}>Canvas</Text>\n"
    "        </Pressable>\n"
    "      </View>\n\n"
    "      <ScrollView\n        style={styles.controlsScroll}",
    "toolbar close and dock"
)

replace_once(
    "        {selectedElement?.type === 'text' && (",
    "        {activeTool === 'edit' && (\n          <>\n        {selectedElement?.type === 'text' && (",
    "edit mode opening"
)

replace_once(
    '        <View style={styles.panel}>\n          <Text style={styles.panelTitle}>BACKGROUND</Text>',
    "          </>\n        )}\n\n        {activeTool === 'canvas' && (\n"
    '        <View style={styles.panel}>\n          <Text style={styles.panelTitle}>BACKGROUND</Text>',
    "edit close and canvas opening"
)

replace_once(
    '        <View style={styles.layersPanel}>',
    "        )}\n\n        {activeTool === 'arrange' && (\n"
    '        <View style={styles.layersPanel}>',
    "arrange opening"
)

replace_once(
    "      </ScrollView>\n    </View>\n  );",
    "        )}\n      </ScrollView>\n    </View>\n  );",
    "arrange closing"
)

replace_once(
    "  controlsScroll: {",
    "  toolDock: {\n"
    "    flexDirection: 'row', marginHorizontal: 12, marginBottom: 6,\n"
    "    padding: 5, borderRadius: 16, borderWidth: 1,\n"
    "    borderColor: C.border, backgroundColor: C.panel, gap: 5,\n"
    "  },\n"
    "  toolTab: {\n"
    "    flex: 1, minHeight: 48, borderRadius: 11,\n"
    "    alignItems: 'center', justifyContent: 'center', gap: 3,\n"
    "  },\n"
    "  toolTabActive: { backgroundColor: '#26301C' },\n"
    "  toolTabLabel: { color: C.muted, fontSize: 10, fontWeight: '600' },\n"
    "  toolTabLabelActive: { color: C.lime },\n"
    "  controlsScroll: {",
    "dock styles"
)

p.write_text(s)
print("SUCCESS: Four-mode editor dock added.")
