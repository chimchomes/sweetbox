"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface FormBehavior {
  paginate_max_fields: number;
  include_prev_next: boolean;
  include_save_progress: boolean;
  include_submit: boolean;
}

interface FormBehaviorConfigProps {
  formElementId: string;
  projectId: string;
  onBehaviorChange?: () => void;
}

export default function FormBehaviorConfig({ formElementId, projectId, onBehaviorChange }: FormBehaviorConfigProps) {
  const { getAccessToken } = useAuth();
  const [behavior, setBehavior] = useState<FormBehavior>({
    paginate_max_fields: 10,
    include_prev_next: true,
    include_save_progress: true,
    include_submit: true,
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load existing behavior if stored
    loadBehavior();
  }, [formElementId, projectId]);

  async function loadBehavior() {
    try {
      const token = getAccessToken();
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Load form element to get its button_actions (stored there)
      const res = await fetch(`/api/forms?project_id=${projectId}`, { headers });
      if (res.ok) {
        const data = await res.json();
        const forms = data.forms || data || [];
        const form = Array.isArray(forms) ? forms.find((f: any) => f.element_id === formElementId) : null;
        
        if (form?.button_actions) {
          try {
            const stored = typeof form.button_actions === 'string' 
              ? JSON.parse(form.button_actions)
              : form.button_actions;
            if (stored.standard_behavior) {
              setBehavior(stored.standard_behavior);
            }
          } catch {
            // Ignore parse errors
          }
        }
      }
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSave() {
    setLoading(true);
    setSaved(false);
    try {
      const token = getAccessToken();
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Store behavior in button_actions JSONB field
      // First get current form to preserve other data
      const getRes = await fetch(`/api/forms?project_id=${projectId}`, { headers });
      if (!getRes.ok) throw new Error('Failed to load form');
      
      const getData = await getRes.json();
      const forms = getData.forms || getData || [];
      const form = Array.isArray(forms) ? forms.find((f: any) => f.element_id === formElementId) : null;
      if (!form) throw new Error('Form not found');

      // Update with behavior
      const res = await fetch(`/api/elements/${formElementId}?project_id=${projectId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          button_actions: {
            ...(form.button_actions || {}),
            standard_behavior: behavior,
          },
        }),
      });

      if (!res.ok) {
        throw new Error('Failed to save behavior');
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      if (onBehaviorChange) onBehaviorChange();
    } catch (err: any) {
      alert(err.message || 'Failed to save behavior');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border-t pt-3 mt-3 space-y-3">
      <div className="flex justify-between items-center">
        <h4 className="text-sm font-semibold text-gray-700">Form Behavior</h4>
        {saved && <span className="text-xs text-green-600">Saved!</span>}
      </div>

      <div className="space-y-2">
        <div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={behavior.include_prev_next}
              onChange={(e) => setBehavior({ ...behavior, include_prev_next: e.target.checked })}
              className="rounded"
            />
            <span>Include Previous/Next navigation buttons</span>
          </label>
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={behavior.include_save_progress}
              onChange={(e) => setBehavior({ ...behavior, include_save_progress: e.target.checked })}
              className="rounded"
            />
            <span>Include Save Progress button</span>
          </label>
        </div>

        <div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={behavior.include_submit}
              onChange={(e) => setBehavior({ ...behavior, include_submit: e.target.checked })}
              className="rounded"
            />
            <span>Include Submit button</span>
          </label>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Max fields per page (for pagination)
          </label>
          <input
            type="number"
            min="1"
            max="50"
            value={behavior.paginate_max_fields}
            onChange={(e) => setBehavior({ ...behavior, paginate_max_fields: parseInt(e.target.value) || 10 })}
            className="w-full border rounded px-2 py-1 text-xs max-w-24"
          />
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={loading}
        className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? "Saving..." : "Save Behavior"}
      </button>
    </div>
  );
}

