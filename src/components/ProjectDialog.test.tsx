import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { portfolio } from '../data/portfolio'
import { ProjectDialog } from './ProjectDialog'

describe('illustrated case studies', () => {
  it.each(portfolio.projects.slice(0, 3))('shows $title without screenshot controls or image requests', (project) => {
    render(<ProjectDialog project={project} onClose={vi.fn()} />)
    const dialog = screen.getByRole('dialog', { name: project.title })
    expect(dialog.querySelector('svg[data-visual]')).toHaveAttribute('data-visual', project.visual)
    expect(dialog.querySelector('img')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /screenshot/i })).not.toBeInTheDocument()
    expect(screen.getByText(project.evidence)).toBeVisible()
  })

  it('omits the code action when a public repository is unavailable', () => {
    render(<ProjectDialog project={portfolio.projects[6]} onClose={vi.fn()} />)
    expect(screen.queryByText('View code')).not.toBeInTheDocument()
  })
})
