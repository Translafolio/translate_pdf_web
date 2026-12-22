const PDF_TYPE = 'application/pdf'
const PDF_EXTENSION = /\.pdf$/i

/** Whether a chosen file says it is a PDF. The API checks what is in it. */
export const isPdf = (file: File) => file.type === PDF_TYPE || PDF_EXTENSION.test(file.name)
