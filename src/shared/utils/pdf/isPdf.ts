const PDF_EXTENSION = /\.pdf$/i

export const PDF_TYPE = 'application/pdf'

/** Whether a chosen file calls itself a PDF. The server checks what is in it. */
export const isPdf = (file: File) => file.type === PDF_TYPE || PDF_EXTENSION.test(file.name)
