# Colégio PJR — relatório da refatoração local

**Decisão de implantação** — manter em homologação até validar a integração real, restaurar uma cópia e configurar os serviços externos. Base Git 1250280. O código foi alterado na branch refactor/security-hardening. Nenhuma operação em banco remoto, alteração da main ou publicação em produção foi executada.

## Achados e tratamento

Classificação inicial de impacto potencial. Referências de organização — [OWASP Top 10 2025](https://owasp.org/Top10/2025/) e [ASVS 5.0, alvo nível 2](https://owasp.org/www-project-application-security-verification-standard/). Não houve certificação nem cobertura integral dos requisitos ASVS.

| Impacto inicial | Evidência e mudança | Validação que falta |
|---|---|---|
| Crítico, cadeia de suprimentos A03 | A resolução intermediária registrou avisos críticos para React Start 1.167.39, start-server-core 1.167.19, seroval 1.5.2 e cross-spawn 7.0.6. O commit b35fc4e atualizou o lockfile e adequou roteador e validação do servidor. | Repetir a consulta em cada entrega. Os alertas do registro não demonstram comprometimento do site. |
| Alto, autenticação A07 | A versão original de admin.login.tsx oferecia signUp. O login agora exige conta convidada, papel admin e segundo fator TOTP. Recuperação e convite usam confirmação explícita e sessão por aba. | Aplicar configurações Auth, testar entrega, expiração, revogação, proteção contra força bruta e perda de dispositivo. Validar o primeiro cadastro de MFA com titular confirmado. |
| Alto, acesso A01 | As políticas administrativas de 20260502175608 verificavam papel sem AAL2. O acesso de Storage ainda referenciava has_role com execução revogada. A nova migração usa papel próprio e nível de autenticação, restringe grants e mantém acesso público autorizado. | Conferir divergências do ambiente hospedado, grants e regras adicionais. Ensaiar atualização com cópia sanitizada. |
| Alto condicional, dados pessoais A01 | Editores enviavam diretamente ao bucket público. O servidor agora exige origem, token, MFA e papel para upload, valida o arquivo e gera o nome. O bucket privado separado usa links de 60 segundos. | A mídia original continua pública. Conferir autorização, remover metadados, avaliar decodificação e varredura. Não houve transferência de arquivos pessoais. |
| Médio, configuração A02 | .env rastreado em fd280ef. Removido somente do índice, com exemplo vazio. A busca limitada no histórico não indicou chaves privadas nos padrões pesquisados. | O histórico foi preservado. Executar análise completa de segredos, revisar acesso e rotacionar qualquer segredo privado confirmado. |
| Médio, injeção A05 e sessão | Formulários usam Zod, filtros do SDK e renderização de texto por React. A função de upload exige POST com origem e Bearer. Cabeçalhos de proteção ativos, política de scripts em observação. | Testar com o domínio de homologação. Sessões em sessionStorage continuam legíveis por JavaScript. Não há bloqueio integral de scripts pela CSP. |
| Médio, auditoria A09 | A migração cria trilha protegida para posts, eventos e papéis. O middleware registra status 5xx sem corpo. | Configurar alertas de Auth e WAF e exportar eventos para retenção independente. |
| Baixo, manutenção | Dois lockfiles históricos e fluxo de build dependente do preset Lovable. npm virou referência de CI. | Confirmar gerenciador no host e compatibilidade do Worker antes do corte. |

## Evidências locais

- Node 24, npm 11, Vite 8.4.6, TanStack React Start 1.170.3 e Zod 4.6.7. A instalação inicial com Vite 7 retornou ERESOLVE. A resolução final passou em npm ci --dry-run. Não foi feita segunda instalação limpa.
- TypeScript passou. ESLint terminou com zero erros e sete avisos de Fast Refresh. Vitest passou em oito casos de validação de imagem e dados editoriais.
- Seis migrações e supabase/tests/permissions.sql passaram no PostgreSQL embarcado PGlite com autenticação e Storage simulados. A suíte cobre leitura de rascunhos, restrição de escrita, listagem de arquivos, bloqueio de envio direto e auditoria de publicação. Não substitui teste no Supabase completo.
- O build local produziu cliente e servidor. O preset pulou o plugin de deploy fora do Lovable. Nove respostas SSR retornaram 200 com X-Frame-Options DENY. Login também retornou private, no-store. Isso não comprova fidelidade visual de todas as rotas.
- No servidor dev, duas verificações expiraram em Carregando. O Playwright passou no build de produção para 375 e 1366 pixels e para os dois links fictícios. Não foram consumidos tokens reais nem exercitadas contas administrativas remotas.
- O comando npm audit não concluiu e foi interrompido. scripts/advisories.mjs consulta o endpoint oficial de avisos em lote do npm por nomes e versões do lockfile. Foram consultados 578 pacotes. Restou alerta moderado de minimatch na cadeia de lint. Não foi forçada troca incompatível de versão principal. A consulta não avalia alcançabilidade ou código privado.

## Próximos controles

Seguir [SECURITY.md](SECURITY.md) antes da publicação. Validar backup e restauração, MFA, matriz completa de operações, URLs assinadas, regressão visual, WAF, limites de requisições, CSP, privacidade e retenção. O script de backup foi preparado e não executado. GitHub Actions, CodeQL, Gitleaks, Dependabot e bloqueios de publicação dependem da ativação no repositório remoto. A simulação de push não obteve autenticação. Nenhum segredo deve ser enviado pelo chat.
