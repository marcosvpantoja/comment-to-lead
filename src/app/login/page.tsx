import Image from "next/image";
import { login } from "./actions";
import { Body, Button, Caption, Field, H2, Surface, Tag } from "@/components/ds";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; erro?: string }>;
}) {
  const { next, erro } = await searchParams;

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Surface>
          <Image src="/logo-29.png" alt="29" width={48} height={48} className="h-12 w-12 rounded-full object-cover" priority />
          <H2 className="mt-6">comment-to-lead</H2>
          <Body className="mt-2 text-foreground/60">
            Do comentário no Instagram ao lead qualificado.
          </Body>

          {erro && <Tag className="mt-5 text-[#EE5E37]">Senha incorreta</Tag>}

          <form action={login} className="mt-6 flex flex-col gap-4">
            <input type="hidden" name="next" value={next ?? "/"} />
            <Field label="Senha" type="password" name="password" placeholder="Digite a senha" required autoFocus />
            <Button type="submit">Entrar</Button>
          </form>
        </Surface>
        <Caption className="mt-6 block text-center">29Tech</Caption>
      </div>
    </main>
  );
}
