---
name: Gabryel Paiva Neves — PAIVA-1721
description: O portfólio como um console doméstico fictício. Boot de BIOS, menu em ultramar, projetos como discos.
colors:
  void: "#02030A"
  fundo: "#0B1450"
  ultramar: "#1A2A8C"
  anil: "#2B3FC4"
  prata: "#EEF0F6"
  nevoa: "#A9B6F2"
  led: "#FF4B3E"
  led-on: "#5BF2A0"
  drive-recomp: "#FF9A3C"
  drive-ia: "#4FE0D2"
  drive-apps: "#FF6FB5"
  cv-paper: "#FFFFFF"
  cv-ink: "#1B1F24"
typography:
  menu:
    fontFamily: "Saira (variável, wdth 75–125)"
    role: "toda a interface; títulos em wdth 125 e peso 750–800"
  maquina:
    fontFamily: "Martian Mono"
    role: "só onde a máquina fala: BIOS, números de série, hora, hash"
  marca:
    fontFamily: "Sixtyfour"
    role: "só o logotipo PAIVA-1721 (boot e barra de status)"
rounded:
  chip: "999px"
  bloco: "8px"
  aba: "14px"
  painel: "22px"
  disco: "50%"
---

# PAIVA-1721

## Ideia

O portfólio é um console de videogame que não existe. A pessoa liga, vê a BIOS testar a stack do Gabryel e detectar as unidades de disco, e cai no menu. A metáfora vem do trabalho mais raro dele — recompilar jogos de PS3 para PC — e organiza o resto:

| Conteúdo | No console |
|---|---|
| Hero | Tela de título com o "disco do sistema" na bandeja |
| Projetos | Biblioteca: abas de unidade (A, B, C) e uma prateleira de discos |
| Experiência | Memory card: 15 blocos, um save por empresa, um bloco livre que leva ao contato |
| Sobre | Jogador 1: equipamento (stack), habilidades, conquistas (formação e certificações) |
| Contato | Jogador 2, aperte start |
| Rodapé | Desligar e reiniciar (colapso de tubo CRT e novo boot) |

Nada de marca, logotipo, som ou layout de console real.

## Cor

Duas telas, duas paletas. O boot é preto `void` com texto acinzentado e `led-on` para os "ok". O menu é ultramar: gradiente de `ultramar` para `fundo`, com um halo `anil` no canto superior. Texto principal em `prata`, secundário em `nevoa`. Cada unidade tem uma cor de rótulo de disco (`drive-*`) usada só no disco, na letra da aba e na borda da aba ativa. `led` (vermelho) marca energia: botão start e desligar.

## Tipo

Saira com o eixo de largura é a voz do console: larga (125) e pesada nos títulos, normal no texto corrido. A segunda linha do nome no hero é só contorno. Martian Mono aparece só em dados de máquina. Sixtyfour só no logotipo. Sem caixa alta em rótulos de interface; a caixa alta fica na BIOS e na arte impressa dos discos, onde é vernáculo.

## Movimento

Um único momento orquestrado: o boot (≈2,5 s, pulável com qualquer tecla ou toque, uma vez por sessão). Fora isso, só movimento em resposta ao visitante: o disco gira e assenta ao ser escolhido, o brilho do disco do hero segue o ponteiro, o desligar colapsa a tela. Com `prefers-reduced-motion`, nada disso roda e o boot é pulado.

## Componentes-assinatura

- **Disco** (`src/console/Disc.jsx`): base espelhada em `conic-gradient` (ângulo em `--sheen`), rótulo SVG na cor da unidade com o título em arco e o número de série embaixo. A arte do rótulo muda por unidade (tracejado do anel).
- **Aba de unidade**: letra num quadrado que se preenche com a cor da unidade quando ativa.
- **Bloco de save**: ícone 5×5 espelhado gerado do hash do commit — cada empresa tem um ícone próprio e estável.

## Acessibilidade

Abas com `role=tablist` e setas; prateleira com `role=listbox`, setas, Home e End; foco visível em prata; link "Pular para os projetos"; nomes dos saves ficam disponíveis a leitores de tela mesmo quando somem no celular.

## CV

`/#cv` continua com o tema claro de papel para impressão; não usa o console.
