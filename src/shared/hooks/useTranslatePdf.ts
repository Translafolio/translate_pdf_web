import { useNavigate } from '@tanstack/react-router'
import { useDroppedPdf } from '../stores/useDroppedPdf'

/** Opens the translate page with a PDF the user just dropped or chose. */
export const useTranslatePdf = () => {
  const navigate = useNavigate()
  const setFile = useDroppedPdf((state) => state.setFile)
  return (file: File) => {
    setFile(file)
    void navigate({ to: '/translate' })
  }
}
