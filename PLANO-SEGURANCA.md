# PJR Talentos Hub — diagnóstico inicial e plano para aprovação

Base 1250280, branch local refactor/security-hardening. O diretório recebido não tinha metadados Git. Após recuperar o histórico, o Git não indicou diferenças em relação a origin/main. Nenhuma alteração de aplicação, banco ou infraestrutura nesta etapa.

## Alcance e evidências

Inventário estático de 17 arquivos de rotas, cinco migrações, integrações, configuração de build e metadados de dependências. Revisão parcial, sem execução da aplicação ou acesso aos serviços em produção. As prioridades abaixo refletem impacto potencial e dependências de implantação. Não representam falhas exploráveis comprovadas.

| Prioridade | Evidência local | Decisão e critério de aceite |
|---|---|---|
| Alta | src/routes/admin.login.tsx linhas 28 e 33 contém login por senha e cadastro. | Substituir cadastro por convite. Confirmar configuração externa e testar recuperação e segundo fator com contas de homologação. Cadastro de conta não comprova concessão de papel. |
| Alta | supabase/migrations declara admin e editor e habilita RLS em profiles, user_roles, posts e events. | Formalizar matriz de permissões. Validar também funções, privilégios e armazenamento. A declaração de RLS isolada não comprova a matriz. |
| Alta se houver material privado | src/routes/admin.eventos.$id.tsx linhas 48–50 e admin.posts.$id.tsx linhas 52–54 repetem upload em media e obtenção de URL pública. | Inventariar finalidade e autorização de publicação antes de mover arquivos. Testar preservação das referências públicas e expiração dos links privados. |
| Média | git ls-files inclui .env desde fd280ef. As cinco variáveis identificam projeto, URLs e chaves publicáveis. | Retirar do índice preservando a cópia local, criar exemplo sem valores e separar ambientes. Sem evidência de segredo privado nesse arquivo pelos nomes examinados. |
| Média | package.json sem script de testes, sem workflows versionados na base. wrangler.jsonc aponta para a entrada do TanStack Start. | Confirmar controles externos, estabelecer regressão e exigir verificações antes de publicar. |
| Baixa | bun.lockb e package-lock.json coexistem. vite.config.ts usa o preset Lovable. | Confirmar gerenciador usado na implantação e validar build reproduzível antes de mudar preset ou lockfile. |

Nenhum risco crítico confirmado nesta triagem. Em 26 commits disponíveis, busca limitada em diffs textuais por marcadores de chave privada, segredo Supabase e formatos específicos GitHub e AWS não retornou commits. Não cobre todos os formatos, blobs binários, históricos indisponíveis ou credenciais de serviços externos.

## Sequência proposta após aprovação

1. **Base de regressão e recuperação.** Fixar ambiente de build, separar segredos, criar homologação com dados fictícios e registrar telas públicas e administrativas em desktop e celular. Criar Vitest, Playwright e CI com análise de dependências, segredos e CodeQL. Configurar Dependabot. Exigir checks na proteção da branch e no deploy. Ensaiar restauração de banco e objetos em ambiente isolado.
2. **Acesso.** Garantir administrador inicial e recuperação antes da transição. Implementar convite, política de senha, MFA, encerramento de sessões e limites de tentativas. Validar identidade, papel e nível de autenticação no servidor e banco. Testar visitante, conta sem papel, editor e administrador com e sem MFA para leitura, criação, edição, publicação e exclusão. Cobrir rascunhos, perfis, papéis, funções SECURITY DEFINER, search_path e grants com testes SQL locais e migrações aditivas.
3. **Arquivos e privacidade.** Centralizar upload, validar tipo real, extensão e tamanho no serviço confiável. Separar mídias públicas e documentos privados com acesso temporário. Validar com o colégio finalidade, base legal, imagens de menores, prazos de retenção e fluxo de exclusão. Preservar originais até reconciliação.
4. **Aplicação e operação.** Aplicar Zod nas fronteiras de confiança, consultas parametrizadas, tratamento de HTML e proteção de origem nas operações com cookies. Testar CSP em modo de relatório antes de impor, cabeçalhos, WAF e limites de tráfego. Conferir navegação, blog, eventos, galeria, WhatsApp e formulários. Registrar ator, horário, ação e identificador do objeto em trilha protegida sem conteúdo pessoal desnecessário. Testar alertas e resposta a incidentes.
5. **Entrega.** Commits por etapa com resultados, reversão e pendências. Criar AGENTS.md, README.md, SECURITY.md, ARCHITECTURE.md e .env.example. Documentar implantação, manutenção, recuperação, DDoS e responsabilidades externas. Bloquear publicação com risco crítico pendente. Manter produção e main intactas.

## Limites

Pendentes revisão integral de componentes e dependências transitivas, validação funcional das políticas, testes de regressão, inventário de dados reais e confirmação de configurações GitHub, Cloudflare e Supabase. Sem atestado de conformidade.

Referências para os controles e critérios de aceite — [OWASP Top 10 2025](https://owasp.org/Top10/2025/), [OWASP ASVS 5.0 nível 2](https://owasp.org/www-project-application-security-verification-standard/) e [chaves Supabase](https://supabase.com/docs/guides/api/api-keys).
