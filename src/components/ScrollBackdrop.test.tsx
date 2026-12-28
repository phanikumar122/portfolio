import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import App from '../App'

const dispose = vi.hoisted(() => vi.fn())
const mount = vi.hoisted(() => vi.fn(() => dispose))
vi.mock('./pageScrollMotion', () => ({ mountPageScrollMotion: mount }))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

it('keeps the page contours decorative and out of the keyboard order', () => {
  const { container } = render(<App />)
  const backdrop = container.querySelector('.site-background')
  expect(backdrop).toHaveAttribute('aria-hidden', 'true')
  expect(backdrop?.querySelectorAll('svg[focusable=false]')).toHaveLength(2)
})

it('pauses and resumes motion without removing the sun control or changing its value', async () => {
  const user = userEvent.setup()
  const { container, unmount } = render(<App />)
  // Motion loads during idle time (or after a timer), before its dynamic import begins.
  await waitFor(() => expect(mount).toHaveBeenCalledOnce())
  const slider = screen.getByRole('slider')
  await user.click(screen.getByRole('button', { name: 'Pause landscape motion' }))
  expect(container.firstElementChild).toHaveAttribute('data-motion', 'off')
  expect(dispose).toHaveBeenCalledOnce()
  expect(slider).toBeEnabled()
  await user.click(screen.getByRole('button', { name: 'Resume landscape motion' }))
  await waitFor(() => expect(mount).toHaveBeenCalledTimes(2))
  expect(slider).toHaveValue('70')
  unmount()
  expect(dispose).toHaveBeenCalledTimes(2)
})

it('respects initial and live changes to reduced motion', async () => {
  const listeners = new Set<() => void>()
  const preference = {
    matches: true,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }
  vi.stubGlobal('matchMedia', () => preference)
  const { unmount } = render(<App />)
  await act(async () => { await vi.dynamicImportSettled() })
  expect(screen.queryByRole('button', { name: /landscape motion/i })).not.toBeInTheDocument()
  expect(mount).not.toHaveBeenCalled()
  act(() => { preference.matches = false; listeners.forEach(listener => listener()) })
  await waitFor(() => expect(mount).toHaveBeenCalledOnce())
  act(() => { preference.matches = true; listeners.forEach(listener => listener()) })
  expect(dispose).toHaveBeenCalledOnce()
  expect(screen.getByRole('slider')).toBeEnabled()
  unmount()
  expect(listeners.size).toBe(0)
})
