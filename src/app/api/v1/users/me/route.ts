import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import pool from "@/lib/db";
import { authOptions } from "@/lib/auth";
import { withErrorHandler, withCsrf } from "@/server/middleware";
import type { ApiResponse } from "@/types";

const patchSchema = z.object({
  email: z.string().email("Invalid email address").nullable().optional(),
  emailNotificationsEnabled: z.boolean().optional(),
});

export const PATCH = withErrorHandler(
  withCsrf(async (req: NextRequest) => {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const userId = (session.user as { id: string }).id;
    const { email, emailNotificationsEnabled } = parsed.data;

    // Build dynamic SET clause from provided fields only
    const setClauses: string[] = [];
    const values: unknown[] = [];

    if (email !== undefined) {
      values.push(email);
      setClauses.push(`email = $${values.length}`);
    }
    if (emailNotificationsEnabled !== undefined) {
      values.push(emailNotificationsEnabled);
      setClauses.push(`email_notifications_enabled = $${values.length}`);
    }

    if (setClauses.length === 0) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "No fields to update" },
        { status: 400 }
      );
    }

    values.push(userId);
    const { rows } = await pool.query<{
      id: string;
      email: string | null;
      email_notifications_enabled: boolean;
    }>(
      `UPDATE users SET ${setClauses.join(", ")}, updated_at = NOW()
       WHERE id = $${values.length}
       RETURNING id, email, email_notifications_enabled`,
      values
    );

    if (rows.length === 0) {
      return NextResponse.json<ApiResponse<never>>(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse<{ email: string | null; emailNotificationsEnabled: boolean }>>({
      success: true,
      data: {
        email: rows[0].email,
        emailNotificationsEnabled: rows[0].email_notifications_enabled,
      },
    });
  })
);
