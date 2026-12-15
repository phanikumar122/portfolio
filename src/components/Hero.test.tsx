import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Hero } from './Hero'

it('keeps the introduction and links separate from the decorative landscape', () => {
  const { container } = render(<Hero />)
  expect(screen.getByRole('heading', { level: 1, name: 'Phani Kumar' })).toBeVisible()
  expect(screen.getAllByRole('link')).toHaveLength(4)
  expect(screen.getByRole('link', { name: 'View selected work' })).toHaveAttribute('href', '#work')
  expect(screen.queryByRole('button')).not.toBeInTheDocument()
  const scene = container.querySelector('.hero-landscape')
  expect(scene).toHaveAttribute('aria-hidden', 'true')
  expect(scene?.querySelector('picture img')).toHaveAttribute('alt', '')
  expect(scene?.querySelector('.flock')).toBeInTheDocument()
  expect(scene?.querySelector('.mist')).toBeInTheDocument()
})
