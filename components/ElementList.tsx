"use client";
import { useEffect, useState } from "react";
import EditableElementCard from "./EditableElementCard";
import { useAuth } from "@/contexts/AuthContext";

type ElementRow = {
  id?: number;
  project_id: string;
  type: "page" | "form" | "button";
  element_id: string;
  display_name: string;
  description?: string | null;
};

export default function ElementList({ projectId }: { projectId?: string }) {
  const [pages, setPages] = useState<ElementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { getAccessToken } = useAuth();

  useEffect(() => {
    if (!projectId) {
      setLoading(false);
      return;
    }

    async function loadElements() {
      try {
        const token = getAccessToken();
        const headers: HeadersInit = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        const [pRes, fRes, bRes] = await Promise.all([
          fetch(`/api/pages?project_id=${projectId}`, { headers }),
          fetch(`/api/forms?project_id=${projectId}`, { headers }),
          fetch(`/api/buttons?project_id=${projectId}`, { headers }),
        ]);

        const pagesData = await pRes.json().catch(() => []);
        const formsData = await fRes.json().catch(() => []);
        const buttonsData = await bRes.json().catch(() => []);

        const all = [
          ...(pagesData || []),
          ...(formsData || []),
          ...(buttonsData || []),
        ];
        setPages(all);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadElements();
  }, [projectId, getAccessToken]);

  if (loading) {
    return <p className="text-gray-500 text-sm">Loading elements...</p>;
  }

  if (pages.length === 0) {
    return <p className="text-gray-400 text-sm italic">No elements yet. Create pages, forms, or buttons.</p>;
  }

  const handleDeleted = () => {
    // Reload elements after deletion
    const token = getAccessToken();
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    Promise.all([
      fetch(`/api/pages?project_id=${projectId}`, { headers }),
      fetch(`/api/forms?project_id=${projectId}`, { headers }),
      fetch(`/api/buttons?project_id=${projectId}`, { headers }),
    ]).then(([pRes, fRes, bRes]) => {
      Promise.all([pRes.json(), fRes.json(), bRes.json()]).then(([pagesData, formsData, buttonsData]) => {
        const all = [
          ...(pagesData || []),
          ...(formsData || []),
          ...(buttonsData || []),
        ];
        setPages(all);
      });
    }).catch(console.error);
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {pages.map((p) => (
        <EditableElementCard key={p.element_id} element={{ ...p }} onDeleted={handleDeleted} />
      ))}
    </div>
  );
}