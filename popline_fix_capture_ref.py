from pathlib import Path

utility = Path("src/features/projects/utils/exportProject.ts")
content = utility.read_text()

old = "import { Alert } from 'react-native';\nimport type React from 'react';"
new = "import { Alert, View } from 'react-native';\nimport type React from 'react';"

if content.count(old) != 1:
    raise SystemExit("ABORT: export utility import anchor mismatch")

content = content.replace(old, new, 1)

old = "  canvas: React.Component | null,"
new = "  canvas: React.ElementRef<typeof View> | null,"

if content.count(old) != 1:
    raise SystemExit("ABORT: export utility canvas type anchor mismatch")

content = content.replace(old, new, 1)
utility.write_text(content)

editor = Path("src/screens/EditorScreen.tsx")
content = editor.read_text()

old = "  const canvasRef = useRef<React.Component>(null);"
new = "  const canvasRef = useRef<React.ElementRef<typeof View>>(null);"

if content.count(old) != 1:
    raise SystemExit("ABORT: editor canvas ref anchor mismatch")

content = content.replace(old, new, 1)
editor.write_text(content)

print("PATCHED: native View instance ref types")
