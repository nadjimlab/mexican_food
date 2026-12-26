import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function response(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return response({ error: "Method not allowed" }, 405);
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return response({ error: "Authentication required" }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return response({ error: "Server configuration is incomplete" }, 500);

  const callerClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: callerData, error: callerError } = await callerClient.auth.getUser(token);
  const caller = callerData.user;
  if (callerError || !caller?.email_confirmed_at) return response({ error: "Confirmed authentication required" }, 401);
  const callerRole = String(caller.app_metadata?.role || "");
  if (!["owner", "admin"].includes(callerRole)) return response({ error: "Administrator access required" }, 403);

  let input: { action?: string; uid?: string; email?: string; displayName?: string };
  try { input = await req.json(); } catch { return response({ error: "Invalid JSON" }, 400); }
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  if (input.action === "list") {
    const { data, error } = await admin.from("waiters").select("id,display_name,is_active,auth_user_id,last_login_at,created_at").order("created_at");
    if (error) return response({ error: error.message }, 400);
    return response({ waiters: data || [] });
  }

  if (!["grant", "revoke"].includes(String(input.action))) return response({ error: "Unsupported action" }, 400);
  if (callerRole !== "owner") return response({ error: "Only the restaurant owner can grant or revoke waiter access" }, 403);

  let uid = String(input.uid || "").trim();
  if (!uid && input.action === "grant" && input.email) {
    const { data: users, error: usersError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    if (usersError) return response({ error: usersError.message }, 400);
    const match = users.users.find((candidate) => (candidate.email || "").toLowerCase() === String(input.email).trim().toLowerCase());
    if (!match) return response({ error: "Create and confirm this user in Supabase Auth first" }, 404);
    uid = match.id;
  }
  if (!uid || uid === caller.id) return response({ error: "A different Auth user ID is required" }, 400);
  const { data: targetData, error: targetError } = await admin.auth.admin.getUserById(uid);
  const target = targetData.user;
  if (targetError || !target) return response({ error: "Auth user not found" }, 404);

  if (input.action === "grant") {
    const email = String(input.email || "").trim().toLowerCase();
    const displayName = String(input.displayName || target.user_metadata?.display_name || target.email || "").trim().slice(0, 100);
    if (!target.email_confirmed_at || !email || (target.email || "").toLowerCase() !== email || displayName.length < 2) {
      return response({ error: "Use the matching email of a confirmed Auth account and a valid display name" }, 400);
    }
    if (["owner", "admin"].includes(String(target.app_metadata?.role || ""))) return response({ error: "An administrator account cannot be converted to a waiter" }, 409);

    let waiterId = String(target.app_metadata?.waiter_id || "");
    if (waiterId) {
      const { data: existing } = await admin.from("waiters").select("id").eq("id", waiterId).maybeSingle();
      if (!existing) waiterId = "";
    }
    if (!waiterId) {
      const randomSecret = crypto.getRandomValues(new Uint8Array(32));
      const pinHash = Array.from(randomSecret, (byte) => byte.toString(16).padStart(2, "0")).join("");
      const { data: created, error } = await admin.from("waiters").insert({ display_name: displayName, pin_hash: pinHash, is_active: true, auth_user_id: uid }).select("id").single();
      if (error || !created) return response({ error: error?.message || "Could not create waiter record" }, 400);
      waiterId = created.id;
    } else {
      const { error } = await admin.from("waiters").update({ display_name: displayName, is_active: true, auth_user_id: uid }).eq("id", waiterId);
      if (error) return response({ error: error.message }, 400);
    }

    const { error: updateError } = await admin.auth.admin.updateUserById(uid, {
      app_metadata: { ...target.app_metadata, role: "waiter", waiter_id: waiterId },
      user_metadata: { ...target.user_metadata, display_name: displayName },
    });
    if (updateError) {
      await admin.from("waiters").update({ is_active: false }).eq("id", waiterId);
      return response({ error: updateError.message }, 400);
    }
    return response({ success: true, waiterId, uid, displayName, role: "waiter" });
  }

  const waiterId = String(target.app_metadata?.waiter_id || "");
  if (target.app_metadata?.role !== "waiter" || !waiterId) return response({ error: "This account is not an assigned waiter" }, 409);
  const nextMetadata = { ...target.app_metadata };
  delete nextMetadata.role;
  delete nextMetadata.waiter_id;
  const { error: updateError } = await admin.auth.admin.updateUserById(uid, { app_metadata: nextMetadata });
  if (updateError) return response({ error: updateError.message }, 400);
  const { error: disableError } = await admin.from("waiters").update({ is_active: false }).eq("id", waiterId);
  if (disableError) return response({ error: disableError.message }, 400);
  return response({ success: true, waiterId, revoked: true });
});
