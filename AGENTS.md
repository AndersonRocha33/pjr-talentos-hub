# PJR Talentos Hub

- Trabalhe em branch de tarefa. Preserve main, a identidade visual e os dados existentes.
- Use npm com Node 24. Mantenha package-lock.json sincronizado. Não edite routeTree.gen.ts à mão.
- Use apenas bancos descartáveis nos testes. Não execute db push, alterações de infraestrutura ou restauração em produção.
- Nunca inclua valores de .env, tokens, QR de MFA ou dados de alunos nos logs e fixtures.
- Separe o cliente de serviço em módulos .server.ts. Verifique papel e MFA antes de ações privilegiadas.
- Para cada mudança rode os comandos do README e informe claramente o que não foi validado. Migrações novas devem incluir testes de permissão e procedimento de reversão.
