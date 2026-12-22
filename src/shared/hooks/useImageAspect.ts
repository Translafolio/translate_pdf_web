import { useEffect, useState } from 'react'

/** Height ÷ width of an image, or null until it is read. */
export const useImageAspect = (source: string | null) => {
  const [measured, setMeasured] = useState<{ source: string; aspect: number } | null>(null)
  useEffect(() => {
    if (!source) return
    let stopped = false
    const image = new Image()
    image.src = source
    image
      .decode()
      .then(() => {
        if (!stopped) setMeasured({ source, aspect: image.naturalHeight / image.naturalWidth })
      })
      .catch(() => undefined)
    return () => {
      stopped = true
    }
  }, [source])
  return measured?.source === source ? measured.aspect : null
}
