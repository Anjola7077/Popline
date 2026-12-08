import type { Project } from '../../../types/project';

type ProjectAction = 'menu' | 'edit' | 'rename' | 'delete' | 'export-png' | 'export-pdf' | 'share';

export function showProjectActions(
  project: Project,
  onAction: (action: ProjectAction, project: Project) => void,
) {
  onAction('menu', project);
}
