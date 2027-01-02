import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ImageList } from '@/pages/tools/images-to-pdf/hooks/useImageList'
import { IMAGES_COPY } from '@/pages/tools/images-to-pdf/constants/imagesCopy'
import ImagesToPdfPage from '@/pages/tools/images-to-pdf/ImagesToPdfPage'
import { createPdfFromImages } from '@/shared/utils/tools/createPdfFromImages'
import { renderPage } from '@support/renderPage'

type Seen = {
  list: ImageList
  preview: { list: ImageList; setup: Record<string, string> }
  settings: { setup: Record<string, string>; defaultName: string; onChange: (setup: Record<string, string>) => void }
  actions: {
    state: { status: string; file?: File; error?: unknown }
    imageCount: number
    onCreate: (translate: boolean) => void
    onCancel: () => void
  }
  result: { file: File; onUsed: () => void } | null
  guard: { isAsking: boolean }
}

const { seen, translate } = vi.hoisted(() => ({ seen: {} as Seen, translate: vi.fn() }))

vi.mock('@/pages/tools/images-to-pdf/components/ImageListPanel', () => ({
  default: (props: { list: Seen['list'] }) => {
    seen.list = props.list
    return 'images-panel'
  },
}))
vi.mock('@/pages/tools/images-to-pdf/components/PagePreview', () => ({
  default: (props: Seen['preview']) => {
    seen.preview = props
    return 'page-preview'
  },
}))
vi.mock('@/pages/tools/images-to-pdf/components/PageSettings', () => ({
  default: (props: Seen['settings']) => {
    seen.settings = props
    return 'page-settings'
  },
}))
vi.mock('@/pages/tools/images-to-pdf/components/CreateActions', () => ({
  default: (props: Seen['actions']) => {
    seen.actions = props
    return 'create-actions'
  },
}))
vi.mock('@/pages/tools/components/ToolResult', () => ({
  default: (props: { file: File; onUsed: () => void; children: unknown }) => {
    seen.result = props
    return props.children
  },
}))
vi.mock('@/pages/tools/components/DiscardDialog', () => ({
  default: (props: { guard: Seen['guard'] }) => {
    seen.guard = props.guard
    return null
  },
}))
vi.mock('@/shared/hooks/useTranslatePdf', () => ({ useTranslatePdf: () => translate }))
vi.mock('@/shared/utils/tools/createPdfFromImages', () => ({ createPdfFromImages: vi.fn() }))

const make = vi.mocked(createPdfFromImages)
const png = (name: string) => new File(['x'], name, { type: 'image/png' })
const blob = () => new Blob(['pdf'], { type: 'application/pdf' })
const show = () => renderPage(<ImagesToPdfPage />, { path: '/tools/images-to-pdf' })
const addImages = (...names: string[]) => act(() => seen.list.add(names.map(png)))
const create = (thenTranslate: boolean) => act(async () => seen.actions.onCreate(thenTranslate))
const back = () => screen.getByRole('button', { name: IMAGES_COPY.back })

beforeEach(() => {
  seen.result = null
  let counter = 0
  vi.spyOn(crypto, 'randomUUID').mockImplementation(
    () => `id-${++counter}` as `${string}-${string}-${string}-${string}-${string}`,
  )
})
afterEach(() => {
  vi.clearAllMocks()
  vi.restoreAllMocks()
})

describe('ImagesToPdfPage', () => {
  it('has a title, and the panels for the images, the page and its setup', async () => {
    await show()
    expect(screen.getByRole('heading', { level: 1, name: IMAGES_COPY.title })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: IMAGES_COPY.settings })).toBeInTheDocument()
    for (const text of ['images-panel', 'page-preview', 'page-settings', 'create-actions'])
      expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('starts empty, on an A4 page, with the default name', async () => {
    await show()
    expect(seen.list.items).toEqual([])
    expect(seen.actions).toMatchObject({ state: { status: 'idle' }, imageCount: 0 })
    expect(seen.settings.setup).toEqual({ size: 'a4', orientation: 'portrait', margin: 'small', name: '' })
    expect(seen.settings.defaultName).toBe('images.pdf')
    expect(seen.preview.setup).toBe(seen.settings.setup)
    expect(seen.preview.list).toBe(seen.list)
  })

  it('names the PDF after the first image', async () => {
    await show()
    addImages('holiday.png', 'b.png')
    expect(seen.settings.defaultName).toBe('holiday.pdf')
    expect(seen.actions.imageCount).toBe(2)
  })

  it('takes the changes of the setup', async () => {
    await show()
    act(() => seen.settings.onChange({ ...seen.settings.setup, orientation: 'landscape' }))
    expect(seen.settings.setup.orientation).toBe('landscape')
    expect(seen.preview.setup.orientation).toBe('landscape')
  })

  it('creates the PDF with the images turned at most a full turn, and the setup', async () => {
    make.mockResolvedValue(blob())
    await show()
    addImages('a.png', 'b.png')
    for (let turn = 0; turn < 5; turn += 1) act(() => seen.list.rotate('id-1'))
    act(() =>
      seen.settings.onChange({ ...seen.settings.setup, size: 'letter', orientation: 'landscape', margin: 'large' }),
    )
    await create(false)
    expect(make).toHaveBeenCalledWith(
      [
        { file: expect.objectContaining({ name: 'a.png' }), quarterTurns: 1 },
        { file: expect.objectContaining({ name: 'b.png' }), quarterTurns: 0 },
      ],
      { page_size: 'letter', orientation: 'landscape', margin: 'large' },
      expect.any(AbortSignal),
      expect.any(Function),
    )
  })

  it('gives the PDF the name that was typed, made safe', async () => {
    make.mockResolvedValue(blob())
    await show()
    addImages('a.png')
    act(() => seen.settings.onChange({ ...seen.settings.setup, name: 'My/album' }))
    await create(false)
    expect(seen.result?.file.name).toBe('My album.pdf')
    expect(seen.result?.file.type).toBe('application/pdf')
  })

  it('gives the PDF the default name when the typed one is blank', async () => {
    make.mockResolvedValue(blob())
    await show()
    addImages('holiday.png')
    act(() => seen.settings.onChange({ ...seen.settings.setup, name: '   ' }))
    await create(false)
    expect(seen.result?.file.name).toBe('holiday.pdf')
  })

  it('shows the result instead of the images, with a way back', async () => {
    make.mockResolvedValue(blob())
    await show()
    addImages('a.png')
    await create(false)
    expect(screen.queryByText('images-panel')).not.toBeInTheDocument()
    expect(screen.queryByText('create-actions')).not.toBeInTheDocument()
    expect(seen.result?.file.name).toBe('a.pdf')
    expect(back()).toBeInTheDocument()
  })

  it('sends the PDF to translate, and shows it too', async () => {
    make.mockResolvedValue(blob())
    await show()
    addImages('a.png')
    await create(true)
    expect(translate).toHaveBeenCalledWith(expect.objectContaining({ name: 'a.pdf' }))
    expect(seen.result?.file.name).toBe('a.pdf')
  })

  it('does not translate when only creating', async () => {
    make.mockResolvedValue(blob())
    await show()
    addImages('a.png')
    await create(false)
    expect(translate).not.toHaveBeenCalled()
  })

  it('shows the running request, and does not let the panels be used', async () => {
    make.mockReturnValue(new Promise(() => undefined))
    await show()
    addImages('a.png')
    await create(false)
    expect(seen.actions.state.status).toBe('running')
    for (const text of ['images-panel', 'page-preview', 'page-settings'])
      expect(screen.getByText(text).closest('[inert]')).not.toBeNull()
  })

  it('lets the panels be used when nothing is running', async () => {
    await show()
    for (const text of ['images-panel', 'page-preview', 'page-settings'])
      expect(screen.getByText(text).closest('[inert]')).toBeNull()
  })

  it('passes the progress of the upload on', async () => {
    let report: (upload: { loaded: number; total: number }) => void = () => undefined
    make.mockImplementation((_images, _options, _signal, onProgress) => {
      report = onProgress as typeof report
      return new Promise(() => undefined)
    })
    await show()
    addImages('a.png')
    await create(false)
    act(() => report({ loaded: 25, total: 100 }))
    expect(seen.actions.state).toEqual({ status: 'running', upload: { loaded: 25, total: 100 } })
  })

  it('cancels a running request', async () => {
    let signal: AbortSignal | undefined
    make.mockImplementation((_images, _options, given) => {
      signal = given
      return new Promise(() => undefined)
    })
    await show()
    addImages('a.png')
    await create(false)
    act(() => seen.actions.onCancel())
    expect(signal?.aborted).toBe(true)
    expect(seen.actions.state.status).toBe('idle')
  })

  it('says it failed, does not translate, and lets it be tried again', async () => {
    const error = new Error('offline')
    make.mockRejectedValueOnce(error).mockResolvedValue(blob())
    await show()
    addImages('a.png')
    await create(true)
    expect(seen.actions.state).toEqual({ status: 'failed', error })
    expect(translate).not.toHaveBeenCalled()
    await create(false)
    expect(seen.result?.file.name).toBe('a.pdf')
  })

  describe('going back from the result', () => {
    const makeResult = async () => {
      make.mockResolvedValue(blob())
      const rendered = await show()
      addImages('a.png')
      await create(false)
      return rendered
    }

    it('asks first, since nobody used the PDF', async () => {
      await makeResult()
      await userEvent.click(back())
      expect(seen.guard.isAsking).toBe(true)
      expect(seen.result).not.toBeNull()
      expect(screen.queryByText('images-panel')).not.toBeInTheDocument()
    })

    it('goes back to the images once agreed to discard it', async () => {
      await makeResult()
      await userEvent.click(back())
      act(() => (seen.guard as unknown as { discard: () => void }).discard())
      await waitFor(() => expect(screen.getByText('images-panel')).toBeInTheDocument())
      expect(seen.list.items).toHaveLength(1)
    })

    it('goes back at once once the PDF was used', async () => {
      await makeResult()
      act(() => seen.result?.onUsed())
      await userEvent.click(back())
      expect(seen.guard.isAsking).toBe(false)
      expect(screen.getByText('images-panel')).toBeInTheDocument()
    })

    it('goes back at once when it was sent to translate', async () => {
      make.mockResolvedValue(blob())
      await show()
      addImages('a.png')
      await create(true)
      await userEvent.click(back())
      expect(seen.guard.isAsking).toBe(false)
      expect(screen.getByText('images-panel')).toBeInTheDocument()
    })
  })
})
