import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Hero } from './Hero'

const scene = vi.hoisted(() => ({ setRunning: vi.fn(), rotate: vi.fn(), reset: vi.fn(), dispose: vi.fn() }))
const mount = vi.hoisted(() => vi.fn())
vi.mock('./heroKnotScene', () => ({ mountKnotScene: mount }))
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks() })

function enableWebGL() {
  vi.stubGlobal('WebGL2RenderingContext', class {})
  mount.mockReturnValue(scene)
}

describe('interactive iris hero', () => {
  it('keeps a still illustration and useful links without animation buttons', () => {
    vi.stubGlobal('WebGL2RenderingContext', undefined)
    const { container } = render(<Hero />)
    expect(screen.queryByRole('img', { name: 'Phani Kumar' })).not.toBeInTheDocument()
    expect(screen.getByRole('figure', { name: 'Interactive kinetic iris' })).toBeInTheDocument()
    expect(container.querySelector('.hero-knot-fallback')).toBeVisible()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: /Interfaces\. Systems\. Made to work\./ })).toBeVisible()
    expect(screen.getByRole('link', { name: 'Explore my work' })).toHaveAttribute('href', '#work')
    expect(mount).not.toHaveBeenCalled()
  })

  it('enables interaction and disposes the scene on unmount', async () => {
    enableWebGL()
    const { unmount } = render(<Hero />)
    await act(async () => { await vi.dynamicImportSettled() })
    expect(scene.setRunning).toHaveBeenLastCalledWith(true)
    expect(screen.getByText('Drag to rotate · A study in motion')).toBeVisible()
    expect(screen.queryByText(/scroll to unfold/i)).not.toBeInTheDocument()
    unmount()
    expect(scene.dispose).toHaveBeenCalledOnce()
  })

  it('supports keyboard rotation and Home reset without visible controls', async () => {
    enableWebGL()
    const user = userEvent.setup()
    render(<Hero />)
    await act(async () => { await vi.dynamicImportSettled() })
    const stage = screen.getByRole('group', { name: 'Rotate sculpture' })
    stage.focus()
    await user.keyboard('{ArrowRight}')
    expect(scene.rotate).toHaveBeenLastCalledWith(.2, 0)
    await user.keyboard('{Home}')
    expect(scene.reset).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('never starts motion with reduced motion enabled', async () => {
    enableWebGL()
    const preference = { matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }
    vi.stubGlobal('matchMedia', vi.fn(() => preference))
    render(<Hero />)
    await act(async () => { await vi.dynamicImportSettled() })
    expect(screen.getByText('Still view')).toBeInTheDocument()
    expect(scene.setRunning).toHaveBeenLastCalledWith(false)
    expect(scene.setRunning).not.toHaveBeenCalledWith(true)
    expect(screen.getByRole('group', { name: 'Rotate sculpture' })).toHaveAttribute('tabindex', '-1')
  })

  it('responds to live reduced-motion changes', async () => {
    enableWebGL()
    const listeners = new Set<() => void>()
    const preference = { matches: false, addEventListener: (_: string, listener: () => void) => listeners.add(listener), removeEventListener: (_: string, listener: () => void) => listeners.delete(listener) }
    vi.stubGlobal('matchMedia', vi.fn(() => preference))
    const { unmount } = render(<Hero />)
    await act(async () => { await vi.dynamicImportSettled() })
    act(() => { preference.matches = true; listeners.forEach(listener => listener()) })
    expect(scene.setRunning).toHaveBeenLastCalledWith(false)
    act(() => { preference.matches = false; listeners.forEach(listener => listener()) })
    expect(scene.setRunning).toHaveBeenLastCalledWith(true)
    unmount()
    expect(listeners.size).toBe(0)
  })

  it('falls back to the static drawing after WebGL context loss', async () => {
    enableWebGL()
    const { container } = render(<Hero />)
    await act(async () => { await vi.dynamicImportSettled() })
    const contextLost = mount.mock.calls[0][1] as () => void
    act(contextLost)
    expect(screen.getByText('Static view')).toBeInTheDocument()
    expect(container.querySelector('.hero-knot-fallback')).toBeVisible()
    expect(scene.setRunning).toHaveBeenLastCalledWith(false)
  })

  it('keeps page links usable if the scene cannot initialize', async () => {
    enableWebGL()
    mount.mockImplementationOnce(() => { throw new Error('No WebGL context') })
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    render(<Hero />)
    await act(async () => { await vi.dynamicImportSettled() })
    await waitFor(() => expect(screen.getByText('Static view')).toBeInTheDocument())
    fireEvent.click(screen.getByRole('link', { name: 'Explore my work' }))
    expect(screen.getByRole('link', { name: 'View résumé' })).toHaveAttribute('href', './resume.pdf')
    expect(warning).toHaveBeenCalled()
    warning.mockRestore()
  })
})
