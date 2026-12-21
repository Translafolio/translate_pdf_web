import { Outlet } from '@tanstack/react-router'
import { TooltipProvider } from '../shared/components/ui/Tooltip'
import SessionSync from './SessionSync'

const RootLayout = () => (
  <TooltipProvider>
    <SessionSync />
    <Outlet />
  </TooltipProvider>
)

export default RootLayout
