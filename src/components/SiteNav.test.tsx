import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { SiteNav } from './SiteNav'

afterEach(() => { vi.restoreAllMocks() })

it('marks the section just below the sticky header in a short viewport', () => {
  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(240)
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(2800)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function(this: HTMLElement) {
    if (this.matches('header.studio-nav')) return new DOMRect(0, 0, 1600, 96)
    return new DOMRect(0, this.id === 'work' ? 96 : -500, 1600, 596)
  })
  render(<><SiteNav /><main><section id="top" /><section id="work" /></main></>)
  const nav = screen.getByRole('navigation', { name: 'Main navigation' })
  expect(within(nav).getByRole('link', { name: 'Work' })).toHaveAttribute('aria-current', 'location')
})

it('tracks a wide screen and maps Background to About until the bottom of the page', async () => {
  vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(700)
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(2400)
  const offsets: Record<string, number> = { top: 0, work: 500, about: 1000, background: 1500, contact: 2050 }
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function(this: HTMLElement) {
    return new DOMRect(0, offsets[this.id] - window.scrollY, 1600, 500)
  })
  const scroll = vi.spyOn(window, 'scrollY', 'get').mockReturnValue(1300)
  const user = userEvent.setup()
  render(<><SiteNav /><main>{['top', 'work', 'about', 'background', 'contact'].map(id => <section key={id} id={id} />)}</main></>)
  await user.click(screen.getByRole('button', { name: 'Open navigation menu' }))
  const navigation = screen.getByRole('navigation', { name: 'Mobile navigation' })
  expect(within(navigation).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'location')
  expect(within(screen.getByRole('navigation', { name: 'Main navigation' })).getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'location')
  scroll.mockReturnValue(1700)
  fireEvent.scroll(window)
  await waitFor(() => expect(within(navigation).getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'location'))
  expect(within(navigation).getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current')
})

it('offers concise work, about, contact and résumé navigation', async () => {
  const user = userEvent.setup()
  render(<SiteNav />)
  await user.click(screen.getByRole('button', { name: 'Open navigation menu' }))
  const navigation = screen.getByRole('navigation', { name: 'Mobile navigation' })
  const destinations = [
    ['Work', '#work'],
    ['About', '#about'],
    ['Contact', '#contact'],
  ] as const
  destinations.forEach(([label, href]) => {
    expect(within(navigation).getByRole('link', { name: label })).toHaveAttribute('href', href)
  })
  expect(within(navigation).getByRole('button', { name: 'Résumé' })).toBeInTheDocument()
})
