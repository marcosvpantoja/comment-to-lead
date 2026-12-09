const CONTACT_EMAIL = process.env.CONTACT_EMAIL ?? "contato@example.com";

export default function PrivacidadePage() {
  return (
    <main className="mx-auto max-w-2xl p-6 text-sm leading-relaxed text-gray-700">
      <h1 className="mb-4 text-4xl font-light tracking-tight">Política de Privacidade</h1>

      <p className="mb-4">
        Este aplicativo automatiza respostas no Instagram: quando alguém
        comenta uma palavra-chave em um post/reels, responde a um story ou
        envia uma DM, o sistema pode enviar uma mensagem direta automática em
        nome da conta do Instagram conectada.
      </p>

      <h2 className="mb-2 mt-6 text-2xl font-light tracking-tight">
        Quais dados coletamos
      </h2>
      <p className="mb-4">
        Armazenamos o ID e o nome de usuário do Instagram de quem interage
        (comenta ou envia mensagem), o conteúdo da interação necessário para
        identificar a palavra-chave, e o histórico de mensagens enviadas pela
        automação. Também armazenamos o token de acesso da conta do
        Instagram conectada, usado apenas para enviar as mensagens
        configuradas pelo dono da conta.
      </p>

      <h2 className="mb-2 mt-6 text-2xl font-light tracking-tight">
        Como usamos esses dados
      </h2>
      <p className="mb-4">
        Os dados são usados exclusivamente para operar a automação: decidir
        se uma mensagem deve ser enviada, evitar envios duplicados e
        respeitar os limites da API do Instagram. Não vendemos, compartilhamos
        ou usamos esses dados para publicidade.
      </p>

      <h2 className="mb-2 mt-6 text-2xl font-light tracking-tight">
        Onde os dados ficam armazenados
      </h2>
      <p className="mb-4">
        Os dados ficam em um banco de dados privado (Supabase), acessível
        apenas pelo servidor da aplicação. Nenhum dado é acessível
        diretamente pelo navegador.
      </p>

      <h2 className="mb-2 mt-6 text-2xl font-light tracking-tight">
        Exclusão de dados
      </h2>
      <p className="mb-4">
        Para solicitar a exclusão dos seus dados, veja a página{" "}
        <a href="/exclusao-de-dados" className="text-blue-600 underline">
          Exclusão de Dados
        </a>
        .
      </p>

      <h2 className="mb-2 mt-6 text-2xl font-light tracking-tight">Contato</h2>
      <p>
        Dúvidas sobre esta política podem ser enviadas para{" "}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="text-blue-600 underline"
        >
          {CONTACT_EMAIL}
        </a>
        .
      </p>
    </main>
  );
}
