"use client";
import { useState, useEffect } from "react";
import { PromptRow, PromptExecutionResponse } from "@/lib/types";
import { substituteVariables } from "@/lib/prompt-substitute";

interface PromptExecutorProps {
  prompt: PromptRow | null;
  templateText?: string;
  authToken?: string;
}

export default function PromptExecutor({ prompt, templateText, authToken }: PromptExecutorProps) {
  const [variableValues, setVariableValues] = useState<Record<string, string | number | boolean>>({});
  const [executing, setExecuting] = useState(false);
  const [result, setResult] = useState<PromptExecutionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPreview, setShowPreview] = useState(true);

  const currentTemplate = prompt?.template_text || templateText || "";
  const variables = prompt?.variables || {};

  // Initialize variable values with defaults
  useEffect(() => {
    if (prompt) {
      const initialValues: Record<string, string | number | boolean> = {};
      Object.entries(variables).forEach(([varName, varDef]) => {
        if (varDef.default !== undefined) {
          initialValues[varName] = varDef.default;
        } else {
          // Set empty string defaults for display
          initialValues[varName] = "";
        }
      });
      setVariableValues(initialValues);
      setResult(null);
      setError(null);
    }
  }, [prompt, variables]);

  const handleVariableChange = (varName: string, value: string | number | boolean) => {
    setVariableValues(prev => ({ ...prev, [varName]: value }));
  };

  const handleExecute = async () => {
    if (!currentTemplate) {
      setError('No template text available');
      return;
    }

    setExecuting(true);
    setError(null);
    setResult(null);

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const res = await fetch('/api/prompts/execute', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          prompt_id: prompt?.id,
          template_text: currentTemplate,
          variable_values: variableValues,
        }),
      });

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error('Unauthorized. Please sign in.');
        }
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Execution failed: ${res.statusText}`);
      }

      const json = await res.json();
      setResult(json);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to execute prompt');
    } finally {
      setExecuting(false);
    }
  };

  const previewPrompt = substituteVariables(currentTemplate, variableValues);
  const variableEntries = Object.entries(variables);

  if (!currentTemplate) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500 text-sm">Select or create a prompt template to execute.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900">
          Execute Prompt
          {prompt && <span className="text-sm font-normal text-gray-500 ml-2">({prompt.name})</span>}
        </h2>
        <button
          onClick={() => setShowPreview(!showPreview)}
          className="text-sm px-3 py-1 border rounded hover:bg-gray-50"
        >
          {showPreview ? 'Hide' : 'Show'} Preview
        </button>
      </div>

      {error && (
        <div className="text-sm text-red-600 border border-red-200 bg-red-50 rounded p-2">
          {error}
        </div>
      )}

      {variableEntries.length > 0 ? (
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Variable Values
          </label>
          {variableEntries.map(([varName, varDef]) => {
            const currentValue = variableValues[varName] ?? varDef.default ?? "";
            return (
              <div key={varName}>
                <label className="block text-sm text-gray-700 mb-1">
                  <span className="font-mono text-blue-600">[{varName}]</span>
                  {varDef.description && (
                    <span className="text-xs text-gray-500 ml-2">({varDef.description})</span>
                  )}
                </label>
                {varDef.type === 'text' ? (
                  <textarea
                    value={String(currentValue)}
                    onChange={(e) => handleVariableChange(varName, e.target.value)}
                    rows={3}
                    className="w-full border rounded px-3 py-2 text-sm"
                    placeholder={`Enter value for ${varName}`}
                  />
                ) : varDef.type === 'number' ? (
                  <input
                    type="number"
                    value={currentValue}
                    onChange={(e) => handleVariableChange(varName, parseFloat(e.target.value) || 0)}
                    className="w-full border rounded px-3 py-2 text-sm"
                    placeholder={`Enter number for ${varName}`}
                  />
                ) : varDef.type === 'boolean' ? (
                  <div>
                    <input
                      type="checkbox"
                      checked={currentValue === true}
                      onChange={(e) => handleVariableChange(varName, e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-600">Enabled</span>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={String(currentValue)}
                    onChange={(e) => handleVariableChange(varName, e.target.value)}
                    className="w-full border rounded px-3 py-2 text-sm"
                    placeholder={`Enter value for ${varName}`}
                  />
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-sm text-gray-500">This template has no variables.</p>
      )}

      {showPreview && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Preview (Finalized Prompt)
          </label>
          <div className="border rounded p-3 bg-gray-50 text-sm font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">
            {previewPrompt}
          </div>
        </div>
      )}

      <button
        onClick={handleExecute}
        disabled={executing || !currentTemplate}
        className="w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-sm font-medium"
      >
        {executing ? 'Executing...' : 'Execute with Gemini API'}
      </button>

      {result && (
        <div className="space-y-3 mt-4 pt-4 border-t">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Finalized Prompt
            </label>
            <div className="border rounded p-3 bg-blue-50 text-sm font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">
              {result.finalized_prompt}
            </div>
          </div>

          {result.gemini_response && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Gemini API Response
              </label>
              <div className="border rounded p-3 bg-green-50 text-sm whitespace-pre-wrap max-h-96 overflow-y-auto">
                {result.gemini_response}
              </div>
            </div>
          )}

          {result.error && (
            <div className="text-sm text-orange-600 border border-orange-200 bg-orange-50 rounded p-2">
              {result.error}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

