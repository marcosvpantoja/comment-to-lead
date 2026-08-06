# ManyChat Freemium Extended

Central de funis de chat da 29Tech: uma alternativa enxuta ao ManyChat para criar links em que um **chat de qualificação** conversa com o lead antes de levá-lo ao conteúdo final (vídeo, material, página de vendas).

## Funcionalidades

- **Painel admin** protegido por senha para criar, editar e desativar funis
- **Link público por funil:** o visitante passa pelo chat de qualificação e depois é redirecionado ao destino configurado
- **Respostas salvas** no Supabase e lead enviado para planilha via Google Apps Script
- **Edge function `admin-funnels`** valida a senha do admin no servidor, sem expor nada no front

## Stack

React 18 · Vite · TypeScript · Tailwind CSS · shadcn/ui · Framer Motion · Supabase (Postgres e Edge Functions) · Google Apps Script

## Como rodar

```sh
cp .env.example .env   # chaves do Supabase
npm install
npm run dev
```

---

Desenvolvido por **Marcos Pantoja** · [29Tech](https://www.vintenove.com)
