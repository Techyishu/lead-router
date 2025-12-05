import { NextRequest, NextResponse } from "next/server";
import { createServerAdminClient, createServerClient } from "@/lib/supabase-server";
import { getWorkspaceIdFromSession, isWorkspaceOwner } from "@/lib/session-helpers";
import { sendEmail } from "@/lib/api-helpers";
import { randomBytes } from "crypto";

/**
 * POST /api/salespeople
 * 
 * Creates a new salesperson user or sends an invitation if the user already exists.
 * 
 * Behavior:
 * - For new users: Creates auth user, profile, workspace membership, and salesperson record
 * - For existing users: Creates an invitation record and sends email (does NOT modify user account)
 * 
 * Security:
 * - Only workspace owners can create salespeople
 * - Existing users are NOT linked without consent - they must accept invitation via token
 * - Passwords are only used for new user creation, never for existing users
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      email,
      whatsapp,
      password,
    }: {
      name?: string;
      email?: string;
      whatsapp?: string;
      password?: string;
    } = body;

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required" },
        { status: 400 }
      );
    }

    const workspaceId = await getWorkspaceIdFromSession();

    if (!workspaceId) {
      return NextResponse.json(
        { error: "No workspace found for current user" },
        { status: 401 }
      );
    }

    const owner = await isWorkspaceOwner(workspaceId);
    if (!owner) {
      return NextResponse.json(
        { error: "Only workspace owners can create salespeople users" },
        { status: 403 }
      );
    }

    // Get current user (inviter) for logging and invitation record
    const supabase = await createServerClient();
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();

    if (!currentUser) {
      console.error("[POST /api/salespeople] No authenticated user found");
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const adminClient = createServerAdminClient();

    // Validate password if provided (required for new users)
    // We'll check if user exists first, but password validation happens here
    if (!password) {
      // Password might not be needed if user exists - we'll check that below
      // But for now, we require it to attempt user creation
      return NextResponse.json(
        { error: "Password is required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    // Try to create user - if email_exists error, user already exists
    // This is the most reliable way to check user existence
    const { data: createdUser, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          name,
          role: "salesperson",
        },
      });

    if (createdUser?.user) {
      // User was created successfully - it's a new user
      console.log(
        `[POST /api/salespeople] Creating new user ${email} for workspace ${workspaceId}`
      );
      
      const userId = createdUser.user.id;
      
      // Data consistency note: These operations (profile, membership, salesperson) are not
      // wrapped in a database transaction due to Supabase JS client limitations.
      // We implement cleanup/rollback logic at each step to minimize orphaned data:
      // - If membership fails: cleanup profile
      // - If salesperson fails: cleanup membership
      // - Auth user cannot be easily deleted, but this is acceptable as it's the first step
      
      // Ensure a profile row exists
      const { error: profileError } = await adminClient
        .from("profiles")
        .upsert(
          {
            id: userId,
            email,
            name,
          },
          { onConflict: "id" }
        );

      if (profileError) {
        console.error(
          "[POST /api/salespeople] Error ensuring profile exists:",
          profileError
        );
        return NextResponse.json(
          {
            error: "Failed to create user profile",
            details: profileError.message,
          },
          { status: 500 }
        );
      }

      // Check if user is already a member of this workspace
      const { data: existingMembership } = await adminClient
        .from("users_workspaces")
        .select("id, role")
        .eq("workspace_id", workspaceId)
        .eq("user_id", userId)
        .maybeSingle();

      if (existingMembership) {
        console.log(
          `[POST /api/salespeople] User ${userId} already a member of workspace ${workspaceId}`
        );
        // User is already a member - continue with salesperson record creation
        // This handles the case where user was added through another path
      } else {
        // Add user as member of this workspace
        // Primary key is (workspace_id, user_id), so upsert will handle conflicts
        const { error: membershipError } = await adminClient
          .from("users_workspaces")
          .upsert(
            {
              workspace_id: workspaceId,
              user_id: userId,
              role: "salesperson",
            },
            { onConflict: "workspace_id,user_id" }
          );

        if (membershipError) {
          console.error(
            "[POST /api/salespeople] Error creating workspace membership:",
            membershipError
          );
          // Attempt cleanup: delete profile if membership fails
          // Note: Auth user cannot be easily deleted here, but profile cleanup helps prevent orphaned data
          try {
            await adminClient.from("profiles").delete().eq("id", userId);
          } catch (cleanupError) {
            console.error(
              "[POST /api/salespeople] Failed to cleanup profile after membership error:",
              cleanupError
            );
          }
          return NextResponse.json(
            {
              error: "Failed to link user to workspace",
              details: membershipError.message,
            },
            { status: 500 }
          );
        }
      }

      // Create salesperson record
      // Check if salesperson already exists for this workspace/email
      const { data: existingSalesperson } = await adminClient
        .from("salespeople")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("email", email)
        .maybeSingle();

      let salesperson;
      if (existingSalesperson) {
        // Update existing salesperson record
        const { data: updatedSalesperson, error: updateError } = await adminClient
          .from("salespeople")
          .update({
            name,
            whatsapp: whatsapp || null,
          })
          .eq("id", existingSalesperson.id)
          .select()
          .single();

        if (updateError || !updatedSalesperson) {
          console.error(
            "[POST /api/salespeople] Error updating salesperson record:",
            updateError
          );
          // Attempt cleanup: remove workspace membership if salesperson update fails
          // This helps maintain data consistency
          try {
            await adminClient
              .from("users_workspaces")
              .delete()
              .eq("workspace_id", workspaceId)
              .eq("user_id", userId);
          } catch (cleanupError) {
            console.error(
              "[POST /api/salespeople] Failed to cleanup membership after salesperson update error:",
              cleanupError
            );
          }
          return NextResponse.json(
            {
              error: "Failed to update salesperson",
              details: updateError?.message,
            },
            { status: 500 }
          );
        }
        salesperson = updatedSalesperson;
      } else {
        // Insert new salesperson record
        const { data: newSalesperson, error: spError } = await adminClient
          .from("salespeople")
          .insert({
            workspace_id: workspaceId,
            name,
            email,
            whatsapp: whatsapp || null,
          })
          .select()
          .single();

        if (spError || !newSalesperson) {
          console.error(
            "[POST /api/salespeople] Error creating salesperson record:",
            spError
          );
          // Attempt cleanup: remove workspace membership if salesperson creation fails
          // This helps maintain data consistency
          try {
            await adminClient
              .from("users_workspaces")
              .delete()
              .eq("workspace_id", workspaceId)
              .eq("user_id", userId);
          } catch (cleanupError) {
            console.error(
              "[POST /api/salespeople] Failed to cleanup membership after salesperson creation error:",
              cleanupError
            );
          }
          return NextResponse.json(
            {
              error: "Failed to create salesperson",
              details: spError?.message,
            },
            { status: 500 }
          );
        }
        salesperson = newSalesperson;
      }

      console.log(
        `[POST /api/salespeople] Successfully created new user ${email} and added to workspace ${workspaceId}`
      );

      return NextResponse.json({ success: true, salesperson }, { status: 201 });
    } else if ((createError as any)?.code === "email_exists") {
      // User already exists - create invitation instead of linking
      // Existing user: Create invitation instead of linking
      console.log(
        `[POST /api/salespeople] User ${email} already exists. Creating invitation instead of linking.`
      );

      // Check if there's already a pending invitation for this email/workspace
      const { data: existingInvitation } = await adminClient
        .from("workspace_invitations")
        .select("id, expires_at")
        .eq("workspace_id", workspaceId)
        .eq("email", email)
        .is("accepted_at", null)
        .maybeSingle();

      if (existingInvitation) {
        const expiresAt = new Date(existingInvitation.expires_at);
        if (expiresAt > new Date()) {
          console.log(
            `[POST /api/salespeople] Pending invitation already exists for ${email} in workspace ${workspaceId}`
          );
          return NextResponse.json(
            {
              error: "An invitation has already been sent to this email address",
              message:
                "Please wait for the user to accept the invitation, or the invitation will expire in 7 days.",
            },
            { status: 409 }
          );
        }
      }

      // Generate secure token for invitation
      const token = randomBytes(32).toString("hex");
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

      // Create invitation record
      const { data: invitation, error: invitationError } = await adminClient
        .from("workspace_invitations")
        .insert({
          workspace_id: workspaceId,
          email,
          token,
          role: "salesperson",
          invited_by: currentUser.id,
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      if (invitationError || !invitation) {
        console.error(
          "[POST /api/salespeople] Failed to create invitation:",
          invitationError
        );
        return NextResponse.json(
          {
            error: "Failed to create invitation",
            details: invitationError?.message,
          },
          { status: 500 }
        );
      }

      // Get workspace name for email
      const { data: workspace } = await adminClient
        .from("workspaces")
        .select("name")
        .eq("id", workspaceId)
        .single();

      const workspaceName = workspace?.name || "the workspace";

      // Send invitation email
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const acceptUrl = `${appUrl}/api/salespeople/invite/accept?token=${token}`;

      const emailSubject = `You've been invited to join ${workspaceName}`;
      const emailHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Workspace Invitation</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2 style="color: #2563eb;">You've been invited to join ${workspaceName}</h2>
          <p>Hello ${name},</p>
          <p>You've been invited to join <strong>${workspaceName}</strong> as a salesperson.</p>
          <p>Click the button below to accept the invitation:</p>
          <p style="margin: 30px 0;">
            <a href="${acceptUrl}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Accept Invitation</a>
          </p>
          <p style="color: #666; font-size: 14px;">
            Or copy and paste this link into your browser:<br>
            <a href="${acceptUrl}" style="color: #2563eb; word-break: break-all;">${acceptUrl}</a>
          </p>
          <p style="color: #666; font-size: 14px; margin-top: 30px;">
            This invitation will expire in 7 days.
          </p>
          <p style="color: #666; font-size: 14px; margin-top: 20px;">
            If you didn't expect this invitation, you can safely ignore this email.
          </p>
        </body>
        </html>
      `;

      const emailSent = await sendEmail(email, emailSubject, emailHtml);

      if (!emailSent) {
        console.error(
          `[POST /api/salespeople] Failed to send invitation email to ${email}`
        );
        // Don't fail the request, invitation is created
      } else {
        console.log(
          `[POST /api/salespeople] Invitation email sent to ${email} for workspace ${workspaceId}`
        );
      }

      // Create salesperson record (will be linked when invitation is accepted)
      const { data: salesperson, error: spError } = await adminClient
        .from("salespeople")
        .insert({
          workspace_id: workspaceId,
          name,
          email,
          whatsapp: whatsapp || null,
        })
        .select()
        .single();

      if (spError && spError.code !== "23505") {
        // 23505 is unique constraint violation (email already exists as salesperson)
        console.error(
          "[POST /api/salespeople] Error creating salesperson record:",
          spError
        );
        // Don't fail, invitation is created
      }

      return NextResponse.json(
        {
          success: true,
          invitation: {
            id: invitation.id,
            email: invitation.email,
            expires_at: invitation.expires_at,
          },
          message:
            "An invitation has been sent to the user. They must accept it before being added to the workspace.",
        },
        { status: 201 }
      );
    } else {
      // Some other error
      console.error(
        "[POST /api/salespeople] Error creating salesperson user:",
        createError
      );
      return NextResponse.json(
        {
          error: "Failed to create salesperson user",
          details: createError?.message,
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("[POST /api/salespeople] Unexpected error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}


