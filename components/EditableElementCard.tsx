"use client";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import FormFieldEditor from "./FormFieldEditor";
import FormBehaviorConfig from "./FormBehaviorConfig";

type SBElement = {
  id?: number;
  project_id: string;
  type: "page" | "form" | "button";
  element_id: string;
  display_name: string;
  description?: string | null;
  button_actions?: any[] | null;
};

type EditableElementCardProps = {
  element: SBElement;
  onDeleted?: () => void;
};

export default function EditableElementCard({ element, onDeleted }: EditableElementCardProps) {
  const { getAccessToken } = useAuth();
  const [displayName, setDisplayName] = useState(element.display_name || "");
  const [description, setDescription] = useState(element.description || "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [info, setInfo] = useState<string | null>(null);

  async function handleSave() {
    setSaving(true);
    setInfo("Saving...");
    try {
      const token = getAccessToken();
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/elements/${element.element_id}?project_id=${element.project_id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          display_name: displayName,
          description: description || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Save failed");
      }

      setInfo("Saved");
      setTimeout(() => setInfo(null), 2000);
    } catch (err: any) {
      console.error("Save error:", err);
      setInfo(err.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete "${element.display_name}"? This cannot be undone.`)) {
      return;
    }

    setDeleting(true);
    try {
      const token = getAccessToken();
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/elements/${element.element_id}?project_id=${element.project_id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        throw new Error("Delete failed");
      }

      if (onDeleted) {
        onDeleted();
      }
    } catch (err) {
      console.error("Delete error:", err);
      setInfo("Delete failed");
      setDeleting(false);
    }
  }

  return (
    <div className="border rounded-lg bg-white shadow-card p-4 text-sm space-y-3">
      <div className="flex items-start justify-between">
        <div className="text-xs uppercase tracking-wide text-gray-500 font-semibold">
          {element.type}
        </div>
        {info && <div className="text-[11px] text-gray-500">{info}</div>}
      </div>

      <div>
        <div className="text-[11px] text-gray-400">Element ID</div>
        <div className="font-mono text-xs text-gray-800 break-all">{element.element_id}</div>
      </div>

      <div className="space-y-1">
        <label className="block text-[11px] text-gray-500 uppercase">Display Name</label>
        <input className="w-full border rounded px-2 py-1 text-sm bg-white" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
      </div>

      <div className="space-y-1">
        <label className="block text-[11px] text-gray-500 uppercase">Description / Purpose</label>
        <textarea className="w-full border rounded px-2 py-1 text-sm bg-white min-h-[60px]" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>

      {element.type === "button" && (
        <div className="space-y-1">
          <label className="block text-[11px] text-gray-500 uppercase">Actions (read-only)</label>
          <pre className="bg-gray-50 border rounded p-2 text-[11px] leading-tight max-h-32 overflow-auto whitespace-pre-wrap">{JSON.stringify(element.button_actions || [], null, 2)}</pre>
        </div>
      )}

      {element.type === "form" && (
        <>
          <FormBehaviorConfig
            formElementId={element.element_id}
            projectId={element.project_id}
            onBehaviorChange={() => {
              if (onDeleted) {
                setTimeout(() => window.location.reload(), 500);
              }
            }}
          />
          <FormFieldEditor
            formElementId={element.element_id}
            projectId={element.project_id}
            onFieldsChange={() => {
              // Reload page to refresh form fields in compile output
              if (onDeleted) {
                setTimeout(() => window.location.reload(), 500);
              }
            }}
          />
        </>
      )}

      <div className="flex justify-between items-center">
        <button
          onClick={handleDelete}
          disabled={deleting}
          className={`px-3 py-1 rounded text-white text-xs font-medium ${deleting ? "bg-gray-400 cursor-wait" : "bg-red-600 hover:bg-red-700"}`}
        >
          {deleting ? "Deleting..." : "Delete"}
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className={`px-3 py-1 rounded text-white text-xs font-medium ${saving ? "bg-gray-400 cursor-wait" : "bg-indigo-600 hover:bg-indigo-700"}`}
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
}