export type ServerSentEvent = {
  id: string | null
  event: string
  data: string
}

const LINE_BREAK = /\r\n|\r|\n/

const parseBlock = (block: string): ServerSentEvent | null => {
  let id: string | null = null
  let event = 'message'
  const data: string[] = []
  for (const line of block.split(LINE_BREAK)) {
    if (line === '' || line.startsWith(':')) continue
    const colon = line.indexOf(':')
    const field = colon === -1 ? line : line.slice(0, colon)
    const value = colon === -1 ? '' : line.slice(colon + 1).replace(/^ /, '')
    if (field === 'id') id = value
    else if (field === 'event') event = value
    else if (field === 'data') data.push(value)
  }
  return data.length > 0 ? { id, event, data: data.join('\n') } : null
}

const BLOCK_END = /\r\n\r\n|\r\r|\n\n/

/**
 * Reads a `text/event-stream` body. `EventSource` can't send an Authorization
 * header, so the stream is fetched and parsed here (PLAN.md §5.2).
 */
export async function* readServerSentEvents(
  body: ReadableStream<Uint8Array>,
  /** Called for every chunk received, keep-alive comments included. */
  onChunk?: () => void,
): AsyncGenerator<ServerSentEvent> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) return
      onChunk?.()
      buffer += decoder.decode(value, { stream: true })
      let match = BLOCK_END.exec(buffer)
      while (match) {
        const message = parseBlock(buffer.slice(0, match.index))
        buffer = buffer.slice(match.index + match[0].length)
        if (message) yield message
        match = BLOCK_END.exec(buffer)
      }
    }
  } finally {
    // Closes the connection when the caller stops reading early.
    await reader.cancel().catch(() => undefined)
  }
}
