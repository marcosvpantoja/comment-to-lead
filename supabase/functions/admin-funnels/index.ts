import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "funil";

const isValidUrl = (value: unknown) => {
  if (typeof value !== "string") return false;
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json().catch(() => ({}));
    const password = body?.password;
    const expected = Deno.env.get("ADMIN_PASSWORD");

    if (!expected || typeof password !== "string" || password !== expected) {
      return json({ error: "Senha inválida" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const action = body?.action;

    if (action === "login") return json({ ok: true });

    if (action === "list") {
      const { data: funnels, error } = await supabase
        .from("funnels")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) return json({ error: error.message }, 500);

      const { data: leads, error: leadsError } = await supabase
        .from("funnel_leads")
        .select("funnel_id");
      if (leadsError) return json({ error: leadsError.message }, 500);

      const counts: Record<string, number> = {};
      for (const l of leads ?? []) counts[l.funnel_id] = (counts[l.funnel_id] ?? 0) + 1;

      return json({
        funnels: (funnels ?? []).map((f) => ({ ...f, lead_count: counts[f.id] ?? 0 })),
      });
    }

    if (action === "create") {
      const name = typeof body?.name === "string" ? body.name.trim().slice(0, 120) : "";
      const destination = body?.destination_url;
      if (!name) return json({ error: "Informe o nome do funil" }, 400);
      if (!isValidUrl(destination)) return json({ error: "Informe um link válido (http/https)" }, 400);

      const base = slugify(name);
      let slug = base;
      for (let i = 0; i < 20; i++) {
        const { data: existing } = await supabase
          .from("funnels")
          .select("id")
          .eq("slug", slug)
          .maybeSingle();
        if (!existing) break;
        slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
      }

      const { data, error } = await supabase
        .from("funnels")
        .insert({ name, slug, destination_url: destination })
        .select()
        .single();
      if (error) return json({ error: error.message }, 500);
      return json({ funnel: data });
    }

    if (action === "update") {
      const id = body?.id;
      if (typeof id !== "string") return json({ error: "Funil inválido" }, 400);
      const patch: Record<string, unknown> = {};
      if (typeof body?.name === "string" && body.name.trim()) patch.name = body.name.trim().slice(0, 120);
      if (body?.destination_url !== undefined) {
        if (!isValidUrl(body.destination_url)) return json({ error: "Link inválido" }, 400);
        patch.destination_url = body.destination_url;
      }
      if (typeof body?.active === "boolean") patch.active = body.active;
      if (!Object.keys(patch).length) return json({ error: "Nada para atualizar" }, 400);

      const { data, error } = await supabase
        .from("funnels")
        .update(patch)
        .eq("id", id)
        .select()
        .single();
      if (error) return json({ error: error.message }, 500);
      return json({ funnel: data });
    }

    if (action === "delete") {
      const id = body?.id;
      if (typeof id !== "string") return json({ error: "Funil inválido" }, 400);
      const { error } = await supabase.from("funnels").delete().eq("id", id);
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true });
    }

    if (action === "leads") {
      const id = body?.id;
      if (typeof id !== "string") return json({ error: "Funil inválido" }, 400);
      const { data, error } = await supabase
        .from("funnel_leads")
        .select("*")
        .eq("funnel_id", id)
        .order("created_at", { ascending: false });
      if (error) return json({ error: error.message }, 500);
      return json({ leads: data ?? [] });
    }

    return json({ error: "Ação desconhecida" }, 400);
  } catch (e) {
    console.error("admin-funnels error:", e);
    return json({ error: e instanceof Error ? e.message : "Erro desconhecido" }, 500);
  }
});
