// app/api/prompts/[id]/route.ts
// GET, PUT, DELETE operations for a specific prompt

import { NextRequest } from 'next/server'
import { jsonResponse, errorResponse } from '@/lib/http'
import { getAuthenticatedUserId, getAuthenticatedSupabase } from '@/lib/auth'
import { PromptRow } from '@/lib/types'

// GET /api/prompts/[id]
// Returns a specific prompt by ID
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const promptId = params.id
    if (!promptId) {
      return errorResponse('prompt id is required', 400)
    }

    const supabase = await getAuthenticatedSupabase(req)

    const { data, error } = await supabase
      .from('prompts')
      .select('*')
      .eq('id', promptId)
      .eq('user_id', userId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return errorResponse('Prompt not found', 404)
      }
      console.error('GET /api/prompts/[id] supabase error:', error)
      return errorResponse('DB error (prompts)', 500)
    }

    return jsonResponse({ prompt: data as PromptRow })
  } catch (err: any) {
    console.error('GET /api/prompts/[id] fatal:', err)
    return errorResponse('Internal Server Error (/api/prompts/[id])', 500)
  }
}

// PUT /api/prompts/[id]
// Updates a specific prompt
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const promptId = params.id
    const body = await req.json().catch(() => ({}))
    const { name, template_text, variables, category } = body

    const supabase = await getAuthenticatedSupabase(req)

    // Build update object (only include provided fields)
    const updateData: any = {}
    if (name !== undefined) updateData.name = name.toString().trim()
    if (template_text !== undefined) updateData.template_text = template_text.toString().trim()
    if (variables !== undefined) {
      if (typeof variables !== 'object' || Array.isArray(variables)) {
        return errorResponse('variables must be an object', 400)
      }
      updateData.variables = variables
    }
    if (category !== undefined) {
      updateData.category = category ? category.toString().trim() : null
    }

    const { data, error } = await supabase
      .from('prompts')
      .update(updateData)
      .eq('id', promptId)
      .eq('user_id', userId)
      .select('*')
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return errorResponse('Prompt not found', 404)
      }
      console.error('PUT /api/prompts/[id] update error:', error)
      return errorResponse('DB update error (prompts)', 500)
    }

    return jsonResponse({ prompt: data as PromptRow })
  } catch (err: any) {
    console.error('PUT /api/prompts/[id] fatal:', err)
    return errorResponse('Internal Server Error (/api/prompts/[id])', 500)
  }
}

// DELETE /api/prompts/[id]
// Deletes a specific prompt
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const promptId = params.id
    const supabase = await getAuthenticatedSupabase(req)

    const { error } = await supabase
      .from('prompts')
      .delete()
      .eq('id', promptId)
      .eq('user_id', userId)

    if (error) {
      console.error('DELETE /api/prompts/[id] delete error:', error)
      return errorResponse('DB delete error (prompts)', 500)
    }

    return jsonResponse({ ok: true, message: 'Prompt deleted' })
  } catch (err: any) {
    console.error('DELETE /api/prompts/[id] fatal:', err)
    return errorResponse('Internal Server Error (/api/prompts/[id])', 500)
  }
}

