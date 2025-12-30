// lib/types.ts
// Shared TypeScript interfaces used across API routes

// LLM Prompt Builder Types
export interface PromptVariable {
  type: 'string' | 'number' | 'boolean' | 'text';
  default?: string | number | boolean;
  description?: string;
}

export interface PromptRow {
  id: string; // UUID
  user_id: string; // UUID (FK to auth.users)
  name: string;
  template_text: string;
  variables: Record<string, PromptVariable>; // JSONB: { "variable_name": { type, default, description } }
  category: string | null;
  created_at: string;
  updated_at: string;
}

export interface PromptExecutionRequest {
  prompt_id?: string;
  template_text?: string;
  variable_values: Record<string, string | number | boolean>;
}

export interface PromptExecutionResponse {
  finalized_prompt: string;
  gemini_response?: string;
  error?: string;
}

// Legacy types (kept for backward compatibility)
export interface ProjectRow {
  id: string;
  project_id: string;
  project_name: string;
  app_goal: string | null;
  audience: string | null;
  default_route: string | null;
  design_tokens: any;
  created_at: string;
  updated_at: string;
}

export interface PageRow {
  id: string;
  project_id: string;
  element_id: string;
  name: string;
  description: string | null;
  layout_content: string | null;
  visibility: any;
  created_at: string;
  updated_at: string;
}

export interface FormRow {
  id: string;
  project_id: string;
  element_id: string;
  name: string;
  description: string | null;
  standard_behavior: any;
  on_submit: any;
  post_submit: any;
  visibility: any;
  created_at: string;
  updated_at: string;
}

export interface ButtonRow {
  id: string;
  project_id: string;
  element_id: string;
  name: string;
  description: string | null;
  placement: any;
  visibility: any;
  created_at: string;
  updated_at: string;
}
