import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { MountainLake } from './MountainLake'

it('presents the lake as a single keyboard-accessible control', () => {
  render(<MountainLake />)
  expect(screen.getByRole('img', { name: /fishing boat/i })).toHaveAttribute('loading', 'lazy')
  const slider = screen.getByRole('slider', { name: 'Sun position' })
  expect(slider).toHaveValue('70')
  expect(slider).toHaveAttribute('aria-valuetext', '40% right of center')
})

it.each([
  [0, '20%', '100% left of center'],
  [50, '50%', 'Center'],
  [100, '80%', '100% right of center'],
])('keeps the reflection under the sun at position %i', (value, left, text) => {
  const { container } = render(<MountainLake />)
  const slider = screen.getByRole('slider')
  fireEvent.change(slider, { target: { value } })
  expect(slider).toHaveAttribute('aria-valuetext', text)
  expect(container.querySelector('.lake-light')).toHaveStyle({ left })
  expect(container.querySelector('.lake-reflection')).toHaveStyle({ left })
})
