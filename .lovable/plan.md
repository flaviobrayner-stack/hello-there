# Novo modelo de impressão 2027

## Resultado
- Substituir a prévia atual por exatamente três folhas A4: ficha de matrícula, questionário socioeconômico e ficha de saúde.
- Preencher somente dados existentes na matrícula; campos e respostas ausentes ficam em branco, sem valores presumidos.
- Fazer o botão Imprimir / Salvar PDF usar essas mesmas três folhas, sem páginas em branco ou modelos antigos.
- Atualizar os textos da central e do histórico de novos documentos para identificar o modelo 2027, sem alterar registros históricos.

## Implementação
- Recriar `src/components/enrollment-document-preview.tsx` com campos, caixas de seleção, 15 questões e assinaturas especificados.
- Separar o CSS de impressão em arquivo próprio, com dimensões A4, quebras de página e proteção contra cortes.
- Ajustar apenas o mapeamento de apresentação em `src/routes/index.tsx`; não alterar tipos do banco, formulários, autenticação, rotas ou dados.
- Remover o componente antigo de impressão que não é utilizado e as regras CSS antigas que interfeririam no novo modelo.
- Adicionar testes para as três folhas, preenchimento real, ausência de respostas inventadas e marcações de opções/documentos.

## Validação
- Executar testes, verificação TypeScript e build.
- Conferir a prévia no navegador e gerar um PDF local para verificar quantidade de páginas, legibilidade e ausência de cortes.
- Não executar SQL, migrações, exclusões ou qualquer escrita no Supabase; não publicar.
