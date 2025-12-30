// app/api/projects/route.ts
import { NextRequest } from 'next/server'
import { jsonResponse, errorResponse } from '@/lib/http'
import { getAuthenticatedUserId, getAuthenticatedSupabase } from '@/lib/auth'

// GET /api/projects
// Returns list of projects for authenticated user
export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const supabase = await getAuthenticatedSupabase(req)
    const { data, error } = await supabase
      .from('projects')
      .select('project_id, project_name, app_goal, audience, default_route')
      .eq('user_id', userId)
      .order('project_name', { ascending: true })

    if (error) {
      console.error('GET /api/projects supabase error:', error)
      return errorResponse('DB error (projects)', 500)
    }

    return jsonResponse({ projects: data || [] })
  } catch (err: any) {
    console.error('GET /api/projects fatal error:', err)
    return errorResponse('Internal Server Error (/api/projects)', 500)
  }
}

// POST /api/projects
// Creates a new project for authenticated user
export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const body = await req.json().catch(() => ({}))
    const { project_id, project_name, app_goal, audience, default_route } = body

    if (!project_id || !project_name) {
      return errorResponse('project_id and project_name are required', 400)
    }

    const supabase = await getAuthenticatedSupabase(req)
    const { data, error } = await supabase
      .from('projects')
      .insert([
        {
          project_id: project_id.toString().trim(),
          project_name: project_name.toString().trim(),
          user_id: userId,
          app_goal: app_goal ? app_goal.toString().trim() : null,
          audience: audience ? audience.toString().trim() : null,
          default_route: default_route ? default_route.toString().trim() : null,
        },
      ])
      .select('project_id, project_name, app_goal, audience, default_route')
      .single()

    if (error) {
      if (error.code === '23505') {
        return errorResponse('Project ID already exists', 409)
      }
      console.error('POST /api/projects insert error:', error)
      return errorResponse('DB insert error (projects)', 500)
    }

    return jsonResponse({ project: data }, 201)
  } catch (err: any) {
    console.error('POST /api/projects fatal:', err)
    return errorResponse('Internal Server Error (/api/projects)', 500)
  }
}
