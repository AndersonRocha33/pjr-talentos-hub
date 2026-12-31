# Arquitetura e fronteiras de confiança

TanStack Router monta as rotas em src/routes. O servidor Start adiciona cabeçalhos em src/start.ts. O navegador usa a chave publicável e a sessão por aba. A autenticação é feita diretamente no Supabase. O hook useAuth coordena a interface. O banco arbitra acesso pelas políticas RLS.

| Operação | Visitante | Editor ou conta sem papel | Admin AAL1 | Admin AAL2 |
|---|---|---|---|---|
| Ver posts publicados e eventos | sim | sim | sim | sim |
| Ler papel próprio | não | sim | sim | sim |
| Ver rascunhos e editar conteúdo | não | não | não | sim |
| Listar mídia e assinar documentos | não | não | não | sim |
| Gravar diretamente no Storage ou conceder papel | não | não | não | não |

O papel editor preserva as permissões anteriores. A concessão de papéis ocorre fora da aplicação. A função pjr_private.admin_mfa é invoker e consulta o papel do próprio usuário. A trilha pjr_private.audit usa trigger com caminho de busca fixo. Operações por console podem ter actor nulo e exigem correlação com os registros do operador.

## Fluxos de dados

- Posts e eventos usam o SDK com filtros estruturados e conteúdo textual renderizado pelo React. Não adicione HTML editorial bruto. O componente chart usa estilos embutidos e deve receber somente configuração interna.
- Upload público usa FormData, token Bearer, verificação de origem, claims e papel no servidor. O servidor escolhe pasta e UUID, verifica tamanho, extensão, tipo e estrutura básica e usa cliente de serviço apenas para gravar. Os arquivos passam a ser públicos imediatamente, inclusive imagens de rascunho. A validação não substitui decodificação, remoção de metadados ou análise antimalware.
- O bucket documents é privado. signedDocument em src/lib/media.ts solicita URL de download por 60 segundos. Não há tela de documentos nem envio de PDFs pelo público. Manter ingestão restrita a operadores com verificação prévia. Não persistir URLs assinadas.
- A auditoria cobre posts, eventos e atribuição de papéis. Auth e Storage precisam também de logs dos provedores. Não expor pjr_private no PostgREST.
