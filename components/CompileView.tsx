// components/CompileView.tsx
"use client";

import { useState } from "react";

export default function CompileView({ projectId }: { projectId?: string }) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projectId || "");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"prompt" | "spec" | "registry" | "schema">("prompt");

  async function handleCompile() {
    if (!selectedProjectId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/compile?project_id=${selectedProjectId}`);
      const data = await res.json();
      setResult(data);
      setActiveTab("prompt");
    } catch (err) {
      setResult({ error: "Compile failed" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-800">Export / Compile</h2>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-xs text-gray-600 font-medium">
          Project ID for export
        </label>
        <input
          className="text-sm bg-gray-50 border border-gray-300 rounded-lg px-2 py-1 text-gray-800"
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          placeholder="project_id"
        />
      </div>

      <button
        className="text-sm font-medium bg-purple-600 text-white rounded-lg px-3 py-2 disabled:opacity-50"
        onClick={handleCompile}
        disabled={loading || !selectedProjectId}
      >
        {loading ? "Compiling..." : "Generate Prompt / Spec"}
      </button>

      {result && (
        <div className="border-t pt-3">
          <div className="flex gap-2 mb-3 border-b">
            <button
              onClick={() => setActiveTab("prompt")}
              className={`text-xs px-3 py-1 ${activeTab === "prompt" ? "border-b-2 border-purple-600 text-purple-600" : "text-gray-600"}`}
            >
              AI Prompt
            </button>
            <button
              onClick={() => setActiveTab("spec")}
              className={`text-xs px-3 py-1 ${activeTab === "spec" ? "border-b-2 border-purple-600 text-purple-600" : "text-gray-600"}`}
            >
              Dev Spec
            </button>
            <button
              onClick={() => setActiveTab("registry")}
              className={`text-xs px-3 py-1 ${activeTab === "registry" ? "border-b-2 border-purple-600 text-purple-600" : "text-gray-600"}`}
            >
              Registry
            </button>
            <button
              onClick={() => setActiveTab("schema")}
              className={`text-xs px-3 py-1 ${activeTab === "schema" ? "border-b-2 border-purple-600 text-purple-600" : "text-gray-600"}`}
            >
              Schema
            </button>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs text-gray-700 font-mono whitespace-pre-wrap max-h-96 overflow-auto">
            {activeTab === "prompt" && (result.ai_builder_prompt || "No AI prompt generated")}
            {activeTab === "spec" && JSON.stringify(result.developer_spec, null, 2)}
            {activeTab === "registry" && JSON.stringify(result.machine_registry, null, 2)}
            {activeTab === "schema" && (result.db_sql_schema || "No schema generated")}
          </div>
        </div>
      )}

      {!result && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs text-gray-500 text-center">
          No output yet. Select a project and click "Generate Prompt / Spec"
        </div>
      )}
    </section>
  );
}
