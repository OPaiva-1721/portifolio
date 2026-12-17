# Portfólio — Gabryel Paiva

Meu portfólio pessoal, no ar em **[portifolio-orcin-mu.vercel.app](https://portifolio-orcin-mu.vercel.app)**.

O site é um console fictício, o **PAIVA-1721**. Ele abre com uma tela de BIOS que lista a stack e "detecta" as unidades de projetos, e depois vira o menu do console:

- **Biblioteca de discos:** os projetos, divididos em unidades (A: recompilação, B: IA e automação, C: apps e web)
- **Memory card:** a experiência profissional, com um save por empresa
- **Jogador 1:** sobre mim (equipamento = stack, conquistas = formação e certificações)
- **Jogador 2, aperte start:** contato

A ideia vem do projeto mais diferente que eu tenho: recompilação estática de jogos de PS3 para PC.

Também tem uma versão de currículo pronta pra imprimir em `/#cv`.

## Stack

React 18 · Vite · Vercel (site + funções serverless) · Vitest · ESLint

## Painel de administração

Em `/#admin` fica um painel protegido por senha que edita o conteúdo do site (`src/data/content.json`) e publica a alteração como um commit neste repositório, via API do GitHub. A Vercel refaz o build e o site atualiza em cerca de um minuto, sem precisar mexer no código.

- Login com senha em hash e sessão assinada (`api/login.js`, `api/_lib/session.js`)
- Edição por seções (bio, formação, certificações, experiência, projetos, contato) e de posts do blog
- Diff das mudanças antes de publicar

A configuração (variáveis de ambiente, troca de senha e token) está em [`docs/admin.md`](docs/admin.md).

## Estrutura

```
api/        funções serverless da Vercel (login, sessão, conteúdo, posts, publicação)
scripts/    geração das páginas do blog e hash da senha do admin
src/
  site/     o site público (console, BIOS, currículo)
  admin/    o painel de administração
  data/     content.json, todo o conteúdo do site
public/     mídia, robots.txt e sitemap
```

## Rodando

```bash
npm install
npm run dev       # http://localhost:5173
npm test          # testes com Vitest
npm run build     # build de produção
```
