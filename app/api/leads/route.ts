import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase-server";
import {
  getWorkspaceIdFromSession,
  isWorkspaceOwner,
} from "@/lib/session-helpers";
import { assignSalespersonRoundRobin } from "@/lib/api-helpers";

// Map database status values to UI column labels
const mapDbStatusToLabel = (status: string | null): LeadStatusLabel => {
  switch (status) {
    case "new":
      return "New";
    case "contacted":
    case "qualified":
      return "In Progress";
    case "converted":
      return "Won";
    case "lost":
      return "Lost";
    default:
      return "New";
  }
};

// UI column labels
export type LeadStatusLabel = "New" | "In Progress" | "Won" | "Lost";

export async function GET() {
  try {
    const workspaceId = await getWorkspaceIdFromSession();
    if (!workspaceId) {
      return NextResponse.json(
        { error: "No workspace found for current user" },
        { status: 401 }
      );
    }

    const supabase = await createServerClient();

    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    const isOwner = await isWorkspaceOwner(workspaceId);

    // If the user is not the workspace owner, try to find a salesperson record
    // and only return leads assigned to them.
    let ownerFilterSalespersonId: string | null = null;

    if (!isOwner && user.email) {
      const { data: salesperson } = await supabase
        .from("salespeople")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("email", user.email)
        .maybeSingle();

      ownerFilterSalespersonId = salesperson?.id ?? null;
    }

    let query = supabase
      .from("leads")
      .select(
        `
        id,
        name,
        email,
        phone,
        source,
        campaign,
        status,
        created_at,
        first_contacted_at,
        owner_id,
        industry,
        ai_score,
        ai_tags,
        ai_first_message_suggestions,
        form_answers,
        salespeople!leads_owner_id_fkey (
          name
        )
      `
      )
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false });

    if (ownerFilterSalespersonId) {
      query = query.eq("owner_id", ownerFilterSalespersonId);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error loading leads:", error);
      return NextResponse.json(
        { error: "Failed to load leads", details: error.message },
        { status: 500 }
      );
    }

    const leads =
      data?.map((lead) => {
        const statusLabel = mapDbStatusToLabel(lead.status);
        const ownerName =
          (lead as any).salespeople?.name ||
          (lead.name as string | null) ||
          "Salesperson";

        const initials = ownerName
          .split(" ")
          .filter(Boolean)
          .map((n: string) => n[0]?.toUpperCase())
          .join("")
          .slice(0, 2);

        const createdAtLabel = lead.created_at
          ? new Date(lead.created_at).toLocaleString()
          : "";

        return {
          id: lead.id as string,
          name: (lead.name as string | null) || "Unnamed lead",
          email: (lead.email as string | null) || "",
          phone: (lead.phone as string | null) || "",
          source: (lead.source as string | null) || "Other",
          campaign: (lead.campaign as string | null) || null,
          status: statusLabel as LeadStatusLabel,
          assignedTo: initials || "SP",
          createdAt: createdAtLabel,
          firstContactedAt: (lead.first_contacted_at as string | null) || null,
          ownerId: (lead.owner_id as string | null) || null,
          aiScore: (lead.ai_score as number | null) || null,
          aiTags: (lead.ai_tags as string[] | null) || [],
          aiSuggestions: (lead.ai_first_message_suggestions as string[] | null) || [],
          formAnswers: (lead.form_answers as Record<string, unknown> | null) || null,
        };
      }) ?? [];

    return NextResponse.json({ leads }, { status: 200 });
  } catch (error) {
    console.error("GET /api/leads error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const workspaceId = await getWorkspaceIdFromSession();
    if (!workspaceId) {
      return NextResponse.json(
        { error: "No workspace found for current user" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, email, phone, source } = body as {
      name?: string;
      email?: string;
      phone?: string;
      source?: string;
    };

    if (!name || !email || !source) {
      return NextResponse.json(
        { error: "Name, email, and source are required" },
        { status: 400 }
      );
    }

    const supabase = await createServerClient();

    // Use the same round-robin helper as the webhook
    const ownerId = await assignSalespersonRoundRobin(workspaceId);

    const { data, error } = await supabase
      .from("leads")
      .insert({
        workspace_id: workspaceId,
        name,
        email,
        phone: phone || null,
        source,
        status: "new",
        owner_id: ownerId,
      })
      .select()
      .single();

    if (error || !data) {
      console.error("Error creating lead:", error);
      return NextResponse.json(
        { error: "Failed to create lead", details: error?.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        lead: {
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          source: data.source,
          status: mapDbStatusToLabel(data.status),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/leads error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


