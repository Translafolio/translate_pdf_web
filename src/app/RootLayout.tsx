import { Outlet } from '@tanstack/react-router'
import { TooltipProvider } from '../shared/components/ui/Tooltip'

const RootLayout = () => (
  <TooltipProvider>
    <Outlet />
  </TooltipProvider>
)

export default RootLayout
