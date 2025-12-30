// app/api/prompts/execute/route.ts
// Execute a prompt template with variable substitution and send to Gemini API

import { NextRequest } from 'next/server'
import { jsonResponse, errorResponse } from '@/lib/http'
import { getAuthenticatedUserId, getAuthenticatedSupabase } from '@/lib/auth'
import { substituteVariables, extractVariableNames } from '@/lib/prompt-substitute'
import { PromptExecutionRequest, PromptExecutionResponse } from '@/lib/types'

/**
 * POST /api/prompts/execute
 * Executes a prompt template by:
 * 1. Loading the prompt (if prompt_id provided) or using provided template_text
 * 2. Substituting variables with user-provided values
 * 3. Sending the finalized prompt to Gemini API
 * 4. Returning the finalized prompt and Gemini response
 */
export async function POST(req: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId(req)
    if (!userId) {
      return errorResponse('Unauthorized', 401)
    }

    const body: PromptExecutionRequest = await req.json().catch(() => ({}))
    const { prompt_id, template_text, variable_values } = body

    let finalTemplateText = template_text || ''

    // If prompt_id is provided, load the prompt from database
    if (prompt_id) {
      const supabase = await getAuthenticatedSupabase(req)
      const { data: prompt, error } = await supabase
        .from('prompts')
        .select('template_text, variables')
        .eq('id', prompt_id)
        .eq('user_id', userId)
        .single()

      if (error || !prompt) {
        return errorResponse('Prompt not found', 404)
      }

      finalTemplateText = prompt.template_text

      // Merge provided variable_values with defaults from prompt.variables
      const variablesWithDefaults = { ...prompt.variables }
      for (const [varName, varDef] of Object.entries(prompt.variables as Record<string, any>)) {
        if (!variable_values[varName] && varDef.default !== undefined) {
          variable_values[varName] = varDef.default
        }
      }
    }

    if (!finalTemplateText) {
      return errorResponse('template_text or prompt_id is required', 400)
    }

    if (!variable_values || typeof variable_values !== 'object') {
      return errorResponse('variable_values must be an object', 400)
    }

    // Substitute variables in the template
    const finalizedPrompt = substituteVariables(finalTemplateText, variable_values)

    // Call Gemini API
    const geminiApiKey = process.env.GEMINI_API_KEY
    if (!geminiApiKey) {
      return errorResponse('Gemini API key not configured', 500)
    }

    let geminiResponse: string | undefined
    let geminiError: string | undefined

    try {
      const geminiApiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiApiKey}`
      
      const geminiRequest = {
        contents: [{
          parts: [{
            text: finalizedPrompt
          }]
        }]
      }

      const response = await fetch(geminiApiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(geminiRequest),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        geminiError = `Gemini API error: ${response.status} ${response.statusText}`
        console.error('Gemini API error:', errorData)
      } else {
        const data = await response.json()
        geminiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
      }
    } catch (err: any) {
      geminiError = `Failed to call Gemini API: ${err.message}`
      console.error('Gemini API call error:', err)
    }

    const result: PromptExecutionResponse = {
      finalized_prompt: finalizedPrompt,
    }

    if (geminiResponse) {
      result.gemini_response = geminiResponse
    }

    if (geminiError) {
      result.error = geminiError
    }

    return jsonResponse(result)
  } catch (err: any) {
    console.error('POST /api/prompts/execute fatal:', err)
    return errorResponse('Internal Server Error (/api/prompts/execute)', 500)
  }
}

