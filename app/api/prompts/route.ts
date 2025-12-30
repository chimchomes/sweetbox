// app/api/prompts/route.ts
// CRUD operations for prompt templates

import { NextRequest } from 'next/server'
import { jsonResponse, errorResponse } from '@/lib/http'
import { getAuthenticatedUserId, getAuthenticatedSupabase } from '@/lib/auth'
import { PromptRow } from '@/lib/types'

// GET /api/prompts?category=...
// Returns all prompts for the authenticated user
export async function GET(req: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const category = req.nextUrl.searchParams.get('category')
    const supabase = await getAuthenticatedSupabase(req)

    let query = supabase
      .from('prompts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (category) {
      query = query.eq('category', category)
    }

    const { data, error } = await query

    if (error) {
      console.error('GET /api/prompts supabase error:', error)
      return errorResponse('DB error (prompts)', 500)
    }

    return jsonResponse({ prompts: data || [] })
  } catch (err: any) {
    console.error('GET /api/prompts fatal error:', err)
    return errorResponse('Internal Server Error (/api/prompts)', 500)
  }
}

// POST /api/prompts
// Creates a new prompt template
export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const body = await req.json().catch(() => ({}))
    const { name, template_text, variables, category } = body

    if (!name || !template_text) {
      return errorResponse('name and template_text are required', 400)
    }

    // Validate variables format
    const variablesObj = variables || {}
    if (typeof variablesObj !== 'object' || Array.isArray(variablesObj)) {
      return errorResponse('variables must be an object', 400)
    }

    const supabase = await getAuthenticatedSupabase(req)

    const { data, error } = await supabase
      .from('prompts')
      .insert([
        {
          user_id: userId,
          name: name.toString().trim(),
          template_text: template_text.toString().trim(),
          variables: variablesObj,
          category: category ? category.toString().trim() : null,
        },
      ])
      .select('*')
      .single()

    if (error) {
      console.error('POST /api/prompts insert error:', error)
      return errorResponse('DB insert error (prompts)', 500)
    }

    return jsonResponse({ prompt: data as PromptRow }, 201)
  } catch (err: any) {
    console.error('POST /api/prompts fatal:', err)
    return errorResponse('Internal Server Error (/api/prompts)', 500)
  }
}

