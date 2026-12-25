import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useDroppedPdf } from '@/shared/stores/useDroppedPdf'
import { useJobs } from '@/shared/stores/useJobs'
import { useTranslatePdf } from '@/shared/hooks/useTranslatePdf'

const navigate = vi.fn()

vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigate }))

beforeEach(() => {
  useJobs.getState().reset()
  navigate.mockReset()
})

describe('useTranslatePdf', () => {
  it('keeps the dropped PDF and opens the translate page', () => {
    const { result } = renderHook(() => useTranslatePdf())
    const file = new File(['x'], 'a.pdf')
    act(() => result.current(file))
    expect(useDroppedPdf.getState().file).toBe(file)
    expect(navigate).toHaveBeenCalledWith({ to: '/translate' })
  })
})
