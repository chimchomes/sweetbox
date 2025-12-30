import { NextRequest } from "next/server";
import { jsonResponse, errorResponse } from "@/lib/http";
import { supabase } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const projectId = req.nextUrl.searchParams.get("project_id") || "";
    if (!projectId) return errorResponse("Missing project_id", 400);

    const { data, error } = await supabase
      .from("elements")
      .select("*")
      .eq("project_id", projectId)
      .eq("type", "button")
      .order("id");

    if (error) throw error;
    return jsonResponse({ buttons: data });
  } catch (err) {
    console.error("GET /api/buttons error:", err);
    return errorResponse("Internal Server Error (/api/buttons)", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { project_id, element_id, display_name, description } = body;

    if (!project_id || !element_id || !display_name) {
      return errorResponse("Missing required fields", 400);
    }

    const { data, error } = await supabase
      .from("elements")
      .insert([
        {
          project_id,
          type: "button",
          element_id,
          display_name,
          description,
        },
      ])
      .select("*")
      .single();

    if (error) throw error;
    return jsonResponse({ button: data });
  } catch (err) {
    console.error("POST /api/buttons error:", err);
    return errorResponse("Internal Server Error (/api/buttons)", 500);
  }
}
