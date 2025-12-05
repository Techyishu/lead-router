import { NextRequest, NextResponse } from "next/server";
import { createServerAdminClient, createServerClient } from "@/lib/supabase-server";
import { getWorkspaceIdFromSession } from "@/lib/session-helpers";

/**
 * GET /api/salespeople/invite/accept?token=<token>
 * 
 * Accepts a workspace invitation by token.
 * 
 * Flow:
 * 1. Validates token and checks expiration
 * 2. Verifies user is authenticated and matches invitation email
 * 3. Links user to workspace (creates users_workspaces record)
 * 4. Marks invitation as accepted
 * 5. Redirects to dashboard
 * 
 * Security:
 * - Token must be valid and not expired
 * - User must be authenticated
 * - User email must match invitation email
 * - Invitation can only be accepted once
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      console.error("[GET /api/salespeople/invite/accept] No token provided");
      return NextResponse.redirect(
        new URL("/login?error=Invalid invitation link", request.url)
      );
    }

    const adminClient = createServerAdminClient();

    // Find invitation by token
    const { data: invitation, error: invitationError } = await adminClient
      .from("workspace_invitations")
      .select("*")
      .eq("token", token)
      .is("accepted_at", null)
      .maybeSingle();

    if (invitationError || !invitation) {
      console.error(
        "[GET /api/salespeople/invite/accept] Invalid or already accepted invitation:",
        invitationError
      );
      return NextResponse.redirect(
        new URL("/login?error=Invalid or expired invitation", request.url)
      );
    }

    // Check if invitation is expired
    const expiresAt = new Date(invitation.expires_at);
    if (expiresAt < new Date()) {
      console.error(
        `[GET /api/salespeople/invite/accept] Invitation expired for token ${token}`
      );
      return NextResponse.redirect(
        new URL("/login?error=Invitation has expired", request.url)
      );
    }

    // Get authenticated user
    const supabase = await createServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error(
        "[GET /api/salespeople/invite/accept] User not authenticated:",
        authError
      );
      // Redirect to login with invitation token preserved
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("invite_token", token);
      loginUrl.searchParams.set(
        "error",
        "Please log in to accept the invitation"
      );
      return NextResponse.redirect(loginUrl);
    }

    // Verify user email matches invitation email
    if (user.email?.toLowerCase() !== invitation.email.toLowerCase()) {
      console.error(
        `[GET /api/salespeople/invite/accept] Email mismatch: user ${user.email} != invitation ${invitation.email}`
      );
      return NextResponse.redirect(
        new URL(
          "/login?error=This invitation is for a different email address",
          request.url
        )
      );
    }

    // Check if user is already a member of this workspace
    const { data: existingMembership } = await adminClient
      .from("users_workspaces")
      .select("id")
      .eq("workspace_id", invitation.workspace_id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingMembership) {
      console.log(
        `[GET /api/salespeople/invite/accept] User ${user.id} already member of workspace ${invitation.workspace_id}, marking invitation as accepted`
      );
      // Mark invitation as accepted even if already a member
      await adminClient
        .from("workspace_invitations")
        .update({ accepted_at: new Date().toISOString() })
        .eq("id", invitation.id);

      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Ensure profile exists
    await adminClient.from("profiles").upsert(
      {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || user.email?.split("@")[0],
      },
      { onConflict: "id" }
    );

    // Link user to workspace
    const { error: membershipError } = await adminClient
      .from("users_workspaces")
      .insert({
        workspace_id: invitation.workspace_id,
        user_id: user.id,
        role: invitation.role,
      });

    if (membershipError) {
      console.error(
        "[GET /api/salespeople/invite/accept] Error creating workspace membership:",
        membershipError
      );
      return NextResponse.redirect(
        new URL(
          "/login?error=Failed to join workspace. Please contact support.",
          request.url
        )
      );
    }

    // Mark invitation as accepted
    const { error: updateError } = await adminClient
      .from("workspace_invitations")
      .update({ accepted_at: new Date().toISOString() })
      .eq("id", invitation.id);

    if (updateError) {
      console.error(
        "[GET /api/salespeople/invite/accept] Error updating invitation:",
        updateError
      );
      // Don't fail, membership is created
    }

    console.log(
      `[GET /api/salespeople/invite/accept] User ${user.id} successfully accepted invitation and joined workspace ${invitation.workspace_id}`
    );

    // Redirect to dashboard
    return NextResponse.redirect(new URL("/dashboard", request.url));
  } catch (error) {
    console.error("[GET /api/salespeople/invite/accept] Unexpected error:", error);
    return NextResponse.redirect(
      new URL("/login?error=An error occurred", request.url)
    );
  }
}

