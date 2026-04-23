'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { setActiveWorkspaceId } from '@/lib/workspace-context'
import type { WorkspaceWithRole } from '@/types/database'

// ============================================
// Schemas de validación
// ============================================

const createWorkspaceSchema = z.object({
  name: z
    .string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(80, 'El nombre no puede superar los 80 caracteres')
    .trim(),
})

// ============================================
// Helpers internos
// ============================================

/**
 * Genera un slug URL-seguro a partir de un nombre.
 * Ejemplo: "Mi Empresa S.A." → "mi-empresa-sa"
 */
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quitar tildes
    .replace(/[^a-z0-9\s-]/g, '')    // solo letras, números, espacios y guiones
    .trim()
    .replace(/\s+/g, '-')            // espacios → guiones
    .replace(/-+/g, '-')             // guiones múltiples → uno solo
    .replace(/^-|-$/g, '')           // quitar guiones al inicio/fin
}

// ============================================
// createWorkspace
// ============================================

type CreateWorkspaceResult =
  | { data: { id: string; name: string; slug: string }; error?: never }
  | { data?: never; error: string | Record<string, string[]> }

export async function createWorkspace(
  formData: FormData
): Promise<CreateWorkspaceResult> {
  // 1. Auth
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'No autorizado' }
  }

  // 2. Validate
  const parsed = createWorkspaceSchema.safeParse({
    name: formData.get('name'),
  })

  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors as Record<string, string[]> }
  }

  const { name } = parsed.data
  const slug = generateSlug(name)

  // 3. Execute — INSERT workspace + INSERT workspace_member como owner
  const { data: workspace, error: workspaceError } = await supabase
    .from('workspaces')
    .insert({ name, slug })
    .select('id, name, slug')
    .single()

  if (workspaceError) {
    if (workspaceError.code === '23505') {
      return { error: 'Ya existe un workspace con ese nombre. Elige uno diferente.' }
    }
    return { error: workspaceError.message }
  }

  const { error: memberError } = await supabase
    .from('workspace_members')
    .insert({
      workspace_id: workspace.id,
      user_id: user.id,
      role: 'owner',
    })

  if (memberError) {
    return { error: memberError.message }
  }

  // 4. Side effects
  await setActiveWorkspaceId(workspace.id)
  revalidatePath('/', 'layout')

  return { data: workspace }
}

// ============================================
// getUserWorkspaces
// ============================================

type GetUserWorkspacesResult =
  | { data: WorkspaceWithRole[]; error?: never }
  | { data?: never; error: string }

export async function getUserWorkspaces(): Promise<GetUserWorkspacesResult> {
  // 1. Auth
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'No autorizado' }
  }

  // 2. Execute — workspaces donde el usuario es miembro
  const { data, error } = await supabase
    .from('workspace_members')
    .select('role, workspaces(id, name, slug, created_at, updated_at)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  if (error) {
    return { error: error.message }
  }

  // Aplanar la respuesta al tipo WorkspaceWithRole
  const workspaces: WorkspaceWithRole[] = (data ?? [])
    .filter((row) => row.workspaces !== null)
    .map((row) => {
      const ws = row.workspaces as unknown as {
        id: string
        name: string
        slug: string
        created_at: string
        updated_at: string
      }
      return {
        id: ws.id,
        name: ws.name,
        slug: ws.slug,
        created_at: ws.created_at,
        updated_at: ws.updated_at,
        role: row.role as WorkspaceWithRole['role'],
      }
    })

  return { data: workspaces }
}

// ============================================
// switchWorkspace
// ============================================

type SwitchWorkspaceResult =
  | { success: true; error?: never }
  | { success?: never; error: string }

export async function switchWorkspace(
  workspaceId: string
): Promise<SwitchWorkspaceResult> {
  // 1. Auth
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'No autorizado' }
  }

  // 2. Validate — confirmar que el usuario pertenece al workspace solicitado
  const { data: membership, error: memberError } = await supabase
    .from('workspace_members')
    .select('workspace_id')
    .eq('workspace_id', workspaceId)
    .eq('user_id', user.id)
    .maybeSingle()

  if (memberError) {
    return { error: memberError.message }
  }

  if (!membership) {
    return { error: 'No tienes acceso a ese workspace' }
  }

  // 3. Execute — actualizar cookie de workspace activo
  await setActiveWorkspaceId(workspaceId)

  // 4. Side effects
  revalidatePath('/', 'layout')

  return { success: true }
}
