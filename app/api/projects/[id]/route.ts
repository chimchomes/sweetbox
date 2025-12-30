// app/api/projects/[id]/route.ts
import { NextRequest } from 'next/server'
import { jsonResponse, errorResponse } from '@/lib/http'
import { getAuthenticatedUserId, getAuthenticatedSupabase } from '@/lib/auth'

// GET /api/projects/[id]
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const projectId = params.id
    const supabase = await getAuthenticatedSupabase(req)

    const { data, error } = await supabase
      .from('projects')
      .select('project_id, project_name, app_goal, audience, default_route')
      .eq('project_id', projectId)
      .eq('user_id', userId)
      .single()

    if (error || !data) {
      return errorResponse('Project not found', 404)
    }

    return jsonResponse({ project: data })
  } catch (err: any) {
    console.error('GET /api/projects/[id] fatal:', err)
    return errorResponse('Internal Server Error', 500)
  }
}

// PUT /api/projects/[id]
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const projectId = params.id
    const body = await req.json().catch(() => ({}))
    const { project_name, app_goal, audience, default_route } = body

    const supabase = await getAuthenticatedSupabase(req)

    const updateData: any = {}
    if (project_name !== undefined) updateData.project_name = project_name.toString().trim()
    if (app_goal !== undefined) updateData.app_goal = app_goal ? app_goal.toString().trim() : null
    if (audience !== undefined) updateData.audience = audience ? audience.toString().trim() : null
    if (default_route !== undefined) updateData.default_route = default_route ? default_route.toString().trim() : null

    const { data, error } = await supabase
      .from('projects')
      .update(updateData)
      .eq('project_id', projectId)
      .eq('user_id', userId)
      .select('project_id, project_name, app_goal, audience, default_route')
      .single()

    if (error || !data) {
      return errorResponse('Project not found', 404)
    }

    return jsonResponse({ project: data })
  } catch (err: any) {
    console.error('PUT /api/projects/[id] fatal:', err)
    return errorResponse('Internal Server Error', 500)
  }
}

// DELETE /api/projects/[id]
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const projectId = params.id
    const supabase = await getAuthenticatedSupabase(req)

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('project_id', projectId)
      .eq('user_id', userId)

    if (error) {
      console.error('DELETE /api/projects/[id] error:', error)
      return errorResponse('Failed to delete project', 500)
    }

    return jsonResponse({ ok: true })
  } catch (err: any) {
    console.error('DELETE /api/projects/[id] fatal:', err)
    return errorResponse('Internal Server Error', 500)
  }
}

