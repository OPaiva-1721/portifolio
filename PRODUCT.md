# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Público primário confirmado: **tech leads** avaliando Gabryel Paiva Neves para vagas de desenvolvimento de software (estágio/júnior) — quem lê git log profissionalmente e reconhece a metáfora do site pela forma, não só pelo conteúdo. Recrutadores generalistas são público secundário; decisões de design priorizam legibilidade técnica para o tech lead mesmo quando isso custa um pouco de clareza pro recrutador não-técnico. Majoritariamente mercado brasileiro — conteúdo em pt-BR, contato via WhatsApp com DDD brasileiro, base em Toledo, Paraná.

## Product Purpose

Portfólio pessoal que expõe a trajetória, experiência e projetos de Gabryel como candidato a vagas de desenvolvimento de software. A ação de sucesso confirmada é o visitante explorar os projetos reais no GitHub a partir do site.

## Positioning

Desde 2026-11 o site é um **console fictício, PAIVA-1721**. Abre com uma tela de BIOS (boot de ~2,5 s, pulável, só uma vez por sessão, nunca com movimento reduzido) que lista a stack e "detecta" as unidades de projetos; depois vira o menu do console. Projetos são discos numa biblioteca dividida em unidades (A recompilação, B IA e automação, C apps e web); a experiência é um memory card com um save por empresa; sobre é o "Jogador 1" (equipamento = stack, conquistas = formação e certificações); contato é "Jogador 2, aperte start". O console e a marca são inventados — nunca imitar visual, logotipo ou nome de console real.

A metáfora nasce do trabalho mais raro do portfólio: recompilação estática de jogos de PS3 para PC.

## Operating Context

- SPA em React + Vite, hospedada na Vercel (https://portifolio-orcin-mu.vercel.app).
- Rota `/#cv` alterna para uma versão de currículo imprimível (`window.print`), separada da landing principal com hero e vídeo de fundo.
- Conteúdo centralizado em `src/data/content.json` (bio, formação, certificações, "commits" de experiência, projetos, contato); `src/data/content.js` reexporta esse JSON para não quebrar os imports existentes dos componentes.
- Rota `/#admin` abre um painel protegido por senha que edita `src/data/content.json` e publica as alterações como commit no repositório, sem passar pelo código.

## Capabilities and Constraints

- Idioma: pt-BR em todo o conteúdo.
- Stack técnica declarada: TypeScript, React, NestJS, Flutter, Node.js, Python, PostgreSQL, Docker, Drizzle ORM.
- Contato: email, GitHub (`OPaiva-1721`), WhatsApp — com fallback de placeholder quando o valor começa com `[`.
- Cada projeto declara `drive` (unidade), `status` e `year` no `content.json`; o painel admin edita esses campos. O detalhe do disco busca último push e estrelas na API pública do GitHub (com cache na sessão) e some em silêncio se falhar.
- Quais projetos entram no CV é decidido pelo campo `showInCv` de cada projeto.

## Brand Commitments

- Nome: Gabryel Paiva Neves, título "Desenvolvedor de Software".
- Identidade visual de console doméstico fictício: boot preto, menu em ultramar, discos espelhados com rótulo por unidade. Ver DESIGN.md.

## Evidence on Hand

- Projetos reais com descrições tiradas dos READMEs: Naruto Storm Recomp, Monster High Recomp, Visão, Claude Code Widget, PRICE DROP, AgroVision, BarberFoundation, Orçamento.V2, DWLoad, create-gabryel, Banco de Questões Donaduzzi. Ficam de fora forks sem commits do Gabryel (ex.: Yakumo, dqtimes). Não inventar métricas, depoimentos ou clientes além do que já está documentado (ex.: "elevou a qualidade de 6,0 para 7,5/10" é uma métrica real já confirmada).
- Formação: Engenharia de Software, Faculdade Biopark (2023 — previsão 2027).
- Certificações: Google Cloud Cybersecurity, Google Cloud IA Generativa, Inglês técnico, Pacote Office.

## Product Principles

1. A metáfora de console é o diferencial e deve ser aprofundada, não suavizada — mas nunca à custa de clareza: botões dizem o que fazem ("Abrir no GitHub", não "Jogar").
2. Todo conteúdo de experiência e projetos é fato verificável — nunca inventar métricas, depoimentos ou clientes.
3. O objetivo primário é levar o visitante a explorar os projetos no GitHub; a apresentação deve reduzir fricção até esse clique.
4. O site serve dois formatos do mesmo conteúdo (landing interativa e CV imprimível em `/#cv`) que devem permanecer consistentes entre si.

## Accessibility & Inclusion

`prefers-reduced-motion` pula o boot, o desligar e toda animação do console. Biblioteca usa abas e listbox com setas, Home e End; memory card e discos têm foco visível.
