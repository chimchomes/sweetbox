"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import EditableElementCard from "./EditableElementCard";
import CompileView from "./CompileView";
import ProjectManager from "./ProjectManager";

type ProjectRow = {
  project_id: string;
  project_name: string;
};

type ElementRow = {
  project_id: string;
  type: "page" | "form" | "button";
  element_id: string;
  display_name: string;
  description?: string | null;
  button_actions?: any[] | null;
};

export default function DashboardPanel() {
  const { getAccessToken } = useAuth();
  const [projects, setProjects] = useState<ProjectRow[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>("");
  const [pages, setPages] = useState<ElementRow[]>([]);
  const [forms, setForms] = useState<ElementRow[]>([]);
  const [buttons, setButtons] = useState<ElementRow[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadProjects() {
      try {
        const token = getAccessToken();
        const headers: HeadersInit = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const projRes = await fetch("/api/projects", { headers });
        if (!projRes.ok) throw new Error("projects fetch failed");
        const projJson = await projRes.json();
        const projectsList = Array.isArray(projJson.projects) ? projJson.projects : [];
        if (!cancelled) {
          setProjects(projectsList);
          if (projectsList.length > 0 && !selectedProjectId) {
            setSelectedProjectId(projectsList[0].project_id);
          }
        }
      } catch (err: any) {
        console.error(err);
        if (!cancelled) setLoadError(err.message || "Load error");
      }
    }
    loadProjects();
    return () => { cancelled = true; };
  }, [getAccessToken]);

  useEffect(() => {
    if (!selectedProjectId) return;

    let cancelled = false;
    async function loadElements() {
      try {
        setLoadError(null);
        const compRes = await fetch(`/api/compile?project_id=${encodeURIComponent(selectedProjectId)}`);
        if (!compRes.ok) throw new Error("compile fetch failed");
        const compJson = await compRes.json();
        const devSpec = compJson.developer_spec || {};
        const p = Array.isArray(devSpec.pages) ? devSpec.pages : [];
        const f = Array.isArray(devSpec.forms) ? devSpec.forms : [];
        const b = Array.isArray(devSpec.buttons) ? devSpec.buttons : [];
        if (!cancelled) {
          setPages(p.map((row: any) => ({ project_id: selectedProjectId, type: "page", element_id: row.id, display_name: row.label, description: row.description || null })));
          setForms(f.map((row: any) => ({ project_id: selectedProjectId, type: "form", element_id: row.id, display_name: row.label, description: row.description || null })));
          setButtons(b.map((row: any) => ({ project_id: selectedProjectId, type: "button", element_id: row.id, display_name: row.label, description: row.description || null, button_actions: row.actions || [] })));
        }
      } catch (err: any) {
        console.error(err);
        if (!cancelled) setLoadError(err.message || "Load error");
      }
    }
    loadElements();
    return () => { cancelled = true; };
  }, [selectedProjectId]);

  const selectedProject = projects.find(p => p.project_id === selectedProjectId);

  return (
    <div className="space-y-6">
      {projects.length > 0 && (
        <section className="bg-white shadow-card rounded-xl p-4">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Select Project</h2>
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full max-w-md border rounded px-3 py-2 text-sm mb-3"
          >
            {projects.map((p) => (
              <option key={p.project_id} value={p.project_id}>
                {p.project_name} ({p.project_id})
              </option>
            ))}
          </select>
          <ProjectManager
            selectedProjectId={selectedProjectId}
            onProjectChange={(id) => {
              setSelectedProjectId(id);
              setPages([]);
              setForms([]);
              setButtons([]);
            }}
          />
        </section>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="bg-white shadow-card rounded-xl p-4">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Flow Overview</h2>
          {loadError && <div className="mb-4 text-xs text-red-600 border border-red-200 bg-red-50 rounded p-2">{loadError}</div>}
          {!selectedProjectId ? (
            <p className="text-gray-500 text-sm">Select a project to view elements.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="text-sm font-semibold text-gray-900 uppercase mb-2">Pages</div>
                {pages.length === 0 ? <p className="text-gray-400 text-sm italic">No pages yet</p> : <div className="space-y-3">{pages.map((p) => <EditableElementCard key={p.element_id} element={{ project_id: p.project_id, type: "page", element_id: p.element_id, display_name: p.display_name, description: p.description }} onDeleted={() => window.location.reload()} />)}</div>}
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-900 uppercase mb-2">Forms</div>
                {forms.length === 0 ? <p className="text-gray-400 text-sm italic">No forms yet</p> : <div className="space-y-3">{forms.map((f) => <EditableElementCard key={f.element_id} element={{ project_id: f.project_id, type: "form", element_id: f.element_id, display_name: f.display_name, description: f.description }} onDeleted={() => window.location.reload()} />)}</div>}
              </div>

              <div>
                <div className="text-sm font-semibold text-gray-900 uppercase mb-2">Buttons</div>
                {buttons.length === 0 ? <p className="text-gray-400 text-sm italic">No buttons yet</p> : <div className="space-y-3">{buttons.map((b) => <EditableElementCard key={b.element_id} element={{ project_id: b.project_id, type: "button", element_id: b.element_id, display_name: b.display_name, description: b.description, button_actions: b.button_actions || [] }} onDeleted={() => window.location.reload()} />)}</div>}
              </div>
            </div>
          )}
        </section>

        {selectedProjectId && (
          <CompileView projectId={selectedProjectId} />
        )}
      </div>
    </div>
  );
}