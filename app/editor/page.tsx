// app/editor/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import ElementList from '@/components/ElementList'
import ElementEditor from '@/components/ElementEditor'

export default function EditorPage() {
  const { user, loading: authLoading, getAccessToken } = useAuth();
  const [projectId, setProjectId] = useState<string>("");
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || authLoading) {
      setLoading(false);
      return;
    }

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
        if (data.projects && data.projects.length > 0 && !projectId) {
          setProjectId(data.projects[0].project_id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, [user, authLoading, getAccessToken]);

  if (authLoading || loading) {
    return (
      <main className="p-6 space-y-6">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <p className="text-gray-500 text-sm">Loading...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="p-6 space-y-6">
        <div className="bg-white rounded-lg shadow p-6 text-center">
          <p className="text-gray-500 text-sm">Please sign in to access the editor.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="p-6 space-y-6">
      <header>
        <h1 className="text-3xl font-semibold">Project Elements Editor</h1>
        <p className="text-gray-600 text-sm mt-2">
          Select a project and edit element descriptions inline.
        </p>
      </header>

      {projects.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Project
          </label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="border rounded px-3 py-2 text-sm"
          >
            {projects.map((p) => (
              <option key={p.project_id} value={p.project_id}>
                {p.project_name}
              </option>
            ))}
          </select>
        </div>
      )}

      {projectId && (
        <>
          <ElementEditor projectId={projectId} onCreated={() => window.location.reload()} />
          <section className="bg-white p-4 rounded-xl shadow-card border border-gray-200">
            <ElementList projectId={projectId} />
          </section>
        </>
      )}

      {projects.length === 0 && (
        <div className="bg-white p-4 rounded-xl shadow-card border border-gray-200">
          <p className="text-gray-500 text-sm">No projects yet. Create one from the dashboard.</p>
        </div>
      )}
    </main>
  )
}
