import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const BUCKET_PERFILES =
  process.env.SUPABASE_STORAGE_BUCKET_PERFILES || "Perfiles";

export const BUCKET_EVIDENCIAS =
  process.env.SUPABASE_STORAGE_BUCKET_EVIDENCIAS || "evidencias";

let supabaseAdminClient: SupabaseClient | undefined;

export function getSupabaseAdmin(): SupabaseClient {
  if (supabaseAdminClient) {
    return supabaseAdminClient;
  }

  const rawUrl = process.env.SUPABASE_URL?.trim().replace(/^['"]|['"]$/g, "");
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim().replace(
    /^['"]|['"]$/g,
    "",
  );

  if (!rawUrl || !serviceRoleKey) {
    throw new Error(
      "Faltan las variables de entorno SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.",
    );
  }

  // Quita "/rest/v1" o barras finales si se copiaron desde Data API por error
  const url = rawUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");

  supabaseAdminClient = createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return supabaseAdminClient;
}
