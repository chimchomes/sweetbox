// lib/prompt-substitute.ts
// Helper functions for variable substitution in prompt templates

/**
 * Substitute variables in template text with user-provided values
 * 
 * @param templateText - The template text with placeholders like [variable_name]
 * @param variableValues - Object mapping variable names to their values
 * @returns The finalized prompt text with all substitutions applied
 */
export function substituteVariables(
  templateText: string,
  variableValues: Record<string, string | number | boolean>
): string {
  let result = templateText

  // Replace [variable_name] with actual values
  for (const [varName, varValue] of Object.entries(variableValues)) {
    const placeholder = `[${varName}]`
    const value = String(varValue)
    // Replace all occurrences of the placeholder
    result = result.replace(new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), value)
  }

  return result
}

/**
 * Extract variable names from template text
 * Looks for patterns like [variable_name] in the template
 */
export function extractVariableNames(templateText: string): string[] {
  const matches = templateText.match(/\[([^\]]+)\]/g) || []
  const variableNames = matches
    .map(match => match.slice(1, -1)) // Remove [ and ]
    .filter((name, index, self) => self.indexOf(name) === index) // Remove duplicates
  return variableNames
}

