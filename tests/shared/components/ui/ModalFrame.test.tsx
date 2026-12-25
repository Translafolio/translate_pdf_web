import * as RadixDialog from '@radix-ui/react-dialog'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import ModalFrame, { type ModalFrameProps } from '@/shared/components/ui/ModalFrame'
import { UI_LABELS } from '@/shared/constants/uiLabels'

/** The frame is the inside of a Radix dialog, so it needs one around it. */
const inDialog = (props: Partial<ModalFrameProps> & { children?: ReactNode } = {}) =>
  render(
    <RadixDialog.Root open>
      <RadixDialog.Portal>
        <RadixDialog.Content aria-describedby={undefined}>
          <ModalFrame title="Rename" {...props}>
            {props.children ?? <p>Body</p>}
          </ModalFrame>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>,
  )

describe('ModalFrame', () => {
  it('shows a title, a close button and the body', () => {
    inDialog()
    expect(screen.getByRole('heading', { name: 'Rename' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: UI_LABELS.close })).toBeInTheDocument()
    expect(screen.getByText('Body')).toBeInTheDocument()
    expect(screen.queryByRole('contentinfo')).not.toBeInTheDocument()
  })

  it('adds a description and a footer when it has them', () => {
    inDialog({ description: 'Pick a new name.', footer: <button>Save</button> })
    expect(screen.getByText('Pick a new name.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })
})
