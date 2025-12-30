"use client";
import { useState } from "react";
import PromptList from "@/components/PromptList";
import PromptEditor from "@/components/PromptEditor";
import PromptExecutor from "@/components/PromptExecutor";
import AuthForm from "@/components/AuthForm";
import { PromptRow } from "@/lib/types";
import { useAuth } from "@/contexts/AuthContext";

export default function PromptsPage() {
  const [selectedPrompt, setSelectedPrompt] = useState<PromptRow | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<PromptRow | null>(null);
  const [mode, setMode] = useState<"list" | "create" | "edit" | "execute">("list");

  const handleCreateNew = () => {
    setEditingPrompt(null);
    setSelectedPrompt(null);
    setMode("create");
  };

  const handleSelectPrompt = (prompt: PromptRow) => {
    setSelectedPrompt(prompt);
    setMode("execute");
  };

  const handleEditPrompt = (prompt: PromptRow) => {
    setEditingPrompt(prompt);
    setMode("edit");
  };

  const handleSavePrompt = (savedPrompt: PromptRow) => {
    setEditingPrompt(null);
    setSelectedPrompt(savedPrompt);
    setMode("execute");
  };

  const handleBackToList = () => {
    setMode("list");
    setSelectedPrompt(null);
    setEditingPrompt(null);
  };

  const { user, loading: authLoading, signOut, getAccessToken } = useAuth();
  const authToken = getAccessToken() || undefined;

  // Show auth form if not authenticated
  if (!authLoading && !user) {
    return (
      <main className="p-6 space-y-6">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-semibold text-gray-900">LLM Prompt Builder</h1>
          <p className="text-sm text-gray-600 mt-1">
            Sign in to design, save, manage, and execute prompt templates
          </p>
        </div>
        <AuthForm />
      </main>
    );
  }

  if (authLoading) {
    return (
      <main className="p-6 space-y-6">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-semibold text-gray-900">LLM Prompt Builder</h1>
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
              {user?.email}
            </span>
            <button
              onClick={signOut}
              className="text-xs px-3 py-1 border rounded hover:bg-gray-50"
            >
              Sign Out
            </button>
          </div>
          <p className="text-sm text-gray-600 mt-1">
            Design, save, manage, and execute complex, reusable prompt templates for Large Language Models
          </p>
        </div>
        {mode === "list" && (
          <button
            onClick={handleCreateNew}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
          >
            + New Prompt Template
          </button>
        )}
        {mode !== "list" && (
          <button
            onClick={handleBackToList}
            className="px-4 py-2 border rounded hover:bg-gray-50 text-sm font-medium"
          >
            ← Back to List
          </button>
        )}
      </div>

      {mode === "list" && (
        <PromptList onSelectPrompt={handleSelectPrompt} authToken={authToken} />
      )}

      {mode === "create" && (
        <PromptEditor
          onSave={handleSavePrompt}
          authToken={authToken}
        />
      )}

      {mode === "edit" && editingPrompt && (
        <div className="space-y-4">
          <PromptEditor
            prompt={editingPrompt}
            onSave={handleSavePrompt}
            authToken={authToken}
          />
          <div className="flex gap-2">
            <button
              onClick={() => handleSelectPrompt(editingPrompt)}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-medium"
            >
              Execute This Prompt
            </button>
            <button
              onClick={handleBackToList}
              className="px-4 py-2 border rounded hover:bg-gray-50 text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {mode === "execute" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">
                    {selectedPrompt?.name || "Execute Template"}
                  </h3>
                  {selectedPrompt?.category && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {selectedPrompt.category}
                    </span>
                  )}
                  <p className="text-sm text-gray-600 mt-2">
                    {selectedPrompt?.template_text}
                  </p>
                </div>
                {selectedPrompt && (
                  <button
                    onClick={() => handleEditPrompt(selectedPrompt)}
                    className="text-sm px-3 py-1 border rounded hover:bg-white"
                  >
                    Edit
                  </button>
                )}
              </div>
            </div>
            <PromptExecutor prompt={selectedPrompt} authToken={authToken} />
          </div>
          <div>
            <PromptList
              onSelectPrompt={(p) => {
                handleSelectPrompt(p);
              }}
              authToken={authToken}
            />
          </div>
        </div>
      )}

      <div className="mt-8 p-4 bg-gray-50 rounded-lg border text-sm text-gray-600">
        <h3 className="font-semibold text-gray-900 mb-2">How it works:</h3>
        <ol className="list-decimal list-inside space-y-1">
          <li>Create a prompt template using placeholders like <code className="bg-white px-1 rounded">[variable_name]</code></li>
          <li>Define variables with types and default values</li>
          <li>Execute the template by providing values for variables</li>
          <li>The app substitutes variables and sends the finalized prompt to Gemini API</li>
          <li>View both the finalized prompt and the AI response</li>
        </ol>
        <p className="mt-3 text-xs text-gray-500">
          Note: You need to be authenticated and have a GEMINI_API_KEY configured to execute prompts.
        </p>
      </div>
    </main>
  );
}

