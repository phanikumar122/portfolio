import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ScrollBackdrop } from './ScrollBackdrop'

const mount = vi.hoisted(() => vi.fn())
const dispose = vi.hoisted(() => vi.fn())
vi.mock('./scrollBackdropScene', () => ({ mountScrollBackdrop: mount }))
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks() })

describe('scroll background', () => {
  it('keeps static contours without WebGL', () => {
    vi.stubGlobal('WebGL2RenderingContext', undefined)
    const { container } = render(<ScrollBackdrop enabled />)
    expect(container.querySelector('.site-background-still')).toBeVisible()
    expect(container.querySelector('canvas')).not.toBeVisible()
    expect(container.querySelector('.site-background')).toHaveAttribute('aria-hidden', 'true')
    expect(mount).not.toHaveBeenCalled()
  })

  it('disposes WebGL when motion is disabled and restores the still view', async () => {
    vi.stubGlobal('WebGL2RenderingContext', class {})
    mount.mockReturnValue(dispose)
    const { container, rerender, unmount } = render(<ScrollBackdrop enabled />)
    await act(async () => { await vi.dynamicImportSettled() })
    expect(container.querySelector('canvas')).toBeVisible()
    expect(container.querySelector('.site-background-still')).not.toBeVisible()
    rerender(<ScrollBackdrop enabled={false} />)
    expect(dispose).toHaveBeenCalledOnce()
    expect(container.querySelector('.site-background-still')).toBeVisible()
    expect(container.querySelector('canvas')).not.toBeVisible()
    rerender(<ScrollBackdrop enabled />)
    await act(async () => { await vi.dynamicImportSettled() })
    expect(mount).toHaveBeenCalledTimes(2)
    unmount()
    expect(dispose).toHaveBeenCalledTimes(2)
  })

  it('returns to static contours after context loss', async () => {
    vi.stubGlobal('WebGL2RenderingContext', class {})
    mount.mockReturnValue(dispose)
    const { container } = render(<ScrollBackdrop enabled />)
    await act(async () => { await vi.dynamicImportSettled() })
    act(mount.mock.calls[0][1] as () => void)
    expect(container.querySelector('.site-background-still')).toBeVisible()
    expect(container.querySelector('canvas')).not.toBeVisible()
  })
})
