export const TOOLS_COPY = {
  title: 'Tools',
  description: 'Translate, read and rework your PDFs.',
  preview: 'Preview',
  previewNote: 'Previews show how a tool will work. They return sample results until the server supports them.',
  open: 'Open',
  tools: [
    { id: 'translate', title: 'Translate a document', text: 'Keep the layout, change the language.', preview: false },
    { id: 'ocr', title: 'OCR', text: 'Extract text from scanned documents.', preview: true },
    { id: 'images', title: 'Images to PDF', text: 'Import, arrange and combine images.', preview: true },
    { id: 'pdf', title: 'PDF tools', text: 'Merge, split, compress and transform.', preview: true },
  ],
} as const
