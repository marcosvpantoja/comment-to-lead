import { notFound } from "next/navigation";
import Logo, { LogoMark } from "@/components/Logo";
import { navItemClass } from "@/components/ds";
import {
  ArrowButton, Body, Bubble, Button, CardStack, Caption, Field, FlowNode, H1, H2, H3,
  Progress, SearchField, Segmented, SectionHeader, Surface, Tag, TONE, type Tone,
} from "@/components/ds";

export const dynamic = "force-dynamic";

const PALETTE: { name: string; hex: string; tone: Tone | "field" }[] = [
  { name: "Smoky White", hex: "#EFF0F6", tone: "field" },
  { name: "Purple", hex: "#D9B8F3", tone: "lilac" },
  { name: "Old flax", hex: "#DFF37D", tone: "lime" },
  { name: "Jet Black", hex: "#292B2D", tone: "ink" },
  { name: "Royal Blue", hex: "#4558C8", tone: "blue" },
  { name: "Salmon orange", hex: "#EE5E37", tone: "orange" },
];

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6">
      <H1>Design system</H1>
      <Body className="mt-3 max-w-xl text-foreground/60">
        Vitrine dos componentes do comment-to-lead, no estilo da referência. Regras em docs/design/design-system.md.
      </Body>

      <section className="mt-16">
        <SectionHeader index="A" subject="Cores" about="Seis cores. Cada tom identifica um item, não decora." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PALETTE.map((c) => (
            <div key={c.name} className="flex h-40 flex-col justify-between rounded-[32px] p-5 text-sm" style={{ background: c.tone === "field" ? "var(--field)" : TONE[c.tone].bg, color: c.tone === "field" ? "#292b2d" : TONE[c.tone].fg }}>
              <span>{c.name}</span>
              <span className="font-mono text-xs opacity-80">{c.hex}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <SectionHeader index="B" subject="Tipografia" about="Inter, pesos 300 e 400. Escala 48, 36, 24, 16 e 12." />
        <div className="space-y-3">
          <H1>Huge 48</H1><H2>Big 36</H2><H3>Medium 24</H3>
          <Body>Small 16. Texto corrido em peso leve.</Body>
          <Caption>Additional 12</Caption>
        </div>
      </section>

      <section className="mt-16">
        <SectionHeader index="B2" subject="Logo" about="Balão de comentário com um ponto pequeno que vira um ponto maior: do comentário ao lead. Azul e lima, sem texto dentro." />
        <div className="flex flex-wrap items-center gap-8">
          <Logo href="/design-system" size={48} />
          <LogoMark size={96} />
          <LogoMark size={32} />
          <LogoMark size={16} />
        </div>
      </section>

      <section className="mt-16">
        <SectionHeader index="C" subject="Botões e etiquetas" />
        <div className="flex flex-wrap items-center gap-3">
          <Button>Principal</Button>
          <Button variant="secondary">Secundário</Button>
          <Button variant="ghost">Texto</Button>
          <Button disabled>Desativado</Button>
          <ArrowButton href="#" label="Abrir" />
          <Tag>Intermediário</Tag>
          <Tag>26 leads</Tag>
        </div>
        <div className="mt-4"><Segmented items={["Aprender", "Revisar"]} active="Aprender" /></div>
        <div className="mt-6 flex max-w-xs flex-col gap-1">
          <span className={navItemClass(true)}>Painel</span>
          <span className={navItemClass()}>Automações</span>
          <span className={navItemClass()}>Formulários</span>
        </div>
      </section>

      <section className="mt-16">
        <SectionHeader index="D" subject="Campos" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SearchField placeholder="Buscar formulário" />
          <Field label="WhatsApp" placeholder="(11) 90000-0000" hint="Usado só para o contato comercial." />
        </div>
      </section>

      <section className="mt-16">
        <SectionHeader index="E" subject="Cartões" about="Cor chapada, cantos de 32 px, sem sombra. Em lista, empilhados." />
        <div className="grid gap-8 md:grid-cols-2">
          <CardStack
            items={[
              { title: "Material de IA", aside: "ativo", children: <><Tag>128 leads</Tag><Tag>/f/ia</Tag><ArrowButton href="#" label="Abrir" /></> },
              { title: "Guia de processos", aside: "ativo", children: <><Tag>41 leads</Tag><ArrowButton href="#" label="Abrir" /></> },
              { title: "Checklist", aside: "inativo", children: <><Tag>9 leads</Tag><ArrowButton href="#" label="Abrir" /></> },
              { title: "Planilha", aside: "ativo", children: <><Tag>54 leads</Tag><ArrowButton href="#" label="Abrir" /></> },
            ]}
          />
          <div className="space-y-4">
            <Surface>
              <Caption>Conclusão do chat</Caption>
              <H2 className="mt-1">62%</H2>
              <div className="mt-4"><Progress value={62} tone="blue" /></div>
            </Surface>
            <Surface dark>
              <Caption className="text-white/50">Sessões abertas</Caption>
              <H2 className="mt-1">214</H2>
            </Surface>
          </div>
        </div>
      </section>

      <section className="mt-16">
        <SectionHeader index="F" subject="Chat" about="Mensagens curtas, como o formulário em chat." />
        <div className="max-w-md space-y-2">
          <Bubble>Você parou na pergunta 3 de 5.</Bubble>
          <Bubble>Falta pouco para liberar o material.</Bubble>
          <Bubble from="user">Quero continuar</Bubble>
        </div>
      </section>

      <section className="mt-16">
        <SectionHeader index="G" subject="Fluxo" about="Nó claro para passo, escuro para resultado, pílula para tela." />
        <div className="grid max-w-md gap-3">
          <FlowNode>Quando a pessoa comenta a palavra-chave</FlowNode>
          <FlowNode>Quero levar ela ao formulário</FlowNode>
          <FlowNode variant="dark">Para ter um lead que responda à abordagem</FlowNode>
          <div className="flex gap-2"><FlowNode variant="pill">Painel</FlowNode><FlowNode variant="pill">Formulários</FlowNode></div>
        </div>
      </section>

    </main>
  );
}