from pathlib import Path

changes = {
    "src/screens/HomeScreen.tsx": [
        ("  showComingSoon: (feature: string) => void;\n  onViewAll: () => void;",
         "  showComingSoon: (feature: string) => void;\n  onOpenProject: (project: Project) => void;\n  onViewAll: () => void;"),
        ("  showComingSoon,\n  onViewAll,\n}: Props) {",
         "  showComingSoon,\n  onOpenProject,\n  onViewAll,\n}: Props) {"),
        ("                key={project.name}", "                key={project.id}"),
        ("                onPress={() => showComingSoon(project.name)}",
         "                onPress={() => onOpenProject(project)}"),
    ],
    "App.tsx": [
        ("          icon=\"person-outline\"\n          onPress={() => showComingSoon('Your profile')}",
         "          icon=\"settings-outline\"\n          onPress={() => setActiveTab('Settings')}"),
        ("              showComingSoon={showComingSoon}\n              onViewAll={() => setActiveTab('Projects')}",
         "              showComingSoon={showComingSoon}\n              onOpenProject={openProject}\n              onViewAll={() => setActiveTab('Projects')}"),
    ],
}

for filename, replacements in changes.items():
    path = Path(filename)
    source = path.read_text()
    for old, new in replacements:
        count = source.count(old)
        if count != 1:
            raise SystemExit(f"ABORT: {filename}: expected 1 match, found {count}")
        source = source.replace(old, new, 1)
    path.write_text(source)
    print(f"PATCHED: {filename}")

print("Patch complete.")
