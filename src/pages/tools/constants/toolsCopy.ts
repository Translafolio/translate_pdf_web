export const TOOLS_COPY = {
  title: 'Tools',
  description: 'Translate, read and rework your PDFs.',
  open: 'Open',
  tools: [
    { id: 'translate', title: 'Translate a document', text: 'Keep the layout, change the language.' },
    { id: 'ocr', title: 'OCR', text: 'Extract text from scanned documents.' },
    { id: 'images', title: 'Images to PDF', text: 'Import, arrange and combine images.' },
    { id: 'pdf', title: 'PDF tools', text: 'Merge, split, compress and transform.' },
  ],
} as const
