import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase-server";
import {
  getWorkspaceIdFromSession,
  isWorkspaceOwner,
} from "@/lib/session-helpers";

type LeadStatusLabel = "New" | "In Progress" | "Won" | "Lost";

const mapLabelToDbStatus = (label: LeadStatusLabel): string => {
  switch (label) {
    case "New":
      return "new";
    case "In Progress":
      return "contacted";
    case "Won":
      return "converted";
    case "Lost":
      return "lost";
    default:
      return "new";
  }
};

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: leadId } = await params;
    const workspaceId = await getWorkspaceIdFromSession();

    if (!workspaceId) {
      return NextResponse.json(
        { error: "No workspace found for current user" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { status } = body as { status?: LeadStatusLabel };

    if (!status) {
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 }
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

    // Load lead to check workspace and owner
    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .select("workspace_id, owner_id")
      .eq("id", leadId)
      .maybeSingle();

    if (leadError || !lead) {
      return NextResponse.json(
        { error: "Lead not found" },
        { status: 404 }
      );
    }

    if (lead.workspace_id !== workspaceId) {
      return NextResponse.json(
        { error: "You do not have access to this lead" },
        { status: 403 }
      );
    }

    const userIsOwner = await isWorkspaceOwner(workspaceId);

    // If user is not workspace owner, ensure they are the assigned salesperson
    if (!userIsOwner) {
      if (!user.email) {
        return NextResponse.json(
          { error: "You do not have access to this lead" },
          { status: 403 }
        );
      }

      const { data: salesperson } = await supabase
        .from("salespeople")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("email", user.email)
        .maybeSingle();

      if (!salesperson || salesperson.id !== lead.owner_id) {
        return NextResponse.json(
          { error: "You can only update leads assigned to you" },
          { status: 403 }
        );
      }
    }

    const dbStatus = mapLabelToDbStatus(status);

    // Get current lead status to track changes
    const { data: currentLead, error: currentLeadError } = await supabase
      .from("leads")
      .select("status, first_contacted_at, created_at")
      .eq("id", leadId)
      .maybeSingle();

    if (currentLeadError) {
      console.error("Error fetching current lead:", currentLeadError);
      return NextResponse.json(
        { error: "Failed to fetch current lead status", details: currentLeadError.message },
        { status: 500 }
      );
    }

    const oldStatus = currentLead?.status || null;
    const updateData: { status: string; first_contacted_at?: string } = {
      status: dbStatus,
    };

    // Track response time: if changing from "new" to "contacted" and first_contacted_at is null
    if (
      oldStatus === "new" &&
      dbStatus === "contacted" &&
      !currentLead?.first_contacted_at
    ) {
      updateData.first_contacted_at = new Date().toISOString();
    }

    const { error: updateError } = await supabase
      .from("leads")
      .update(updateData)
      .eq("id", leadId);

    if (updateError) {
      console.error("Error updating lead:", updateError);
      return NextResponse.json(
        { error: "Failed to update lead", details: updateError.message },
        { status: 500 }
      );
    }

    // Create activity log for status change
    if (oldStatus !== dbStatus) {
      const statusLabels: Record<string, string> = {
        new: "New",
        contacted: "In Progress",
        qualified: "In Progress", // Maps to "In Progress" to match UI (same as /api/leads/route.ts)
        converted: "Won",
        lost: "Lost",
      };

      // Safely get status label with fallback
      const getStatusLabel = (status: string | null): string => {
        if (!status) return "New";
        return statusLabels[status] || status;
      };

      const oldStatusLabel = getStatusLabel(oldStatus);
      const newStatusLabel = statusLabels[dbStatus] || dbStatus;

      const { error: activityError } = await supabase.from("lead_activities").insert({
        lead_id: leadId,
        user_id: user.id,
        activity_type: "status_change",
        description: `Status changed from ${oldStatusLabel} to ${newStatusLabel}`,
        metadata: {
          old_status: oldStatus,
          new_status: dbStatus,
        },
      });

      if (activityError) {
        console.error("Failed to log activity:", activityError);
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/leads/by-id/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: leadId } = await params;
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

    // Load lead to check workspace
    const { data: lead, error: leadError } = await supabase
      .from("leads")
      .select("workspace_id, name")
      .eq("id", leadId)
      .maybeSingle();

    if (leadError || !lead) {
      return NextResponse.json(
        { error: "Lead not found" },
        { status: 404 }
      );
    }

    if (lead.workspace_id !== workspaceId) {
      return NextResponse.json(
        { error: "You do not have access to this lead" },
        { status: 403 }
      );
    }

    // Only workspace owners can delete leads
    const userIsOwner = await isWorkspaceOwner(workspaceId);
    if (!userIsOwner) {
      return NextResponse.json(
        { error: "Only workspace owners can delete leads" },
        { status: 403 }
      );
    }

    // Delete related records first (notes, activities)
    await supabase.from("lead_notes").delete().eq("lead_id", leadId);
    await supabase.from("lead_activities").delete().eq("lead_id", leadId);

    // Delete the lead
    const { error: deleteError } = await supabase
      .from("leads")
      .delete()
      .eq("id", leadId);

    if (deleteError) {
      console.error("Error deleting lead:", deleteError);
      return NextResponse.json(
        { error: "Failed to delete lead", details: deleteError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/leads/by-id/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


