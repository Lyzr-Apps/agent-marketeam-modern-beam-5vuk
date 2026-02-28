'use client'

import { FiEdit3, FiClock, FiMenu, FiX } from 'react-icons/fi'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

interface SidebarProps {
  currentView: 'studio' | 'history'
  onViewChange: (view: 'studio' | 'history') => void
  mobileOpen: boolean
  onMobileToggle: () => void
}

export default function Sidebar({ currentView, onViewChange, mobileOpen, onMobileToggle }: SidebarProps) {
  const navItems = [
    { id: 'studio' as const, label: 'Content Studio', icon: FiEdit3 },
    { id: 'history' as const, label: 'Content History', icon: FiClock },
  ]

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={onMobileToggle}
      >
        {mobileOpen ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
      </Button>

      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={onMobileToggle}
        />
      )}

      <aside
        className={`fixed top-0 left-0 z-40 h-full w-[260px] backdrop-blur-[16px] bg-white/75 border-r border-white/[0.18] shadow-md transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <FiEdit3 className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-foreground leading-tight">Marketing</h1>
              <p className="text-xs text-muted-foreground leading-tight">Command Center</p>
            </div>
          </div>
        </div>

        <Separator className="mx-4 w-auto" />

        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = currentView === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  onViewChange(item.id)
                  onMobileToggle()
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary text-primary-foreground shadow-md' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="absolute bottom-6 left-4 right-4">
          <div className="backdrop-blur-[16px] bg-white/60 border border-white/[0.18] rounded-xl p-4">
            <p className="text-xs text-muted-foreground leading-relaxed">Powered by AI agents for content creation and SEO optimization.</p>
          </div>
        </div>
      </aside>
    </>
  )
}
