import Image from "next/image";
import { login } from "./actions";
import { LockIcon, AlertIcon } from "@/components/icons";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; erro?: string }>;
}) {
  const { next, erro } = await searchParams;

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6">
      <div className="pointer-events-none absolute inset-0">
        <div className="glow-a absolute -top-40 -left-40 h-96 w-96 rounded-full bg-brand/25 blur-[120px]" />
        <div className="glow-b absolute -right-32 bottom-0 h-[28rem] w-[28rem] rounded-full bg-brand/10 blur-[140px]" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: "radial-gradient(circle, var(--brand) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div className="relative w-full max-w-sm">
        <div className="rounded-2xl border border-border bg-surface/80 p-8 shadow-2xl shadow-black/50 backdrop-blur-xl">
          <div className="mb-7 flex flex-col items-center gap-3 text-center">
            <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl shadow-lg shadow-brand/30">
              <Image src="/logo-29.png" alt="29" width={64} height={64} className="h-full w-full object-cover" priority />
            </span>
            <div>
              <h1 className="text-xl font-bold tracking-tight">ManyChat da 29</h1>
              <p className="mt-1 text-sm leading-snug text-foreground/50">
                Automação de comentários e DMs do Instagram, formulários de qualificação e
                dashboard de métricas
              </p>
            </div>
          </div>

          {erro && (
            <p className="mb-4 flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2.5 text-sm font-medium text-red-400">
              <AlertIcon className="shrink-0" />
              Senha incorreta.
            </p>
          )}

          <form action={login} className="flex flex-col gap-3">
            <input type="hidden" name="next" value={next ?? "/"} />
            <div className="relative">
              <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-foreground/30" />
              <input
                type="password"
                name="password"
                placeholder="Senha"
                required
                autoFocus
                className="w-full rounded-lg border border-border bg-background py-2.5 pl-10 pr-3 text-sm outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>
            <button
              type="submit"
              className="brand-gradient rounded-lg px-3 py-2.5 text-sm font-semibold text-white shadow-sm shadow-brand/30 transition-opacity hover:opacity-90"
            >
              Entrar
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-foreground/30">29Tech</p>
      </div>

      <style>{`
        @keyframes login-glow-a {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(40px, 30px) scale(1.15); }
        }
        @keyframes login-glow-b {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-30px, -35px) scale(1.1); }
        }
        .glow-a { animation: login-glow-a 14s ease-in-out infinite; }
        .glow-b { animation: login-glow-b 16s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .glow-a, .glow-b { animation: none; }
        }
      `}</style>
    </main>
  );
}
