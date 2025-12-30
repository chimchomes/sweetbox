"use client";
import { useEffect, useState } from "react";
import { PromptRow } from "@/lib/types";

interface PromptListProps {
  onSelectPrompt?: (prompt: PromptRow) => void;
  authToken?: string;
}

export default function PromptList({ onSelectPrompt, authToken }: PromptListProps) {
  const [prompts, setPrompts] = useState<PromptRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categories = Array.from(new Set(prompts.map(p => p.category).filter(Boolean)));

  useEffect(() => {
    let cancelled = false;
    async function loadPrompts() {
      try {
        setLoading(true);
        setError(null);
        const headers: HeadersInit = {};
        if (authToken) {
          headers['Authorization'] = `Bearer ${authToken}`;
        }
        const url = selectedCategory 
          ? `/api/prompts?category=${encodeURIComponent(selectedCategory)}`
          : '/api/prompts';
        const res = await fetch(url, { headers });
        if (!res.ok) {
          if (res.status === 401) {
            throw new Error('Unauthorized. Please sign in.');
          }
          throw new Error(`Failed to load prompts: ${res.statusText}`);
        }
        const json = await res.json();
        if (!cancelled) {
          setPrompts(json.prompts || []);
        }
      } catch (err: any) {
        console.error(err);
        if (!cancelled) {
          setError(err.message || "Failed to load prompts");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadPrompts();
    return () => { cancelled = true; };
  }, [selectedCategory, authToken]);

  const handleDelete = async (promptId: string) => {
    if (!confirm('Are you sure you want to delete this prompt?')) return;
    try {
      const headers: HeadersInit = {};
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }
      const res = await fetch(`/api/prompts/${promptId}`, {
        method: 'DELETE',
        headers,
      });
      if (!res.ok) throw new Error('Failed to delete prompt');
      setPrompts(prompts.filter(p => p.id !== promptId));
    } catch (err: any) {
      alert(err.message || 'Failed to delete prompt');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-500 text-sm">Loading prompts...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900">Saved Prompts</h2>
        {categories.length > 0 && (
          <select
            value={selectedCategory || ''}
            onChange={(e) => setSelectedCategory(e.target.value || null)}
            className="text-sm border rounded px-3 py-1"
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        )}
      </div>

      {error && (
        <div className="mb-4 text-sm text-red-600 border border-red-200 bg-red-50 rounded p-2">
          {error}
        </div>
      )}

      {prompts.length === 0 ? (
        <p className="text-gray-500 text-sm">No prompts saved yet. Create your first prompt template!</p>
      ) : (
        <div className="space-y-3">
          {prompts.map((prompt) => (
            <div
              key={prompt.id}
              className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{prompt.name}</h3>
                    {prompt.category && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        {prompt.category}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {prompt.template_text}
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {Object.keys(prompt.variables || {}).length > 0 && (
                      <span className="text-xs text-gray-500">
                        Variables: {Object.keys(prompt.variables).join(', ')}
                      </span>
                    )}
                    <span className="text-xs text-gray-400">
                      {new Date(prompt.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  {onSelectPrompt && (
                    <button
                      onClick={() => onSelectPrompt(prompt)}
                      className="text-sm px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
                    >
                      Use
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(prompt.id)}
                    className="text-sm px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

