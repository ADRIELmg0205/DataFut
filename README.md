# ⚽ Football Data App

Aplicação Next.js para consultar dados de futebol em tempo real usando a API do football-data.org.

## 🚀 Funcionalidades

- 🔴 Jogos ao vivo e resultados
- 🏆 Principais competições e ligas
- 📊 Tabelas de classificação detalhadas
- 🔍 Informações de times


## 📋 Pré-requisitos

- Node.js 18+ instalado
- Uma API key do [football-data.org](https://www.football-data.org/client/register) (gratuita)

## 🛠️ Instalação Local

1. **Clone ou baixe o projeto**

2. **Instale as dependências:**
   \`\`\`bash
   npm install
   \`\`\`

3. **Configure a API key:**
   
   Crie um arquivo `.env.local` na raiz do projeto:
   \`\`\`env
   FOOTBALL_DATA_API_KEY=sua_chave_aqui
   \`\`\`

4. **Rode o servidor de desenvolvimento:**
   \`\`\`bash
   npm run dev
   \`\`\`

5. **Acesse no navegador:**
   \`\`\`
   http://localhost:3000
   \`\`\`

## 🔑 Obtendo a API Key

1. Acesse [football-data.org/client/register](https://www.football-data.org/client/register)
2. Crie uma conta gratuita
3. Copie sua API key
4. Cole no arquivo `.env.local`

## 📦 Deploy na Vercel

A forma mais fácil de fazer deploy é usando a Vercel:

1. Clique no botão "Publish" no v0
2. Ou faça push para o GitHub e conecte com a Vercel
3. Adicione a variável de ambiente `FOOTBALL_DATA_API_KEY` nas configurações do projeto

## 🎨 Tecnologias

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui
- Football-data.org API

## 📝 Notas

- A API gratuita tem limite de 10 requisições por minuto
- Alguns dados podem estar limitados na versão gratuita
- O cache está configurado para otimizar as requisições


## ⚠️ Limitações do Plano Gratuito

O plano gratuito da API football-data.org tem algumas restrições:
- Funcionalidade de artilheiros não disponível (erro 403)
- Detalhes de jogadores limitados
- Algumas competições podem ter dados restritos
- Para acesso completo, considere fazer upgrade em [football-data.org/pricing](https://www.football-data.org/pricing)

## 🐛 Problemas Comuns

**Erro de dependências ao instalar:**
- O arquivo `.npmrc` já está configurado para resolver isso
- Se persistir, use: `npm install --legacy-peer-deps`

**API retorna 403:**
- Verifique se a API key está correta no `.env.local`
- Confirme que o arquivo `.env.local` está na raiz do projeto
- Alguns recursos (como artilheiros) não estão disponíveis no plano gratuito

**Dados não aparecem:**
- Verifique se você não excedeu o limite de requisições
- Aguarde alguns minutos e tente novamente

**Erro "undefined" nas rotas:**
- Este erro foi corrigido com validações nas rotas da API
- Se persistir, limpe o cache do navegador e recarregue a página
