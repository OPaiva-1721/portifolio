---
title: Um jogo de PS3 abrindo direto no Windows
summary: O que acontece entre o disco e o .exe quando a ideia é traduzir o jogo, e não emular.
date: 2026-12-15
scene: naruto-storm-recomp
---

O jogo é Naruto: Ultimate Ninja Storm, de PlayStation 3. No meu PC ele abre como qualquer programa do Windows: tem janela, aceita teclado e mouse, e fecha no X. Não tem emulador rodando por baixo. O que tem é o jogo traduzido.

## Traduzir antes, não durante

Um emulador traduz o jogo enquanto ele roda. A recompilação estática faz isso uma vez só, antes: pega o executável feito para o processador do PS3, transforma cada instrução em C++ e compila tudo como um programa comum.

Simplificando bastante, uma instrução do console vira isto:

```cpp
// no PS3:  addi r3, r3, 1
ctx->gpr[3] = ctx->gpr[3] + 1;
```

Agora repete isso para o jogo inteiro. No Naruto, o código do processador principal sai em 48 arquivos gerados.

Quem faz essa tradução é o [ps3recomp](https://github.com/sp00nznet/ps3recomp), um projeto aberto. O meu trabalho começa depois: traduzido não quer dizer funcionando. O código espera encontrar um PlayStation em volta dele, e não tem nenhum.

## O jogo que espera para sempre

No console, o chip de vídeo avisa umas 60 vezes por segundo que a tela terminou de atualizar. É esse aviso que empurra o jogo para o próximo quadro.

No PC não existe esse chip. Sem ninguém para avisar, o jogo abre, prepara tudo, e fica esperando um sinal que nunca chega. Não dá erro nem fecha: só espera.

A saída é fingir o sinal. Um relógio no programa bate no ritmo certo e o jogo acredita que tem um PlayStation ali. O ps3recomp já traz um modelo desse relógio, e cada port ajusta o seu.

```relogio
```

Tem uma pegadinha. O jeito óbvio é bater o relógio toda vez que a imagem vai para a tela. Só que, quando a janela fica escondida, o Windows segura essa entrega, e o jogo inteiro desacelera junto. Por isso o relógio segue o tempo real, e não a tela.

## As peças que faltavam

O PS3 tem um processador principal e vários menores, que recebem tarefas pequenas o tempo todo. Cada tarefa é um programinha próprio, e o tradutor não encontra todas sozinho.

Então o jogo me ajuda a achar. Quando ele tenta rodar uma tarefa que eu ainda não traduzi, o programa salva os bytes dela num arquivo, com uma impressão digital no nome. Eu traduzo, registro com a mesma impressão digital, e da próxima vez ele reconhece:

```py
def fnv1a64(b):
    h = 1469598103934665603
    for x in b:
        h = ((h ^ x) * 1099511628211) & 0xFFFFFFFFFFFFFFFF
    return h
```

No Naruto eram quatro. Hoje o instalador já tira as quatro do próprio executável do jogo, sem precisar rodar antes.

## Clicar na janela não é atacar

No teclado, o botão esquerdo do mouse ataca. Parece simples, até tu trocar de janela e clicar para voltar. Se esse clique chega no jogo, o Naruto ataca sem ninguém ter mandado.

Então o clique que traz a janela de volta fica de fora. E uma caixa de diálogo aberta pelo mesmo programa também não é o jogo. Minha primeira checagem olhava só de qual programa vinha a janela, e falhou no teste justamente aí. A que ficou compara a janela exata.

## Onde está hoje

O jogo abre, passa os vídeos e os menus, entra na vila e deixa andar, pular e mexer a câmera. Salvar, fechar e carregar de novo funciona. Na rua mais pesada da vila, medi entre 28 e 30 quadros por segundo.

Ainda falta bastante:

- uma luta completa, do começo ao fim;
- a campanha inteira;
- som em sessões longas;
- controle físico;
- rodar num segundo PC, porque até agora só testei no meu.

## O jogo não vem junto

O repositório tem só o meu código e as ferramentas. Para instalar, tu precisa da tua própria cópia do jogo, e a tradução acontece no teu computador.

Tem um emulador nessa história, mas só na instalação: o RPCS3 decifra o executável da tua cópia. Com o jogo instalado, ele não é mais usado.

O código está no [GitHub](https://github.com/OPaiva-1721/naruto-storm-recomp), e as instruções de instalação também.
