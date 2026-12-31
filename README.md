# Colégio PJR — Talentos Hub

Site público e painel editorial em React, TypeScript, TanStack Start, Tailwind e Supabase. O build usa Vite e o preset Lovable. Consulte [arquitetura](ARCHITECTURE.md), [operação](SECURITY.md) e [diagnóstico](PLANO-SEGURANCA.md).

## Desenvolvimento isolado

Use Node 24, npm 11, Docker e Supabase CLI. O fluxo de CI usa package-lock.json. O bun.lockb histórico não é atualizado por esse fluxo.

1. Instale com `npm ci`. Inicie `supabase start` em máquina de desenvolvimento. Não vincule o CLI a produção.
2. Crie .env.local a partir de .env.example e substitua todos os campos pelos valores da instância local. Confira também variáveis herdadas no shell. Não use o .env antigo para testes. Chaves de serviço ficam exclusivamente no servidor.
3. Rode `npm run dev -- --host 127.0.0.1 --port 4173`. Use a caixa de e-mail local para ensaiar acesso por convite. As instruções para os modelos de e-mail estão em SECURITY.md.
4. Rode `npm run typecheck`, `npm test`, `npm run build`, `npx playwright install chromium --only-shell`, `npm run e2e` e `node scripts/advisories.mjs`. O Playwright serve dist localmente. Compile primeiro com as variáveis de uma instância descartável e feche o servidor de desenvolvimento. Use também `npm run lint` para acompanhar pendências.
5. No banco local recém-criado execute `psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -v ON_ERROR_STOP=1 -f supabase/tests/permissions.sql`. A suíte usa transação com rollback. Nunca aponte para produção.

## Homologação local com Supabase hospedado

Use `.env.homologacao.local` com as variáveis do exemplo preenchidas para o projeto de homologação. A chave secreta do servidor deve ficar apenas em SUPABASE_SERVICE_ROLE_KEY. Inicie com `npm run homologacao`. O painel fica em http://127.0.0.1:4173/admin/login. Use essa URL em Site URL e Redirect URLs para os e-mails padrão do Supabase. Abra o convite no mesmo computador, confirme, cadastre o aplicativo autenticador e defina a senha. Se o convite expirar, solicite um novo link pelo formulário de recuperação.

Encerre a homologação antes do Playwright, que também usa a porta 4173. Execute testes automatizados apenas com dados fictícios e banco descartável. Nunca publique o servidor de desenvolvimento.

## Entrega

Crie projetos Supabase distintos e Workers separados para homologação e produção. Use variáveis de build e segredos de runtime de cada ambiente, nomes de Worker e domínios exclusivos. Confira a correspondência entre VITE_SUPABASE_URL e SUPABASE_URL. O projeto identificado em config.toml não autoriza deploy. Não publique automaticamente a partir desta branch.

Na homologação, execute o checklist de SECURITY.md e compare telas do site, links, galeria, cadastro de conteúdo, edição e exclusão em desktop e celular. Só promova o mesmo commit após aprovação. Registre versão e responsável. Em falha, restrinja o painel no edge, preserve os dados e corrija por migração incremental. Não reverta para um painel incompatível com MFA.
