"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface Project {
  project_id: string;
  project_name: string;
  app_goal?: string;
  audience?: string;
}

interface ProjectManagerProps {
  selectedProjectId: string;
  onProjectChange: (projectId: string) => void;
}

export default function ProjectManager({ selectedProjectId, onProjectChange }: ProjectManagerProps) {
  const { getAccessToken } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      const token = getAccessToken();
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/projects', { headers });
      const data = await res.json();
      setProjects(data.projects || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(projectId: string, projectName: string) {
    if (!confirm(`Are you sure you want to delete "${projectName}"? This will delete ALL elements in this project. This cannot be undone.`)) {
      return;
    }

    try {
      const token = getAccessToken();
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
        headers,
      });

      if (!res.ok) {
        throw new Error('Failed to delete project');
      }

      await loadProjects();
      if (selectedProjectId === projectId && projects.length > 1) {
        const nextProject = projects.find(p => p.project_id !== projectId);
        if (nextProject) {
          onProjectChange(nextProject.project_id);
        }
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete project');
    }
  }

  async function handleSave() {
    if (!editingProject) return;

    try {
      const token = getAccessToken();
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/projects/${editingProject.project_id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          project_name: editingProject.project_name,
          app_goal: editingProject.app_goal || null,
          audience: editingProject.audience || null,
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to save project');
      }

      await loadProjects();
      setEditingProject(null);
    } catch (err: any) {
      alert(err.message || 'Failed to save project');
    }
  }

  if (loading) {
    return <div className="text-sm text-gray-500">Loading projects...</div>;
  }

  const selectedProject = projects.find(p => p.project_id === selectedProjectId);

  return (
    <div className="space-y-3">
      {selectedProject && (
        <div className="bg-white border rounded-lg p-4">
          {editingProject?.project_id === selectedProject.project_id ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Project Name</label>
                <input
                  type="text"
                  value={editingProject.project_name}
                  onChange={(e) => setEditingProject({ ...editingProject, project_name: e.target.value })}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">App Goal</label>
                <input
                  type="text"
                  value={editingProject.app_goal || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, app_goal: e.target.value })}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Audience</label>
                <input
                  type="text"
                  value={editingProject.audience || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, audience: e.target.value })}
                  className="w-full border rounded px-2 py-1 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  onClick={() => setEditingProject(null)}
                  className="px-3 py-1 border rounded text-xs hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-semibold text-gray-900">{selectedProject.project_name}</div>
                  <div className="text-xs text-gray-500 break-all">{selectedProject.project_id}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingProject({ ...selectedProject })}
                    className="text-xs px-2 py-1 border rounded hover:bg-gray-50"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(selectedProject.project_id, selectedProject.project_name)}
                    className="text-xs px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
              {selectedProject.app_goal && (
                <div className="text-xs text-gray-600 mt-2">
                  <strong>Goal:</strong> {selectedProject.app_goal}
                </div>
              )}
              {selectedProject.audience && (
                <div className="text-xs text-gray-600 mt-1">
                  <strong>Audience:</strong> {selectedProject.audience}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
