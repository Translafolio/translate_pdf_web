import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useChangePassword } from '@/pages/settings/account/hooks/useChangePassword'
import { apiFailed, apiOk, createQueryWrapper, spyApi } from '@support/queryWrapper'

const values = { currentPassword: 'old', newPassword: 'new-long-password', confirmPassword: 'new-long-password' }

describe('useChangePassword', () => {
  it('sends the current and the new password', async () => {
    const put = spyApi('PUT').mockReturnValue(apiOk(undefined))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useChangePassword(), { wrapper })
    await act(() => result.current.mutateAsync(values))
    expect(put).toHaveBeenCalledWith('/users/me/password', { body: { current_password: 'old', new_password: 'new-long-password' } })
  })

  it('reports a wrong password', async () => {
    spyApi('PUT').mockReturnValue(apiFailed(401, 'invalid_login'))
    const { wrapper } = createQueryWrapper()
    const { result } = renderHook(() => useChangePassword(), { wrapper })
    act(() => result.current.mutate(values))
    await waitFor(() => expect(result.current.error).toMatchObject({ code: 'invalid_login' }))
  })
})
