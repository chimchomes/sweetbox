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
      .eq("type", "page")
      .order("id");

    if (error) throw error;
    return jsonResponse({ pages: data });
  } catch (err) {
    console.error("GET /api/pages error:", err);
    return errorResponse("Internal Server Error (/api/pages)", 500);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      project_id, 
      element_id, 
      display_name, 
      description,
      associated_forms = [],
      associated_buttons = [],
      default_back_button = false
    } = body;

    if (!project_id || !element_id || !display_name) {
      return errorResponse("Missing required fields", 400);
    }

    // Validate that associated forms and buttons exist in the project
    if (associated_forms.length > 0 || associated_buttons.length > 0) {
      const { data: existingElements, error: checkError } = await supabase
        .from("elements")
        .select("element_id, type")
        .eq("project_id", project_id)
        .in("element_id", [...associated_forms, ...associated_buttons]);

      if (checkError) throw checkError;

      const existingIds = new Set(existingElements?.map(e => e.element_id) || []);
      
      // Verify forms
      for (const formId of associated_forms) {
        const element = existingElements?.find(e => e.element_id === formId);
        if (!element || element.type !== "form") {
          return errorResponse(`Form ${formId} not found in project`, 400);
        }
      }

      // Verify buttons
      for (const buttonId of associated_buttons) {
        const element = existingElements?.find(e => e.element_id === buttonId);
        if (!element || element.type !== "button") {
          return errorResponse(`Button ${buttonId} not found in project`, 400);
        }
      }
    }

    // Store page associations in button_actions JSONB field
    const button_actions = {
      page_elements: {
        forms: associated_forms || [],
        buttons: associated_buttons || [],
        default_back_button: default_back_button || false
      }
    };

    const { data, error } = await supabase
      .from("elements")
      .insert([
        {
          project_id,
          type: "page",
          element_id,
          display_name,
          description,
          button_actions,
        },
      ])
      .select("*")
      .single();

    if (error) throw error;
    return jsonResponse({ page: data });
  } catch (err) {
    console.error("POST /api/pages error:", err);
    return errorResponse("Internal Server Error (/api/pages)", 500);
  }
}
