import AsyncStorage from '@react-native-async-storage/async-storage';

const PROJECTS_KEY = '@popline/projects';

export function loadProjects(): Promise<string | null> {
  return AsyncStorage.getItem(PROJECTS_KEY);
}

export function saveProjects(projects: unknown): Promise<void> {
  return AsyncStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}
