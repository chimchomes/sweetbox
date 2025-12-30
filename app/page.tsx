"use client";
import { useAuth } from "@/contexts/AuthContext";
import AuthForm from "@/components/AuthForm";
import DashboardPanel from "@/components/DashboardPanel";
import ProjectCreator from "@/components/ProjectCreator";
import Link from "next/link";

export default function HomePage() {
  const { user, loading } = useAuth();

  if (loading) {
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
      <main className="p-6 space-y-6 max-w-md mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-semibold text-gray-900">SweetBox</h1>
          <p className="text-sm text-gray-600 mt-1">
            Sign in to access your projects
          </p>
        </div>
        <AuthForm />
      </main>
    );
  }

  return (
    <main className="p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-semibold">SweetBox</h1>
          <p className="text-sm text-gray-600">
            SweetBox compiles your UI elements into an AI Builder Prompt and Developer Spec.
          </p>
        </div>
        <div className="flex gap-2">
          <ProjectCreator onCreated={() => window.location.reload()} />
          <Link
            href="/prompts"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
          >
            LLM Prompt Builder →
          </Link>
        </div>
      </div>
      <DashboardPanel />
    </main>
  );
}