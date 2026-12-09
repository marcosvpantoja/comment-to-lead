const CONTACT_EMAIL = process.env.CONTACT_EMAIL ?? "contato@example.com";

export default function ExclusaoDeDadosPage() {
  return (
    <main className="mx-auto max-w-2xl p-6 text-sm leading-relaxed text-gray-700">
      <h1 className="mb-4 text-4xl font-light tracking-tight">Exclusão de Dados</h1>

      <p className="mb-4">
        Se você interagiu com a automação (comentou uma palavra-chave,
        respondeu a um story ou enviou uma DM) e quer que seus dados sejam
        apagados do banco de dados desta aplicação, envie um e-mail para{" "}
        <a
          href={`mailto:${CONTACT_EMAIL}?subject=Exclus%C3%A3o%20de%20dados`}
          className="text-blue-600 underline"
        >
          {CONTACT_EMAIL}
        </a>{" "}
        informando o seu @ do Instagram.
      </p>

      <p>
        O pedido será processado em até 15 dias e você receberá uma
        confirmação por e-mail quando os dados forem removidos.
      </p>
    </main>
  );
}
