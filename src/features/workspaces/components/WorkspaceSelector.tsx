'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { WorkspaceWithRole } from '@/types/database'

interface WorkspaceSelectorProps {
  activeWorkspaceId: string | null
}

export function WorkspaceSelector({ activeWorkspaceId }: WorkspaceSelectorProps) {
  const [workspaces, setWorkspaces] = useState<WorkspaceWithRole[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0]

  useEffect(() => {
    const fetchWorkspaces = async () => {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { data } = await supabase
        .from('workspace_members')
        .select('role, workspaces(id, name, slug, created_at, updated_at)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })

      if (data) {
        const mapped: WorkspaceWithRole[] = data
          .filter((row) => row.workspaces !== null)
          .map((row) => {
            const ws = row.workspaces as unknown as {
              id: string
              name: string
              slug: string
              created_at: string
              updated_at: string
            }
            return { ...ws, role: row.role as WorkspaceWithRole['role'] }
          })
        setWorkspaces(mapped)
      }
      setIsLoading(false)
    }

    fetchWorkspaces()
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSwitch = async (workspaceId: string) => {
    setIsOpen(false)
    // Import dynamically to avoid bundling server action in client
    const { switchWorkspace } = await import('@/actions/workspaces')
    await switchWorkspace(workspaceId)
    window.location.reload()
  }

  if (isLoading) {
    return (
      <div className="px-4 py-3">
        <div className="h-10 bg-white/10 rounded-xl animate-pulse" />
      </div>
    )
  }

  if (workspaces.length === 0) return null

  return (
    <div ref={dropdownRef} className="relative px-4 py-3 border-b border-white/10">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/10 transition-all duration-200"
      >
        <div className="w-8 h-8 bg-secondary-500/30 rounded-lg flex items-center justify-center text-sm font-bold">
          {activeWorkspace?.name.slice(0, 1).toUpperCase() ?? '?'}
        </div>
        <div className="flex-1 min-w-0 text-left">
          <p className="text-sm font-medium truncate text-white">
            {activeWorkspace?.name ?? 'Sin workspace'}
          </p>
          <p className="text-[10px] text-white/50">{activeWorkspace?.role ?? ''}</p>
        </div>
        <ChevronIcon className={`w-4 h-4 text-white/50 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && workspaces.length > 1 && (
        <div className="absolute left-4 right-4 top-full mt-1 bg-primary-600 rounded-xl shadow-lg border border-white/10 z-50 overflow-hidden">
          {workspaces
            .filter((w) => w.id !== activeWorkspace?.id)
            .map((ws) => (
              <button
                key={ws.id}
                onClick={() => handleSwitch(ws.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-white/10 transition-all"
              >
                <div className="w-7 h-7 bg-secondary-500/20 rounded-lg flex items-center justify-center text-xs font-bold text-white/80">
                  {ws.name.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="text-sm text-white/90 truncate">{ws.name}</p>
                  <p className="text-[10px] text-white/40">{ws.role}</p>
                </div>
              </button>
            ))}
        </div>
      )}
    </div>
  )
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  )
}
