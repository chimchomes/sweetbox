// components/ElementEditor.tsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";

type Props = {
  projectId: string;
  onCreated?: () => void;
};

type ElementOption = {
  element_id: string;
  display_name: string;
};

export default function ElementEditor({ projectId, onCreated }: Props) {
  const [open, setOpen] = useState(false);
  const { getAccessToken } = useAuth();

  const [elementType, setElementType] = useState<"page"|"form"|"button">("page");
  const [elementId, setElementId] = useState("");
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");

  // Page-specific fields
  const [availableForms, setAvailableForms] = useState<ElementOption[]>([]);
  const [availableButtons, setAvailableButtons] = useState<ElementOption[]>([]);
  const [selectedForms, setSelectedForms] = useState<string[]>([]);
  const [selectedButtons, setSelectedButtons] = useState<string[]>([]);
  const [defaultBackButton, setDefaultBackButton] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingElements, setLoadingElements] = useState(false);

  // Load available forms and buttons when creating a page
  useEffect(() => {
    if (open && elementType === "page" && projectId) {
      loadAvailableElements();
    }
  }, [open, elementType, projectId]);

  // Clear form when modal opens
  useEffect(() => {
    if (open) {
      resetForm();
    }
  }, [open]);

  // Clear form when element type changes
  useEffect(() => {
    if (open) {
      setElementId("");
      setName("");
      setDesc("");
      setErrorMsg("");
      setSelectedForms([]);
      setSelectedButtons([]);
      setDefaultBackButton(false);
      setImagePreview(null);
    }
  }, [elementType]);

  async function loadAvailableElements() {
    if (!projectId) return;
    setLoadingElements(true);
    try {
      const token = getAccessToken();
      const headers: HeadersInit = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Load forms
      const formsRes = await fetch(`/api/forms?project_id=${encodeURIComponent(projectId)}`, { headers });
      if (formsRes.ok) {
        const formsData = await formsRes.json();
        setAvailableForms(formsData.forms?.map((f: any) => ({
          element_id: f.element_id,
          display_name: f.display_name
        })) || []);
      }

      // Load buttons
      const buttonsRes = await fetch(`/api/buttons?project_id=${encodeURIComponent(projectId)}`, { headers });
      if (buttonsRes.ok) {
        const buttonsData = await buttonsRes.json();
        setAvailableButtons(buttonsData.buttons?.map((b: any) => ({
          element_id: b.element_id,
          display_name: b.display_name
        })) || []);
      }
    } catch (err) {
      console.error("Error loading elements:", err);
    } finally {
      setLoadingElements(false);
    }
  }

  function resetForm() {
    setElementId("");
    setName("");
    setDesc("");
    setErrorMsg("");
    setSelectedForms([]);
    setSelectedButtons([]);
    setDefaultBackButton(false);
    setImagePreview(null);
  }

  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check if it's an image
    if (!file.type.startsWith('image/')) {
      setErrorMsg("Please upload an image file");
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg("Image size must be less than 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      setImagePreview(base64);
      
      // Append image data URL to description
      const imageText = `\n\n[Image: ${file.name}]\n${base64}`;
      setDesc(prev => prev ? prev + imageText : imageText);
    };
    reader.onerror = () => {
      setErrorMsg("Error reading image file");
    };
    reader.readAsDataURL(file);
  }

  function handleCancel() {
    if (elementId || name || desc || selectedForms.length > 0 || selectedButtons.length > 0) {
      if (!confirm("Are you sure you want to cancel? Unsaved changes will be lost.")) {
        return;
      }
    }
    resetForm();
    setOpen(false);
  }

  async function saveElement() {
    setSaving(true);
    setErrorMsg("");

    if (!elementId.trim()) {
      setErrorMsg("Element ID is required");
      setSaving(false);
      return;
    }

    if (!name.trim()) {
      setErrorMsg("Display Name is required");
      setSaving(false);
      return;
    }

    const payload: any = {
      project_id: projectId,
      element_id: elementId.trim(),
      display_name: name.trim(),
      description: desc.trim() || null
    };

    // Add page-specific fields
    if (elementType === "page") {
      payload.associated_forms = selectedForms;
      payload.associated_buttons = selectedButtons;
      payload.default_back_button = defaultBackButton;
    }

    let url = "";
    if (elementType === "page") url = "/api/pages";
    if (elementType === "form") url = "/api/forms";
    if (elementType === "button") url = "/api/buttons";

    try {
      const token = getAccessToken();
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Failed to save element");
      }

      resetForm();
      setSaving(false);
      setOpen(false);

      if (onCreated) {
        onCreated();
      }
    } catch (err: any) {
      setSaving(false);
      setErrorMsg(err.message || "Error saving element");
    }
  }

  return (
    <div className="text-sm">
      <button
        onClick={() => setOpen(true)}
        className="text-sm px-3 py-1.5 rounded bg-gray-900 text-white hover:bg-black"
      >
        + Add Element
      </button>

      {open ? (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            <header className="flex items-start justify-between p-4 border-b">
              <div>
                <div className="text-base font-semibold text-gray-900">
                  New {elementType.charAt(0).toUpperCase() + elementType.slice(1)}
                </div>
                <div className="text-xs text-gray-500">
                  Create a {elementType} in this project.
                </div>
              </div>
              <button
                className="text-xs text-gray-500 hover:text-gray-900"
                onClick={handleCancel}
              >
                ✕
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="flex flex-col gap-2 text-xs">
              <label className="text-xs font-medium text-gray-700">
                Element type *
              </label>
              <select
                value={elementType}
                onChange={(e) =>
                  setElementType(e.target.value as "page"|"form"|"button")
                }
                className="border rounded px-2 py-1 text-sm"
              >
                <option value="page">Page</option>
                <option value="form">Form</option>
                <option value="button">Button</option>
              </select>

              <label className="text-xs font-medium text-gray-700">
                Element ID * <span className="text-gray-400">(e.g. page_dashboard)</span>
              </label>
              <input
                value={elementId}
                onChange={(e) => setElementId(e.target.value)}
                className="border rounded px-2 py-1 text-sm"
                placeholder={`${elementType}_name`}
                required
              />

              <label className="text-xs font-medium text-gray-700">
                Display Name *
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border rounded px-2 py-1 text-sm"
                placeholder="Dashboard"
                required
              />

              <label className="text-xs font-medium text-gray-700">
                Description / Purpose
              </label>
              <textarea
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="border rounded px-2 py-1 text-sm min-h-[60px]"
                placeholder="Main dashboard with metrics and quick actions"
              />

              {/* Page-specific fields */}
              {elementType === "page" && (
                <>
                  <label className="text-xs font-medium text-gray-700">
                    Upload Image (appends to description)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="border rounded px-2 py-1 text-sm"
                  />
                  {imagePreview && (
                    <div className="mt-2">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="max-w-full h-32 object-contain border rounded"
                      />
                    </div>
                  )}

                  <label className="text-xs font-medium text-gray-700">
                    Add Existing Forms to Page
                  </label>
                  {loadingElements ? (
                    <p className="text-xs text-gray-500">Loading forms...</p>
                  ) : availableForms.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No forms available in this project</p>
                  ) : (
                    <div className="border rounded px-2 py-1 text-sm max-h-32 overflow-y-auto">
                      {availableForms.map((form) => (
                        <label key={form.element_id} className="flex items-center gap-2 py-1">
                          <input
                            type="checkbox"
                            checked={selectedForms.includes(form.element_id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedForms([...selectedForms, form.element_id]);
                              } else {
                                setSelectedForms(selectedForms.filter(id => id !== form.element_id));
                              }
                            }}
                            className="rounded"
                          />
                          <span className="text-xs">{form.display_name} ({form.element_id})</span>
                        </label>
                      ))}
                    </div>
                  )}

                  <label className="text-xs font-medium text-gray-700">
                    Add Existing Buttons to Page
                  </label>
                  {loadingElements ? (
                    <p className="text-xs text-gray-500">Loading buttons...</p>
                  ) : availableButtons.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No buttons available in this project</p>
                  ) : (
                    <div className="border rounded px-2 py-1 text-sm max-h-32 overflow-y-auto">
                      {availableButtons.map((button) => (
                        <label key={button.element_id} className="flex items-center gap-2 py-1">
                          <input
                            type="checkbox"
                            checked={selectedButtons.includes(button.element_id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedButtons([...selectedButtons, button.element_id]);
                              } else {
                                setSelectedButtons(selectedButtons.filter(id => id !== button.element_id));
                              }
                            }}
                            className="rounded"
                          />
                          <span className="text-xs">{button.display_name} ({button.element_id})</span>
                        </label>
                      ))}
                    </div>
                  )}

                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={defaultBackButton}
                      onChange={(e) => setDefaultBackButton(e.target.checked)}
                      className="rounded"
                    />
                    <span className="text-xs font-medium text-gray-700">
                      Include default back/exit button (ensures clean and auto navigation)
                    </span>
                  </label>
                </>
              )}

              {errorMsg ? (
                <p className="text-red-600 text-xs whitespace-pre-wrap border border-red-200 bg-red-50 rounded p-2">
                  {errorMsg}
                </p>
              ) : null}
              </div>
            </div>

            <footer className="flex items-center justify-between p-4 border-t">
              <button
                onClick={handleCancel}
                className="text-xs px-3 py-1.5 rounded border border-gray-300 bg-white hover:bg-gray-50 text-gray-700"
              >
                Cancel
              </button>
              <button
                onClick={saveElement}
                disabled={saving || !elementId.trim() || !name.trim()}
                className="text-xs px-3 py-1.5 rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? "Saving..." : "Save Element"}
              </button>
            </footer>
          </div>
        </div>
      ) : null}
    </div>
  );
}
