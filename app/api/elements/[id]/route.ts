// app/api/elements/[id]/route.ts
import { NextRequest } from 'next/server'
import { jsonResponse, errorResponse } from '@/lib/http'
import { supabase } from '@/lib/db'

// PATCH /api/elements/[id]?project_id=... 
// body: { display_name?: string, description?: string }
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const elementId = params.id
    const projectId = req.nextUrl.searchParams.get('project_id') || ''
    if (!elementId || !projectId) {
      return errorResponse('Missing element id or project_id', 400)
    }

    const body = await req.json().catch(() => ({}))
    const fieldsToUpdate: any = {}
    if (typeof body.display_name === 'string') {
      fieldsToUpdate.display_name = body.display_name
    }
    if (typeof body.description === 'string') {
      fieldsToUpdate.description = body.description
    }
    if (body.button_actions !== undefined) {
      fieldsToUpdate.button_actions = body.button_actions
    }

    if (Object.keys(fieldsToUpdate).length === 0) {
      return errorResponse('No valid fields to update', 400)
    }

    const { data, error } = await supabase
      .from('elements')
      .update(fieldsToUpdate)
      .eq('project_id', projectId)
      .eq('element_id', elementId)
      .select('*')
      .single()

    if (error) {
      console.error('PATCH /api/elements supabase error:', error)
      return errorResponse('DB error (update element)', 500)
    }

    if (!data) {
      return errorResponse('Element not found', 404)
    }

    return jsonResponse({ ok: true, element: data })
  } catch (err: any) {
    console.error('PATCH /api/elements fatal:', err)
    return errorResponse('Internal Server Error (/api/elements/[id])', 500)
  }
}

// DELETE /api/elements/[id]?project_id=...
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const elementId = params.id
    const projectId = req.nextUrl.searchParams.get('project_id') || ''
    if (!elementId || !projectId) {
      return errorResponse('Missing element id or project_id', 400)
    }

    const { error } = await supabase
      .from('elements')
      .delete()
      .eq('project_id', projectId)
      .eq('element_id', elementId)

    if (error) {
      console.error('DELETE /api/elements supabase error:', error)
      return errorResponse('DB error (delete element)', 500)
    }

    return jsonResponse({ ok: true })
  } catch (err: any) {
    console.error('DELETE /api/elements fatal:', err)
    return errorResponse('Internal Server Error (/api/elements/[id])', 500)
  }
}
