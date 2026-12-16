import type { ProjectVisual as ProjectVisualType } from '../data/portfolio'
import { ProjectPrint } from './ProjectPrint'

export function ProjectVisual({ type }: { type: ProjectVisualType }) {
  return (
    <div className="studio-project-visual-frame">
      <div className="studio-project-visual" data-visual={type} aria-hidden="true">
        <ProjectPrint type={type} />
      </div>
    </div>
  )
}
