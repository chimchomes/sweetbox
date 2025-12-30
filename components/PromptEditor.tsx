"use client";
import { useState, useEffect } from "react";
import { PromptRow, PromptVariable } from "@/lib/types";
import { extractVariableNames } from "@/lib/prompt-substitute";

interface PromptEditorProps {
  prompt?: PromptRow | null;
  onSave?: (prompt: PromptRow) => void;
  authToken?: string;
}

export default function PromptEditor({ prompt, onSave, authToken }: PromptEditorProps) {
  const [name, setName] = useState(prompt?.name || "");
  const [templateText, setTemplateText] = useState(prompt?.template_text || "");
  const [category, setCategory] = useState(prompt?.category || "");
  const [variables, setVariables] = useState<Record<string, PromptVariable>>(
    prompt?.variables || {}
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auto-detect variables from template text
  useEffect(() => {
    const detectedVars = extractVariableNames(templateText);
    const currentVars = Object.keys(variables);
    
    // Add new variables that don't exist yet
    detectedVars.forEach(varName => {
      if (!currentVars.includes(varName)) {
        setVariables(prev => ({
          ...prev,
          [varName]: { type: 'string', default: '' }
        }));
      }
    });

    // Remove variables that are no longer in the template
    currentVars.forEach(varName => {
      if (!detectedVars.includes(varName)) {
        setVariables(prev => {
          const next = { ...prev };
          delete next[varName];
          return next;
        });
      }
    });
  }, [templateText]);

  const handleSave = async () => {
    if (!name.trim() || !templateText.trim()) {
      setError('Name and template text are required');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const url = prompt ? `/api/prompts/${prompt.id}` : '/api/prompts';
      const method = prompt ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify({
          name: name.trim(),
          template_text: templateText.trim(),
          category: category.trim() || null,
          variables,
        }),
      });

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error('Unauthorized. Please sign in.');
        }
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to save: ${res.statusText}`);
      }

      const json = await res.json();
      if (onSave) {
        onSave(json.prompt);
      }
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to save prompt');
    } finally {
      setSaving(false);
    }
  };

  const updateVariable = (varName: string, updates: Partial<PromptVariable>) => {
    setVariables(prev => ({
      ...prev,
      [varName]: { ...prev[varName], ...updates }
    }));
  };

  const variableEntries = Object.entries(variables);

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-4">
      <h2 className="text-xl font-semibold text-gray-900">
        {prompt ? 'Edit Prompt Template' : 'Create Prompt Template'}
      </h2>

      {error && (
        <div className="text-sm text-red-600 border border-red-200 bg-red-50 rounded p-2">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Name *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="e.g., Professional Email Template"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full border rounded px-3 py-2 text-sm"
          placeholder="e.g., Email, Documentation, Code Review"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Template Text *
        </label>
        <p className="text-xs text-gray-500 mb-2">
          Use [variable_name] for dynamic variables, e.g., Write a [tone] email to [recipient] about [project_name].
        </p>
        <textarea
          value={templateText}
          onChange={(e) => setTemplateText(e.target.value)}
          rows={8}
          className="w-full border rounded px-3 py-2 text-sm font-mono"
          placeholder="Write a [tone] email to [recipient] about the [project_name] status."
        />
      </div>

      {variableEntries.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Variables (detected from template)
          </label>
          <div className="space-y-3 border rounded p-3 bg-gray-50">
            {variableEntries.map(([varName, varDef]) => (
              <div key={varName} className="bg-white rounded p-3 border">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-mono text-sm font-semibold text-blue-600">
                    [{varName}]
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Type</label>
                    <select
                      value={varDef.type}
                      onChange={(e) => updateVariable(varName, { type: e.target.value as any })}
                      className="w-full border rounded px-2 py-1 text-xs"
                    >
                      <option value="string">String</option>
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="boolean">Boolean</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Default Value</label>
                    <input
                      type={varDef.type === 'number' ? 'number' : varDef.type === 'boolean' ? 'checkbox' : 'text'}
                      checked={varDef.type === 'boolean' ? varDef.default === true : undefined}
                      value={varDef.type !== 'boolean' ? (varDef.default ?? '') : ''}
                      onChange={(e) => {
                        let value: any = e.target.value;
                        if (varDef.type === 'number') value = parseFloat(value) || 0;
                        else if (varDef.type === 'boolean') value = e.target.checked;
                        updateVariable(varName, { default: value });
                      }}
                      className="w-full border rounded px-2 py-1 text-xs"
                      placeholder="Optional default"
                    />
                  </div>
                </div>
                <div className="mt-2">
                  <label className="block text-xs text-gray-600 mb-1">Description</label>
                  <input
                    type="text"
                    value={varDef.description || ''}
                    onChange={(e) => updateVariable(varName, { description: e.target.value })}
                    className="w-full border rounded px-2 py-1 text-xs"
                    placeholder="Optional description"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={handleSave}
          disabled={saving || !name.trim() || !templateText.trim()}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium"
        >
          {saving ? 'Saving...' : prompt ? 'Update Prompt' : 'Save Prompt'}
        </button>
      </div>
    </div>
  );
}

