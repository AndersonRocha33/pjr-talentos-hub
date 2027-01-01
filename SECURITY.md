# Operação segura

## Acesso com senha

A partir de 20270102000000, o painel aceita o administrador autenticado sem exigir TOTP. O cadastro continua fechado e as permissões dependem de user_roles. Uma senha comprometida passa a bastar para acessar o painel. Mantenha a senha exclusiva e proteja a caixa de e-mail.

Para reverter, reative o TOTP, organize a inscrição dos administradores e restaure o fluxo anterior do painel e do middleware. Em uma nova migração, renomeie pjr_private.is_admin para admin_mfa e restaure o corpo com a condição de AAL2 e a política profiles_self_update de 20261231170000. Valide a matriz de acesso em banco descartável antes de publicar.

## Homologação com privilégios explícitos

Manter desligada a opção de conceder acesso automático às novas tabelas na Data API.
A migração 20270101000000 explicita permissões para as tabelas da aplicação e preserva RLS.
Antes de aplicar em ambientes existentes, registrar os privilégios de tabela, coluna e esquema.
Para reverter, restringir o painel e restaurar apenas os privilégios alterados usando o registro anterior em uma nova migração. Em instância descartável, recriar a base até a versão anterior. Não remover tabelas nem revogar privilégios compartilhados do esquema public.

## Bloqueios antes de publicar

1. Criar homologação sem dados reais. Validar recuperação de acesso com dois responsáveis independentes. Aplicar migrações em ordem apenas em banco aprovado. A nova migração altera políticas e limita novos uploads. Não modifica os posts ou arquivos existentes. Confirmar que o bucket documents não existe antes da implantação.
2. Configurar no Supabase login por senha, cadastro público desativado, senha mínima de 14 caracteres, SMTP autenticado, proteção contra senhas vazadas quando disponível e URLs de retorno exatas por ambiente. Reproduzir limites do config.toml no serviço hospedado. Ativar expiração por inatividade e limite absoluto conforme o plano. Testar encerramento e renovação de sessão.
3. Em [modelos de e-mail](https://supabase.com/docs/guides/auth/auth-email-templates) usar SiteURL igual à origem sem barra final. Configurar o destino do botão de convite como `{{ .SiteURL }}/admin/login#type=invite&token_hash={{ .TokenHash }}` e de recuperação como `{{ .SiteURL }}/admin/login#type=recovery&token_hash={{ .TokenHash }}`. Em HTML usar &amp; no separador. Desligar rastreamento de links. Com o serviço de envio padrão, manter os modelos nativos e configurar Site URL e o retorno autorizado como a URL completa de /admin/login. Nesse modo o Supabase verifica o link antes de redirecionar. O aplicativo remove o fragmento e só estabelece a sessão após confirmação. Em navegador sem sessão verificar convite, definição de senha, expiração, reuso e recuperação.
4. O operador envia convite pelo painel Auth do Supabase após aprovação do colégio, confere o UUID e atribui admin em public.user_roles por console restrito. Nenhum papel deriva de metadados do usuário.
5. Ajustar GitHub Rulesets para exigir regressao, rls, segredos e codeql, revisão e bloqueio de achados críticos no Code Scanning. Habilitar proteção de push. Desativar deploy direto por integração externa e exigir aprovação do environment de produção para o SHA validado. O arquivo de CI sozinho não impede deploy manual. Confirmar disponibilidade de CodeQL no plano. Revisar Dependabot semanalmente.
6. No Cloudflare usar domínio com proxy, TLS estrito, regras gerenciadas do WAF e proteção DDoS, sem cache para admin, endpoints de servidor e respostas autenticadas. Limitar tamanho do POST de mídia no edge a 6 MiB incluindo multipart. Começar com [limite de requisições](https://developers.cloudflare.com/waf/rate-limiting-rules/) de 20 envios por minuto por IP no endpoint de upload, medir falsos positivos em redes compartilhadas e ajustar. As chamadas diretas a Auth exigem controles próprios do Supabase. Validar os cabeçalhos na resposta final. Script CSP permanece em observação até suportar nonce para hidratação e coletor de violações sem dados pessoais.
7. Testar uploads autorizados e recusados, links assinados após 60 segundos, regressão visual e conteúdo em telas pequenas. Revisar metadados e autorização de imagem antes do envio. Adicionar decodificação segura e reprocessamento antes de aceitar fontes não confiáveis.

## Backup e restauração

Executar scripts/backup.sh com Bash, cliente PostgreSQL compatível, age, sha256sum e rclone em executor isolado. Definir PGSERVICE com TLS verificado, credenciais via pgpass protegido, AGE_RECIPIENT com chave pública, BACKUP_DIR externo, STORAGE_REMOTE como remote S3 somente leitura (por exemplo pjr:) e ARCHIVE_REMOTE como destino crypt segregado (por exemplo cofre:pjr). Guardar chaves de recuperação separadamente. Garantir acesso aos dois buckets, suspender gravações durante o snapshot e verificar os códigos de saída. O dump inclui os esquemas acessíveis ao operador e não inclui papéis globais, ownership ou ACL. Manter [backups gerenciados](https://supabase.com/docs/guides/platform/backups) e configurações externas à parte. Não restaurar metadados de storage sobre um serviço gerenciado.

Proposta sujeita à aprovação do colégio: execução diária, retenção de 30 dias e exercício trimestral. Alertar falha ou ausência de cópia em 24 horas. Baixar database.dump.age e conferir o SHA-256 registrado no arquivo database.sha256 comparando os primeiros 64 caracteres. Em máquina isolada, usar `age -d -i chave database.dump.age | pg_restore --list`. Preparar PostgreSQL vazio compatível com extensões e papéis, restaurar com pg_restore --exit-on-error e revisar grants e RLS a partir das migrações. Em Supabase gerenciado seguir o fluxo de restauração do provedor para Auth e banco. Copiar os objetos do arquivo criptografado para buckets vazios de teste, conferir inventário e hashes, executar testes de leitura e login. Registrar perda de dados máxima e tempo real de recuperação antes de aprovar qualquer corte.

## Monitoramento e incidentes

Centralizar eventos Auth, WAF, Storage, erros 5xx e pjr_private.audit em destino restrito com retenção definida. Alertar por falhas repetidas de login, alteração de papéis e volume anormal de exclusões. Nunca gravar cabeçalhos de autorização, corpo de formulário, fragmentos, nomes de alunos, URLs assinadas ou QR. O administrador do banco ainda tem poderes sobre a trilha local. Exportar para destino imutável.

Comunicar suspeitas ao responsável de TI do colégio por canal interno, sem anexar segredos. Registrar horário UTC, impacto e identificadores mínimos. Conter o acesso, revogar sessões e papéis afetados e rotacionar segredos comprometidos. Preservar evidências, acionar encarregado e jurídico para avaliar comunicações obrigatórias, restaurar em ambiente isolado e reabrir após testes e aprovação. Registrar causa e ações preventivas.

## Privacidade

O colégio deve documentar finalidade, base legal, destinatários, prazo e responsável por cada conjunto de dados, incluindo imagens, formulários, WhatsApp, serviços de fontes, logs e cópias. Observar o [melhor interesse de crianças e adolescentes segundo a ANPD](https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-divulga-enunciado-sobre-o-tratamento-de-dados-pessoais-de-criancas-e-adolescentes). Validar direitos de imagem, autorizações e contratos antes de publicar. Evitar identificação de alunos, geolocalização e rotinas. Em pedidos de exclusão, verificar legitimidade, retirar referências e objetos autorizados, invalidar caches, registrar a decisão e reaplicar exclusões após restauração. A retenção e as exceções legais dependem do encarregado e do jurídico.

## Interessados em matrículas

O painel usa a migração 20270103000000. A secretaria pode cadastrar contatos. Em Matrículas, o pedido de retorno autorizado é gravado pelo servidor como Novo. A opção de WhatsApp continua independente. Um novo envio para o mesmo telefone e etapa com atendimento ativo não substitui o registro nem acrescenta a nova mensagem. A resposta é igual nos dois casos.

O servidor precisa de permissão de inserção com service_role, sem conceder acesso público à tabela. O limite local é de 60 tentativas por minuto por instância e 6 por IP quando disponível. Antes da publicação configure também limites compartilhados na borda e verifique a origem encaminhada pelo proxy. Não registre corpos de pedidos. Guarde somente dados do responsável e informações necessárias ao retorno. Evite documentos ou informações de crianças nas anotações. A secretaria define os prazos de retenção e acompanha os retornos no painel. Encerrar preserva o registro. Excluir remove o contato e mantém o identificador e a operação na auditoria.

Para reverter sem perder contatos, retire a versão do painel que usa a tabela e, em uma migração de reversão aprovada, execute o bloco abaixo. A transferência mantém os registros no esquema privado, fora da API pública. Não remova a tabela nem a auditoria. Para reativar, devolva a tabela ao esquema public e reaplique os grants específicos da migração após revisar RLS e testar em banco descartável.

~~~sql
begin;
revoke all on public.enrollment_leads from public, anon, authenticated;
revoke insert(contact_name,phone,segment,status,follow_up,notes),
  update(contact_name,phone,segment,status,follow_up,notes)
  on public.enrollment_leads from authenticated;
alter table public.enrollment_leads set schema pjr_private;
commit;
~~~
