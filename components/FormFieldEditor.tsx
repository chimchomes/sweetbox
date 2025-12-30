"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface FormField {
  field_id: string;
  field_name: string;
  field_type: 'text' | 'email' | 'number' | 'tel' | 'url' | 'textarea' | 'select' | 'checkbox' | 'radio' | 'date';
  label: string;
  required: boolean;
  placeholder?: string;
  options?: string[]; // For select, radio
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

interface FormFieldEditorProps {
  formElementId: string;
  projectId: string;
  onFieldsChange?: () => void;
}

export default function FormFieldEditor({ formElementId, projectId, onFieldsChange }: FormFieldEditorProps) {
  const { getAccessToken } = useAuth();
  const [fields, setFields] = useState<FormField[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingField, setEditingField] = useState<FormField | null>(null);
  const [showAddField, setShowAddField] = useState(false);

  useEffect(() => {
    loadFields();
  }, [formElementId, projectId]);

  async function loadFields() {
    try {
      const token = getAccessToken();
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/form-fields?form_element_id=${formElementId}&project_id=${projectId}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setFields(data.fields || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function saveField(field: FormField) {
    try {
      const token = getAccessToken();
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const existingField = fields.find(f => f.field_id === field.field_id);
      const url = existingField 
        ? `/api/form-fields/${field.field_id}?form_element_id=${formElementId}&project_id=${projectId}`
        : `/api/form-fields?form_element_id=${formElementId}&project_id=${projectId}`;

      const res = await fetch(url, {
        method: existingField ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(field),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to save field');
      }

      await loadFields();
      setEditingField(null);
      setShowAddField(false);
      if (onFieldsChange) onFieldsChange();
    } catch (err: any) {
      alert(err.message || 'Failed to save field');
    }
  }

  async function deleteField(fieldId: string) {
    if (!confirm('Are you sure you want to delete this field?')) return;

    try {
      const token = getAccessToken();
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`/api/form-fields/${fieldId}?form_element_id=${formElementId}&project_id=${projectId}`, {
        method: 'DELETE',
        headers,
      });

      if (!res.ok) throw new Error('Failed to delete field');

      await loadFields();
      if (onFieldsChange) onFieldsChange();
    } catch (err: any) {
      alert(err.message || 'Failed to delete field');
    }
  }

  const defaultField: FormField = {
    field_id: '',
    field_name: '',
    field_type: 'text',
    label: '',
    required: false,
  };

  if (loading) {
    return <div className="text-xs text-gray-500">Loading fields...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <h4 className="text-sm font-semibold text-gray-700">Form Fields</h4>
        <button
          onClick={() => {
            setEditingField({ ...defaultField });
            setShowAddField(true);
          }}
          className="text-xs px-2 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          + Add Field
        </button>
      </div>

      {fields.length === 0 && !showAddField && (
        <p className="text-xs text-gray-400 italic">No fields yet. Click "Add Field" to create one.</p>
      )}

      {showAddField && editingField && (
        <FieldForm
          field={editingField}
          onChange={setEditingField}
          onSave={() => {
            saveField(editingField);
          }}
          onCancel={() => {
            setShowAddField(false);
            setEditingField(null);
          }}
        />
      )}

      <div className="space-y-2">
        {fields.map((field) => (
          <div key={field.field_id} className="border rounded p-2 bg-gray-50">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold">{field.label}</span>
                  {field.required && (
                    <span className="text-xs bg-red-100 text-red-700 px-1 rounded">Required</span>
                  )}
                  <span className="text-xs text-gray-500">({field.field_type})</span>
                </div>
                <div className="text-xs text-gray-500 font-mono mt-1">{field.field_id}</div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => {
                    setEditingField({ ...field });
                    setShowAddField(false);
                  }}
                  className="text-xs px-2 py-1 border rounded hover:bg-white"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteField(field.field_id)}
                  className="text-xs px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingField && !showAddField && (
        <FieldForm
          field={editingField}
          onChange={setEditingField}
          onSave={() => saveField(editingField)}
          onCancel={() => setEditingField(null)}
        />
      )}
    </div>
  );
}

function FieldForm({
  field,
  onChange,
  onSave,
  onCancel,
}: {
  field: FormField;
  onChange: (f: FormField) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  const canSave = field.field_id.trim() && field.field_name.trim() && field.label.trim();

  return (
    <div className="border rounded p-3 bg-white space-y-2">
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Field ID *</label>
        <input
          type="text"
          value={field.field_id}
          onChange={(e) => onChange({ ...field, field_id: e.target.value.trim() })}
          className="w-full border rounded px-2 py-1 text-xs"
          placeholder="field_email"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Field Name *</label>
        <input
          type="text"
          value={field.field_name}
          onChange={(e) => onChange({ ...field, field_name: e.target.value.trim() })}
          className="w-full border rounded px-2 py-1 text-xs"
          placeholder="email"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Display Label *</label>
        <input
          type="text"
          value={field.label}
          onChange={(e) => onChange({ ...field, label: e.target.value.trim() })}
          className="w-full border rounded px-2 py-1 text-xs"
          placeholder="Email Address"
        />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Field Type</label>
          <select
            value={field.field_type}
            onChange={(e) => onChange({ ...field, field_type: e.target.value as FormField['field_type'] })}
            className="w-full border rounded px-2 py-1 text-xs"
          >
            <option value="text">Text</option>
            <option value="email">Email</option>
            <option value="number">Number</option>
            <option value="tel">Phone</option>
            <option value="url">URL</option>
            <option value="textarea">Textarea</option>
            <option value="select">Select</option>
            <option value="checkbox">Checkbox</option>
            <option value="radio">Radio</option>
            <option value="date">Date</option>
          </select>
        </div>

        <div className="flex items-end">
          <label className="flex items-center gap-1 text-xs">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => onChange({ ...field, required: e.target.checked })}
              className="rounded"
            />
            Required
          </label>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Placeholder (optional)</label>
        <input
          type="text"
          value={field.placeholder || ''}
          onChange={(e) => onChange({ ...field, placeholder: e.target.value || undefined })}
          className="w-full border rounded px-2 py-1 text-xs"
          placeholder="Enter your email"
        />
      </div>

      {(field.field_type === 'select' || field.field_type === 'radio') && (
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Options (one per line)</label>
          <textarea
            value={field.options?.join('\n') || ''}
            onChange={(e) => {
              const options = e.target.value.split('\n').filter(o => o.trim());
              onChange({ ...field, options: options.length > 0 ? options : undefined });
            }}
            className="w-full border rounded px-2 py-1 text-xs min-h-[60px]"
            placeholder="Option 1&#10;Option 2&#10;Option 3"
          />
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={onSave}
          disabled={!canSave}
          className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          Save Field
        </button>
        <button
          onClick={onCancel}
          className="px-3 py-1 border rounded text-xs hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

