# Prospecção de clientes: versão para hospedar

Pasta pronta para a Vercel (grátis para começar). A página funciona sozinha; as duas funções em `api/` guardam suas chaves em segredo.

## O que você precisa
1. Conta na Vercel: vercel.com
2. Chave da Anthropic (cria os sites): console.anthropic.com > API Keys. Cada site gerado consome um pouco do seu crédito.
3. Chave do TomTom (busca automática de empresas): developer.tomtom.com > Keys.
4. Uma senha de acesso, só sua, com letras e números. Sem ela, qualquer pessoa com o link gastaria seu crédito.

## Passo a passo
1. Instale o Node.js (nodejs.org), versão 20 ou mais nova.
2. Abra o terminal dentro desta pasta e rode: `npx vercel`
   Responda as perguntas (pode aceitar o padrão em todas).
3. Cadastre as chaves, uma por vez (cole o valor quando pedir; escolha Production):
   `npx vercel env add ANTHROPIC_API_KEY`
   `npx vercel env add TOMTOM_API_KEY`
   `npx vercel env add APP_PASSWORD`
4. Publique de verdade: `npx vercel --prod`
5. Abra o endereço que aparecer. Na primeira vez a página pede a senha e guarda no navegador.

Se preferir pelo site da Vercel: coloque esta pasta num repositório do GitHub, importe em vercel.com/new e cadastre as três variáveis em Settings > Environment Variables antes de publicar.

## Se der problema
- "Senha incorreta": recarregue a página e digite de novo.
- "Falta configurar a chave do TomTom": confira o nome `TOMTOM_API_KEY` e publique de novo (`npx vercel --prod`).
- Erro ao publicar falando de `maxDuration`: abra `vercel.json` e troque 300 por 60.
- Para usar outro modelo da IA, crie a variável `CLAUDE_MODEL`.

Tudo o que você cadastra (status, mensagens, empresas) fica salvo no navegador de quem usa, não no servidor.
