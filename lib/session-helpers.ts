import { createServerClient } from './supabase-server'
import type { User } from '@supabase/supabase-js'

/**
 * Gets the current authenticated user from the session
 * Returns null if no user is authenticated
 */
export const getUser = async (): Promise<User | null> => {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}

/**
 * Gets the workspace ID from the user's session
 * Checks if user is a workspace owner or member
 * Returns the first workspace ID found, or null if none
 */
export const getWorkspaceIdFromSession = async (): Promise<string | null> => {
  const user = await getUser()
  if (!user) {
    return null
  }

  const supabase = await createServerClient()

  // First, check if user owns any workspaces
  const { data: ownedWorkspace } = await supabase
    .from('workspaces')
    .select('id')
    .eq('owner', user.id)
    .limit(1)
    .maybeSingle()

  if (ownedWorkspace) {
    return ownedWorkspace.id
  }

  // If not owner, check if user is a member of any workspace
  const { data: memberWorkspace } = await supabase
    .from('users_workspaces')
    .select('workspace_id')
    .eq('user_id', user.id)
    .limit(1)
    .maybeSingle()

  return memberWorkspace?.workspace_id || null
}

/**
 * Gets all workspace IDs the user has access to (as owner or member)
 */
export const getUserWorkspaceIds = async (): Promise<string[]> => {
  const user = await getUser()
  if (!user) {
    return []
  }

  const supabase = await createServerClient()

  // Get owned workspaces
  const { data: ownedWorkspaces } = await supabase
    .from('workspaces')
    .select('id')
    .eq('owner', user.id)

  // Get member workspaces
  const { data: memberWorkspaces } = await supabase
    .from('users_workspaces')
    .select('workspace_id')
    .eq('user_id', user.id)

  const workspaceIds = new Set<string>()

  ownedWorkspaces?.forEach((w) => workspaceIds.add(w.id))
  memberWorkspaces?.forEach((w) => workspaceIds.add(w.workspace_id))

  return Array.from(workspaceIds)
}

/**
 * Checks if the user is the owner of a specific workspace
 */
export const isWorkspaceOwner = async (
  workspaceId: string
): Promise<boolean> => {
  const user = await getUser()
  if (!user) {
    return false
  }

  const supabase = await createServerClient()
  const { data } = await supabase
    .from('workspaces')
    .select('owner')
    .eq('id', workspaceId)
    .eq('owner', user.id)
    .maybeSingle()

  return !!data
}

/**
 * Checks if the user has access to a specific workspace (as owner or member)
 */
export const hasWorkspaceAccess = async (
  workspaceId: string
): Promise<boolean> => {
  const user = await getUser()
  if (!user) {
    return false
  }

  const supabase = await createServerClient()

  // Check if owner
  const { data: workspace } = await supabase
    .from('workspaces')
    .select('owner')
    .eq('id', workspaceId)
    .single()

  if (workspace?.owner === user.id) {
    return true
  }

  // Check if member
  const { data: membership } = await supabase
    .from('users_workspaces')
    .select('workspace_id')
    .eq('workspace_id', workspaceId)
    .eq('user_id', user.id)
    .single()

  return !!membership
}

