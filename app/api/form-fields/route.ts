// app/api/form-fields/route.ts
import { NextRequest } from 'next/server'
import { jsonResponse, errorResponse } from '@/lib/http'
import { supabase } from '@/lib/db'

// GET /api/form-fields?form_element_id=...&project_id=...
export async function GET(req: NextRequest) {
  try {
    const formElementId = req.nextUrl.searchParams.get('form_element_id') || ''
    const projectId = req.nextUrl.searchParams.get('project_id') || ''
    
    if (!formElementId || !projectId) {
      return errorResponse('Missing form_element_id or project_id', 400)
    }

    const { data, error } = await supabase
      .from('elements')
      .select('*')
      .eq('project_id', projectId)
      .eq('type', 'form_field')
      .order('id', { ascending: true })

    if (error) {
      console.error('GET /api/form-fields error:', error)
      return errorResponse('DB error (form_fields)', 500)
    }

    // Filter fields that belong to this form
    // Fields are stored with element_id format: {formElementId}_field_{fieldId}
    const fields = (data || []).filter((f: any) => {
      // Check if element_id starts with form_element_id_field_
      return f.element_id.startsWith(formElementId + '_field_')
    })

    // Convert to FormField format
    const formattedFields = fields.map((f: any) => {
      try {
        const metadata = f.button_actions || {}
        // Extract field_id from element_id (remove form_element_id_field_ prefix)
        const fieldId = f.element_id.replace(formElementId + '_field_', '')
        return {
          field_id: fieldId,
          field_name: f.display_name || fieldId,
          field_type: metadata.field_type || 'text',
          label: f.description || f.display_name,
          required: metadata.required || false,
          placeholder: metadata.placeholder,
          options: metadata.options,
          validation: metadata.validation,
        }
      } catch {
        const fieldId = f.element_id.replace(formElementId + '_field_', '')
        return {
          field_id: fieldId,
          field_name: f.display_name || fieldId,
          field_type: 'text' as const,
          label: f.description || f.display_name,
          required: false,
        }
      }
    })

    return jsonResponse({ fields: formattedFields })
  } catch (err: any) {
    console.error('GET /api/form-fields fatal:', err)
    return errorResponse('Internal Server Error (/api/form-fields)', 500)
  }
}

// POST /api/form-fields?form_element_id=...&project_id=...
export async function POST(req: NextRequest) {
  try {
    const formElementId = req.nextUrl.searchParams.get('form_element_id') || ''
    const projectId = req.nextUrl.searchParams.get('project_id') || ''
    
    if (!formElementId || !projectId) {
      return errorResponse('Missing form_element_id or project_id', 400)
    }

    const body = await req.json().catch(() => ({}))
    const { field_id, field_name, field_type, label, required, placeholder, options, validation } = body

    if (!field_id || !field_name || !label) {
      return errorResponse('field_id, field_name, and label are required', 400)
    }

    // Store field metadata in button_actions JSONB field
    const metadata = {
      field_type: field_type || 'text',
      required: required || false,
      placeholder,
      options,
      validation,
      form_element_id: formElementId, // Link back to parent form
    }

    const { data, error } = await supabase
      .from('elements')
      .insert([
        {
          project_id: projectId,
          type: 'form_field',
          element_id: `${formElementId}_field_${field_id}`,
          display_name: field_name,
          description: label,
          button_actions: metadata,
        },
      ])
      .select('*')
      .single()

    if (error) {
      if (error.code === '23505') {
        return errorResponse('Field ID already exists', 409)
      }
      console.error('POST /api/form-fields insert error:', error)
      return errorResponse('DB insert error (form_fields)', 500)
    }

    return jsonResponse({ field: data }, 201)
  } catch (err: any) {
    console.error('POST /api/form-fields fatal:', err)
    return errorResponse('Internal Server Error (/api/form-fields)', 500)
  }
}

