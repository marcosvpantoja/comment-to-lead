import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Copy, ExternalLink, Loader2, Trash2, Users } from "lucide-react";

const PASS_KEY = "29tech_admin_pass";

interface Funnel {
  id: string;
  name: string;
  slug: string;
  destination_url: string;
  active: boolean;
  created_at: string;
  lead_count: number;
}

interface Lead {
  id: string;
  nome: string;
  empresa: string | null;
  faturamento: string | null;
  email: string | null;
  ia: string | null;
  whatsapp: string | null;
  created_at: string;
}

const AdminPage = () => {
  const [password, setPassword] = useState<string | null>(() => sessionStorage.getItem(PASS_KEY));
  const [passInput, setPassInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [funnels, setFunnels] = useState<Funnel[]>([]);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [destination, setDestination] = useState("");
  const [creating, setCreating] = useState(false);
  const [leadsFor, setLeadsFor] = useState<Funnel | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);

  const call = useCallback(
    async (payload: Record<string, unknown>, pass?: string) => {
      const { data, error } = await supabase.functions.invoke("admin-funnels", {
        body: { ...payload, password: pass ?? password },
      });
      if (error) {
        const ctx = (error as { context?: { text?: () => Promise<string> } }).context;
        const details = ctx?.text ? await ctx.text() : null;

        let message = "Falha na requisição";
        try {
          message = JSON.parse(details ?? "{}").error ?? message;
        } catch {
          /* ignore */
        }
        throw new Error(message);
      }
      if (data?.error) throw new Error(data.error);
      return data;
    },
    [password],
  );

  const refresh = useCallback(async () => {
    if (!password) return;
    setLoading(true);
    try {
      const data = await call({ action: "list" });
      setFunnels(data.funnels ?? []);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erro ao carregar funis");
      if (e instanceof Error && e.message.includes("Senha")) {
        sessionStorage.removeItem(PASS_KEY);
        setPassword(null);
      }
    } finally {
      setLoading(false);
    }
  }, [call, password]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    try {
      await call({ action: "login" }, passInput);
      sessionStorage.setItem(PASS_KEY, passInput);
      setPassword(passInput);
      setPassInput("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Senha inválida");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await call({ action: "create", name, destination_url: destination });
      setName("");
      setDestination("");
      toast.success("Funil criado");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao criar funil");
    } finally {
      setCreating(false);
    }
  };

  const toggleActive = async (f: Funnel) => {
    try {
      await call({ action: "update", id: f.id, active: !f.active });
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao atualizar");
    }
  };

  const removeFunnel = async (f: Funnel) => {
    if (!confirm(`Excluir o funil "${f.name}" e seus leads?`)) return;
    try {
      await call({ action: "delete", id: f.id });
      toast.success("Funil excluído");
      if (leadsFor?.id === f.id) setLeadsFor(null);
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao excluir");
    }
  };

  const openLeads = async (f: Funnel) => {
    setLeadsFor(f);
    setLeadsLoading(true);
    try {
      const data = await call({ action: "leads", id: f.id });
      setLeads(data.leads ?? []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao carregar leads");
    } finally {
      setLeadsLoading(false);
    }
  };

  const publicUrl = (slug: string) => `${window.location.origin}/f/${slug}`;

  if (!password) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background px-6">
        <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
          <h1 className="text-2xl font-semibold text-foreground">Central de Funis 29Tech</h1>
          <p className="text-sm text-muted-foreground">Informe a senha de acesso.</p>
          <Input
            type="password"
            value={passInput}
            onChange={(e) => setPassInput(e.target.value)}
            placeholder="Senha"
            autoFocus
            required
          />
          <Button type="submit" className="w-full" disabled={authLoading}>
            {authLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Entrar"}
          </Button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background px-6 py-10">
      <div className="mx-auto w-full max-w-5xl space-y-10">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold text-foreground">Central de Funis</h1>
            <p className="text-sm text-muted-foreground">
              Cole o link de resultado e receba um link com o chat plugado na frente.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => {
              sessionStorage.removeItem(PASS_KEY);
              setPassword(null);
            }}
          >
            Sair
          </Button>
        </header>

        <section className="rounded-xl border border-border p-5">
          <h2 className="mb-4 text-lg font-medium text-foreground">Novo funil</h2>
          <form onSubmit={handleCreate} className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome do funil"
              maxLength={120}
              required
            />
            <Input
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="https://link-de-resultado.com"
              type="url"
              required
            />
            <Button type="submit" disabled={creating} className="sm:w-40">
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Gerar link"}
            </Button>
          </form>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-medium text-foreground">Funis</h2>
          {loading && <p className="text-sm text-muted-foreground">Carregando…</p>}
          {!loading && funnels.length === 0 && (
            <p className="text-sm text-muted-foreground">Nenhum funil criado ainda.</p>
          )}
          {funnels.map((f) => (
            <article key={f.id} className="rounded-xl border border-border p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-medium text-foreground">{f.name}</h3>
                  <a
                    href={f.destination_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span className="truncate">{f.destination_url}</span>
                  </a>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs ${
                    f.active ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {f.active ? "Ativo" : "Inativo"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <code className="flex-1 min-w-0 truncate rounded-md bg-muted px-3 py-2 text-xs text-foreground">
                  {publicUrl(f.slug)}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    void navigator.clipboard.writeText(publicUrl(f.slug));
                    toast.success("Link copiado");
                  }}
                >
                  <Copy className="mr-1 h-3.5 w-3.5" /> Copiar
                </Button>
                <Button variant="outline" size="sm" onClick={() => openLeads(f)}>
                  <Users className="mr-1 h-3.5 w-3.5" /> Leads ({f.lead_count})
                </Button>
                <Button variant="outline" size="sm" onClick={() => toggleActive(f)}>
                  {f.active ? "Desativar" : "Ativar"}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => removeFunnel(f)}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </article>
          ))}
        </section>

        {leadsFor && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-foreground">Leads · {leadsFor.name}</h2>
              <Button variant="ghost" size="sm" onClick={() => setLeadsFor(null)}>
                Fechar
              </Button>
            </div>
            {leadsLoading ? (
              <p className="text-sm text-muted-foreground">Carregando leads…</p>
            ) : leads.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nenhum lead ainda.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="px-3 py-2">Nome</th>
                      <th className="px-3 py-2">Empresa</th>
                      <th className="px-3 py-2">Faturamento</th>
                      <th className="px-3 py-2">E-mail</th>
                      <th className="px-3 py-2">IA</th>
                      <th className="px-3 py-2">WhatsApp</th>
                      <th className="px-3 py-2">Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((l) => (
                      <tr key={l.id} className="border-t border-border">
                        <td className="px-3 py-2">{l.nome}</td>
                        <td className="px-3 py-2">{l.empresa}</td>
                        <td className="px-3 py-2">{l.faturamento}</td>
                        <td className="px-3 py-2">{l.email}</td>
                        <td className="px-3 py-2">{l.ia}</td>
                        <td className="px-3 py-2">{l.whatsapp}</td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          {new Date(l.created_at).toLocaleString("pt-BR")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
};

export default AdminPage;
