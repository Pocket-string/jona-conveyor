'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { setActiveWorkspaceId } from '@/lib/workspace-context'

// ============================================
// Helpers internos
// ============================================

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

/**
 * Crea un workspace personal para un usuario recién registrado.
 * Usa el service client para bypassear RLS (el usuario aún no tiene sesión confirmada).
 */
async function createPersonalWorkspace(
  userId: string,
  fullName: string | null
): Promise<void> {
  const service = createServiceClient()

  const workspaceName = fullName ? `${fullName}'s Workspace` : 'Mi Workspace'
  // Garantizar slug único añadiendo los primeros 6 chars del userId
  const baseSlug = generateSlug(workspaceName)
  const slug = `${baseSlug}-${userId.slice(0, 6)}`

  const { data: workspace, error: wsError } = await service
    .from('workspaces')
    .insert({ name: workspaceName, slug })
    .select('id')
    .single()

  if (wsError || !workspace) {
    // No lanzar: el usuario ya fue creado; el workspace puede crearse luego.
    console.error('[signup] Error al crear workspace personal:', wsError?.message)
    return
  }

  const { error: memberError } = await service
    .from('workspace_members')
    .insert({ workspace_id: workspace.id, user_id: userId, role: 'owner' })

  if (memberError) {
    console.error('[signup] Error al agregar owner al workspace:', memberError.message)
    return
  }

  await setActiveWorkspaceId(workspace.id)
}

export async function login(formData: FormData) {
  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = (formData.get('full_name') as string | null)?.trim() || null

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  })

  if (error) {
    return { error: error.message }
  }

  // Crear workspace personal automáticamente después del registro
  if (data.user) {
    await createPersonalWorkspace(data.user.id, fullName)
  }

  revalidatePath('/', 'layout')
  redirect('/check-email')
}

export async function signout() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get('email') as string

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/update-password`,
  })

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient()
  const password = formData.get('password') as string

  const { error } = await supabase.auth.updateUser({ password })

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: formData.get('full_name') as string,
      updated_at: new Date().toISOString(),
    })
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  return { success: true }
}
