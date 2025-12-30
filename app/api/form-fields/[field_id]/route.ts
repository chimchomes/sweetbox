// app/api/form-fields/[field_id]/route.ts
import { NextRequest } from 'next/server'
import { jsonResponse, errorResponse } from '@/lib/http'
import { supabase } from '@/lib/db'

// PUT /api/form-fields/[field_id]?form_element_id=...&project_id=...
export async function PUT(
  req: NextRequest,
  { params }: { params: { field_id: string } }
) {
  try {
    const fieldId = params.field_id
    const formElementId = req.nextUrl.searchParams.get('form_element_id') || ''
    const projectId = req.nextUrl.searchParams.get('project_id') || ''
    
    if (!fieldId || !formElementId || !projectId) {
      return errorResponse('Missing field_id, form_element_id, or project_id', 400)
    }

    const body = await req.json().catch(() => ({}))
    const { field_name, field_type, label, required, placeholder, options, validation } = body

    const elementId = `${formElementId}_field_${fieldId}`

    const metadata = {
      field_type: field_type || 'text',
      required: required || false,
      placeholder,
      options,
      validation,
      form_element_id: formElementId,
    }

    const { data, error } = await supabase
      .from('elements')
      .update({
        display_name: field_name,
        description: label,
        button_actions: metadata,
      })
      .eq('project_id', projectId)
      .eq('element_id', elementId)
      .eq('type', 'form_field')
      .select('*')
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return errorResponse('Field not found', 404)
      }
      console.error('PUT /api/form-fields update error:', error)
      return errorResponse('DB update error (form_fields)', 500)
    }

    return jsonResponse({ field: data })
  } catch (err: any) {
    console.error('PUT /api/form-fields/[field_id] fatal:', err)
    return errorResponse('Internal Server Error (/api/form-fields/[field_id])', 500)
  }
}

// DELETE /api/form-fields/[field_id]?form_element_id=...&project_id=...
export async function DELETE(
  req: NextRequest,
  { params }: { params: { field_id: string } }
) {
  try {
    const fieldId = params.field_id
    const formElementId = req.nextUrl.searchParams.get('form_element_id') || ''
    const projectId = req.nextUrl.searchParams.get('project_id') || ''
    
    if (!fieldId || !formElementId || !projectId) {
      return errorResponse('Missing field_id, form_element_id, or project_id', 400)
    }

    const elementId = `${formElementId}_field_${fieldId}`

    const { error } = await supabase
      .from('elements')
      .delete()
      .eq('project_id', projectId)
      .eq('element_id', elementId)
      .eq('type', 'form_field')

    if (error) {
      console.error('DELETE /api/form-fields error:', error)
      return errorResponse('DB delete error (form_fields)', 500)
    }

    return jsonResponse({ ok: true })
  } catch (err: any) {
    console.error('DELETE /api/form-fields/[field_id] fatal:', err)
    return errorResponse('Internal Server Error (/api/form-fields/[field_id])', 500)
  }
}

