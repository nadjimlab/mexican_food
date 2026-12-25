import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "Method not allowed" }, 405);

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return response({ error: "Authentication required" }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return response({ error: "Server authentication is not configured" }, 500);
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: callerData, error: callerError } = await callerClient.auth.getUser(token);
  const caller = callerData.user;
  if (callerError || !caller || !caller.email_confirmed_at) {
    return response({ error: "A confirmed authenticated account is required" }, 401);
  }
  const callerRole = String(caller.app_metadata?.role || "");
  if (!["owner", "admin"].includes(callerRole)) {
    return response({ error: "An authorized restaurant administrator is required" }, 403);
  }

  let input: { action?: string; uid?: string; email?: string; displayName?: string };
  try {
    input = await req.json();
  } catch {
    return response({ error: "Invalid JSON body" }, 400);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  if (input.action === "list") {
    const { data, error } = await adminClient.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (error) return response({ error: error.message }, 400);
    const admins = data.users
      .filter((user) => ["owner", "admin"].includes(String(user.app_metadata?.role || "")))
      .map((user) => ({
        uid: user.id,
        email: user.email || "",
        displayName: String(user.user_metadata?.display_name || user.user_metadata?.full_name || user.email || "Admin"),
        role: user.app_metadata?.role === "owner" ? "owner" : "manager",
        createdAt: user.created_at,
      }));
    return response({ admins });
  }

  if (input.action === "grant" || input.action === "revoke") {
    if (callerRole !== "owner") {
      return response({ error: "Only the restaurant owner can grant or revoke administrator access" }, 403);
    }
  }

  if (input.action === "grant") {
    const uid = String(input.uid || "").trim();
    const email = String(input.email || "").trim().toLowerCase();
    const displayName = String(input.displayName || "").trim().slice(0, 100);
    if (!uid || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response({ error: "A valid user ID and email are required" }, 400);
    }
    if (uid === caller.id) return response({ error: "The owner already has full access" }, 400);

    const { data: targetData, error: targetError } = await adminClient.auth.admin.getUserById(uid);
    if (targetError || !targetData.user) return response({ error: "Create the user in Supabase Auth before granting access" }, 404);
    const target = targetData.user;
    if ((target.email || "").toLowerCase() !== email) return response({ error: "The email does not match this Auth user ID" }, 400);
    if (!target.email_confirmed_at) return response({ error: "The administrator must confirm their email first" }, 400);
    if (target.app_metadata?.role === "owner") return response({ error: "Owner access cannot be changed here" }, 403);

    const { error: updateError } = await adminClient.auth.admin.updateUserById(uid, {
      app_metadata: { ...target.app_metadata, role: "admin" },
      user_metadata: { ...target.user_metadata, ...(displayName ? { display_name: displayName } : {}) },
    });
    if (updateError) return response({ error: updateError.message }, 400);
    return response({ success: true, uid, email, role: "manager" });
  }

  if (input.action === "revoke") {
    const uid = String(input.uid || "").trim();
    if (!uid) return response({ error: "A user ID is required" }, 400);
    if (uid === caller.id) return response({ error: "The owner cannot revoke their own owner access" }, 403);

    const { data: targetData, error: targetError } = await adminClient.auth.admin.getUserById(uid);
    if (targetError || !targetData.user) return response({ error: "Administrator not found" }, 404);
    const target = targetData.user;
    if (target.app_metadata?.role === "owner") return response({ error: "Owner access cannot be revoked" }, 403);
    if (target.app_metadata?.role !== "admin") return response({ error: "This account is not an authorized administrator" }, 400);

    const nextMetadata = { ...target.app_metadata };
    delete nextMetadata.role;
    const { error: updateError } = await adminClient.auth.admin.updateUserById(uid, {
      app_metadata: nextMetadata,
    });
    if (updateError) return response({ error: updateError.message }, 400);
    return response({ success: true, uid, revoked: true });
  }

  return response({ error: "Unsupported action" }, 400);
});
