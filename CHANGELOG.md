# Changelog

## 1.0.0

### Adicionado

- Site em português, inglês e espanhol com planos, reservas e solicitações de inscrição no boletim.
- Pré-renderização da página principal com metadados sociais, canonical, sitemap e controle explícito de indexação.
- Gates de release no Docker e no GitHub Actions para orçamento de bundles, Lighthouse, acessibilidade automatizada e compatibilidade dos e-mails.

### Alterado

- Os formulários usam Cloudflare Pages Functions, D1 e a API HTTPS do Mailtrap. Sandbox e produção têm configurações independentes.
- As notificações conservam a identidade do clube, com versões HTML e texto puro, logo incorporada e Reply-To do visitante.
- Ícones carregam em uma fonte menor com o mesmo desenho. A navegação por teclado tem atalho para o conteúdo e alvos de interação maiores no rodapé.

### Corrigido

- Validação de entradas, proteção contra spam e deduplicação de solicitações.
- Indexação desligada por padrão em builds de desenvolvimento, demonstração e homologação.
- Cache e cabeçalhos de segurança aplicados conforme o tipo de resposta.
