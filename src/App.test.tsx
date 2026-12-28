import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import App from './App'
import { portfolio } from './data/portfolio'

const heroHeading = 'Phani Kumar'
vi.mock('./components/pageScrollMotion', () => ({ mountPageScrollMotion: () => () => undefined }))

describe('portfolio experience', () => {
  it('reveals a filtered-out project when its capability proof link is used', async () => {
    const user = userEvent.setup()
    const initialHash = window.location.hash
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
    render(<App />)
    const work = screen.getByRole('region', { name: 'Selected work' })
    const proof = screen.getByRole('link', { name: /^docviewer$/i })
    try {
      await user.click(proof)
      await waitFor(() => expect(within(work).getByRole('heading', { name: /docviewer/i })).toBeInTheDocument())
      await user.click(screen.getByRole('button', { name: 'Data & AI' }))
      await waitFor(() => expect(within(work).queryByRole('heading', { name: /docviewer/i })).not.toBeInTheDocument())
      await user.click(proof)
      await waitFor(() => expect(within(work).getByRole('heading', { name: /docviewer/i })).toBeInTheDocument())
    } finally {
      window.history.replaceState(null, '', initialHash || '/')
    }
  })

  it('displays all seven projects on initial load', () => {
    render(<App />)
    const work = screen.getByRole('region', { name: 'Selected work' })
    expect(screen.getByText('Vinnakota Phani Kumar')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: heroHeading })).toBeInTheDocument()
    expect(within(work).getAllByRole('button', { name: /^read case study for /i })).toHaveLength(portfolio.projects.length)
    portfolio.projects.forEach(project => {
      expect(screen.getByRole('button', { name: `Read case study for ${project.title}` })).toBeInTheDocument()
    })
  })

  it('presents the work-first flow with supporting background anchors', () => {
    const { container } = render(<App />)
    const sections = Array.from(container.querySelectorAll('main > section')).map(section => section.id)
    expect(sections).toEqual(['top', 'work', 'about', 'background', 'contact'])
    ;['more-work', 'expertise', 'education', 'credentials', 'achievements'].forEach(id => {
      expect(container.querySelector(`#${id}`)).not.toBeNull()
    })
  })

  it('opens and closes an accessible project detail dialog', async () => {
    const user = userEvent.setup()
    render(<App />)
    const trigger = screen.getByRole('button', { name: 'Read case study for Mentora' })
    await user.click(trigger)
    await act(async () => { await vi.dynamicImportSettled() })
    const dialog = await screen.findByRole('dialog')
    expect(dialog.querySelector('#project-dialog-title')).toHaveTextContent('Mentora')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(trigger).toHaveFocus()
  })

  it('closes the case study and moves keyboard focus to Contact when its final link is followed', async () => {
    const user = userEvent.setup()
    const originalUrl = window.location.href
    render(<div id="root"><App /></div>)
    try {
      await user.click(screen.getByRole('button', { name: 'Read case study for SkillTern' }))
      const dialog = await screen.findByRole('dialog', { name: 'SkillTern' })
      const link = within(dialog).getByRole('link', { name: 'Contact Phani' })
      expect(link).toHaveAttribute('href', '#contact')
      expect(document.getElementById('root')).toHaveAttribute('inert')
      await user.tab({ shift: true })
      expect(link).toHaveFocus()
      await user.keyboard('{Enter}')
      await waitFor(() => expect(window.location.hash).toBe('#contact'))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(document.getElementById('root')).not.toHaveAttribute('inert')
      expect(document.getElementById('contact')).toHaveFocus()
      await user.tab()
      expect(screen.getByRole('link', { name: portfolio.person.email })).toHaveFocus()
    } finally {
      window.history.replaceState(null, '', originalUrl)
    }
  })

  it('shows all capability groups and technologies without hidden tabs', () => {
    render(<App />)
    const about = screen.getByRole('region', { name: 'About me.' })
    expect(screen.queryByRole('tab')).not.toBeInTheDocument()
    portfolio.skills.forEach(group => {
      expect(within(about).getByRole('heading', { name: group.title === 'Agentic AI' ? 'Applied AI' : group.title })).toBeVisible()
      const list = within(about).getByRole('list', { name: group.title + ' technologies' })
      group.skills.forEach(skill => expect(within(list).getByText(skill)).toBeVisible())
    })
    expect(within(about).getByRole('link', { name: 'Syllabus AI' })).toHaveAttribute('href', '#project-syllabus-ai')
  })

  it('opens the mobile menu and closes it after selecting Work', async () => {
    const user = userEvent.setup()
    render(<App />)
    const menuButton = screen.getByRole('button', { name: 'Open navigation menu' })
    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    const mobileNavigation = screen.getByRole('navigation', { name: /mobile navigation/i })
    const workLink = within(mobileNavigation).getByRole('link', { name: 'Work' })
    expect(workLink).toBeVisible()
    await user.click(workLink)
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')
    expect(menuButton).toHaveFocus()
  })

  it('copies the contact email and reports visible feedback', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: { writeText } })
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /copy email/i }))
    expect(writeText).toHaveBeenCalledWith(portfolio.person.email)
    await waitFor(() => expect(screen.getByRole('button', { name: /^copied$/i })).toBeInTheDocument())
  })

  it('reports when copying is not available', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('Clipboard unavailable'))
    Object.defineProperty(window.navigator, 'clipboard', { configurable: true, value: { writeText } })
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /copy email/i }))
    expect(writeText).toHaveBeenCalledWith(portfolio.person.email)
    await waitFor(() => expect(screen.getByRole('button', { name: /copy failed/i })).toBeInTheDocument())
  })

  it('uses one print-inspired theme', () => {
    const { container } = render(<App />)
    expect(container.querySelector('.site-shell')).toHaveClass('theme-print')
    expect(screen.queryByRole('button', { name: /switch to (light|dark) theme/i })).not.toBeInTheDocument()
  })

  it('opens and closes the in-page resume preview modal', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /^view resume$/i }))
    await act(async () => { await vi.dynamicImportSettled() })
    expect(await screen.findByRole('dialog', { name: /resume.*vinnakota phani kumar/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^close resume preview$/i }))
    expect(screen.queryByRole('dialog', { name: /resume.*vinnakota phani kumar/i })).not.toBeInTheDocument()
  })

  it('identifies the developer and provides social profile links', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: heroHeading })).toBeInTheDocument()
    expect(container.querySelector('.hero-role')).toHaveTextContent('Full-stack AI engineer')
    const footer = screen.getByRole('navigation', { name: 'Footer links' })
    expect(within(footer).getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', portfolio.person.linkedin)
    expect(within(footer).getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', portfolio.person.github)
  })

  it('keeps direct email visible and reveals labelled fields on request', async () => {
    const user = userEvent.setup()
    const { container } = render(<App />)
    expect(screen.getByRole('link', { name: portfolio.person.email })).toHaveAttribute('href', `mailto:${portfolio.person.email}`)
    expect(container.querySelector('.studio-contact-form-wrap')).not.toHaveAttribute('open')
    // Native details keeps its fields mounted while hiding the closed contents.
    expect(screen.getByLabelText('Your name')).not.toBeVisible()
    await user.click(screen.getByText('Prefer a form? Write a message'))
    expect(screen.getByRole('textbox', { name: /your name/i })).toBeVisible()
    expect(screen.getByRole('textbox', { name: /your email/i })).toHaveAttribute('type', 'email')
    expect(screen.getByRole('textbox', { name: /^message$/i })).toBeVisible()
  })

  it('keeps the interactive lake in About and the landscape in the introduction', () => {
    const { container } = render(<App />)
    expect(screen.getByRole('slider', { name: 'Sun position' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'Phani Kumar' })).not.toBeInTheDocument()
    expect(container.querySelector('#about .mountain-lake')).toBeInTheDocument()
    expect(container.querySelector('#top .hero-landscape')).toHaveAttribute('aria-hidden', 'true')
  })

  it('pairs each featured illustration with its contribution, result and labeled destinations', () => {
    const { container } = render(<App />)
    const featured = container.querySelectorAll('.featured-project')
    expect(Array.from(featured).map(card => card.id)).toEqual(['project-mentora', 'project-transport', 'project-goodfind'])
    expect(container.querySelectorAll('.directory-project')).toHaveLength(4)
    const [mentora, transport, goodfind] = portfolio.projects
    for (const project of [mentora, transport, goodfind]) {
      const card = within(screen.getByRole('article', { name: project.title }))
      expect(card.queryByRole('img')).not.toBeInTheDocument()
      expect(card.getByRole('button', { name: 'Preview ' + project.title }).querySelector('svg[data-visual]')).toHaveAttribute('data-visual', project.visual)
      for (const fact of [project.problem, project.role, project.outcome]) {
        expect(card.getByText(fact)).toBeVisible()
      }
      expect(card.getByRole('button', { name: 'Read case study for ' + project.title })).toHaveAttribute('aria-haspopup', 'dialog')
      expect(card.getByRole('link', { name: 'Live demo for ' + project.title })).toHaveAttribute('href', project.live)
      expect(card.getByRole('link', { name: 'Source code for ' + project.title })).toHaveAttribute('href', project.github)
    }
  })

  it('opens case studies from the interactive visual preview', async () => {
    const user = userEvent.setup()
    render(<App />)
    const trigger = screen.getByRole('button', { name: 'Preview Mentora' })
    await user.click(trigger)
    await act(async () => { await vi.dynamicImportSettled() })
    expect(await screen.findByRole('dialog', { name: 'Mentora' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(trigger).toHaveFocus()
  })

  it('opens the illustrated project from a filtered list with its evidence caveat', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Hardware' }))
    const print = screen.getByRole('button', { name: 'Preview Smart Hand Rehabilitation' })
    await user.click(print)
    const dialog = await screen.findByRole('dialog', { name: 'Smart Hand Rehabilitation' })
    expect(dialog.querySelector('svg[data-visual=rehabilitation]')).toBeInTheDocument()
    expect(within(dialog).getByText(/Engineering prototype/)).toBeVisible()
    await user.keyboard('{Escape}')
    expect(print).toHaveFocus()
  })

  it('does not add a playback control for scroll-driven landscapes', () => {
    render(<App />)
    expect(screen.queryByRole('button', { name: /landscape motion/i })).not.toBeInTheDocument()
  })

  it('navigates the filtered project list in display order', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Data & AI' }))
    const slider = screen.getByRole('slider', { name: 'Browse projects' })
    expect(slider).toHaveAttribute('aria-valuetext', '1 of 2: Public Transport Demand Prediction')
    await user.click(screen.getByRole('button', { name: 'Next project' }))
    expect(slider).toHaveAttribute('aria-valuetext', '2 of 2: Syllabus AI')
    expect(screen.getByRole('button', { name: 'Next project' })).toBeDisabled()
    fireEvent.change(slider, { target: { value: '0' } })
    expect(screen.getByRole('button', { name: 'Previous project' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Hardware' }))
    expect(screen.getByRole('slider', { name: 'Browse projects' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Next project' })).not.toBeInTheDocument()
  })

  it('filters the project index and reports the visible total', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Data & AI' }))
    expect(screen.getByText('2 projects')).toHaveAttribute('role', 'status')
    const work = screen.getByRole('region', { name: 'Selected work' })
    expect(within(work).getByRole('heading', { name: 'Public Transport Demand Prediction' })).toBeInTheDocument()
    expect(within(work).getByRole('heading', { name: 'Syllabus AI' })).toBeInTheDocument()
    await waitFor(() => expect(within(work).queryByRole('heading', { name: 'Mentora' })).not.toBeInTheDocument())
    const category = screen.getByRole('combobox', { name: 'Category' })
    expect(category).toHaveValue('Data & AI')
    await user.selectOptions(category, 'Hardware')
    expect(screen.getByText('1 project')).toHaveAttribute('role', 'status')
    expect(screen.getByRole('button', { name: 'Hardware' })).toHaveAttribute('aria-pressed', 'true')
  })
})
