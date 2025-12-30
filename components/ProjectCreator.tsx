"use client";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface ProjectCreatorProps {
  onCreated: () => void;
}

export default function ProjectCreator({ onCreated }: ProjectCreatorProps) {
  const [open, setOpen] = useState(false);
  const [projectId, setProjectId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [appGoal, setAppGoal] = useState("");
  const [audience, setAudience] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { getAccessToken } = useAuth();

  const handleCreate = async () => {
    if (!projectId.trim() || !projectName.trim()) {
      setError("Project ID and Name are required");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const token = getAccessToken();
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/projects', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          project_id: projectId.trim(),
          project_name: projectName.trim(),
          app_goal: appGoal.trim() || null,
          audience: audience.trim() || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to create project');
      }

      setProjectId("");
      setProjectName("");
      setAppGoal("");
      setAudience("");
      setOpen(false);
      onCreated();
    } catch (err: any) {
      setError(err.message || 'Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        onClick={() => setOpen(!open)}
        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-medium"
      >
        + New Project
      </button>

      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-semibold mb-4">Create New Project</h2>

            {error && (
              <div className="mb-4 text-sm text-red-600 border border-red-200 bg-red-50 rounded p-2">
                {error}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project ID *
                </label>
                <input
                  type="text"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm"
                  placeholder="my_project_001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Name *
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm"
                  placeholder="My Awesome Project"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  App Goal (optional)
                </label>
                <input
                  type="text"
                  value={appGoal}
                  onChange={(e) => setAppGoal(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm"
                  placeholder="Describe the app's purpose"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Audience (optional)
                </label>
                <input
                  type="text"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full border rounded px-3 py-2 text-sm"
                  placeholder="Who is this app for?"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={handleCreate}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 text-sm font-medium"
              >
                {loading ? "Creating..." : "Create Project"}
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  setError(null);
                }}
                className="px-4 py-2 border rounded hover:bg-gray-50 text-sm font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

