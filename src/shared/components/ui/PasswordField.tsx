import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { UI_LABELS } from '../../constants/uiLabels'
import IconButton from './IconButton'
import TextField, { type TextFieldProps } from './TextField'

export type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'trailing'>

const PasswordField = (props: PasswordFieldProps) => {
  const [isVisible, setIsVisible] = useState(false)
  return (
    <TextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      trailing={
        <IconButton
          variant="ghost"
          size="sm"
          label={isVisible ? UI_LABELS.hidePassword : UI_LABELS.showPassword}
          aria-pressed={isVisible}
          icon={isVisible ? <EyeOff /> : <Eye />}
          onClick={() => setIsVisible((visible) => !visible)}
        />
      }
    />
  )
}

export default PasswordField
