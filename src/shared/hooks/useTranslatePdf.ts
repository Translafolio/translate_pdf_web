import { useNavigate } from '@tanstack/react-router'
import { useDroppedPdf } from '../stores/useDroppedPdf'

/** Opens the translate page with a PDF the user just dropped or chose. */
export const useTranslatePdf = () => {
  const navigate = useNavigate()
  const setFiles = useDroppedPdf((state) => state.setFiles)
  return (file: File | File[]) => {
    setFiles(Array.isArray(file) ? file : [file])
    void navigate({ to: '/translate' })
  }
}
