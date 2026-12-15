---
title: A PS3 game opening straight on Windows
summary: What happens between the disc and the .exe when the idea is to translate the game, not emulate it.
date: 2026-12-15
scene: naruto-storm-recomp
---

The game is Naruto: Ultimate Ninja Storm, for PlayStation 3. On my PC it opens like any other Windows program: it has a window, takes keyboard and mouse, and closes with the X. There is no emulator running underneath. What runs is the game itself, translated.

## Translate before, not during

An emulator translates the game while it runs. Static recompilation does it once, beforehand: it takes the executable made for the PS3 processor, turns each instruction into C++, and compiles the whole thing as an ordinary program.

Simplifying a lot, one console instruction becomes this:

```cpp
// on the PS3:  addi r3, r3, 1
ctx->gpr[3] = ctx->gpr[3] + 1;
```

Now repeat that for the whole game. For Naruto, the main processor code comes out as 48 generated files.

The translation is done by [ps3recomp](https://github.com/sp00nznet/ps3recomp), an open project. My work starts after that: translated does not mean working. The code expects to find a PlayStation around it, and there is none.

## The game that waits forever

On the console, the video chip announces about 60 times a second that the screen has finished updating. That signal is what pushes the game to the next frame.

A PC does not have that chip. With nobody to send the signal, the game opens, sets everything up, and waits for something that never comes. It does not crash or close. It just waits.

The way out is to fake the signal. A clock in the program ticks at the right pace, and the game believes there is a PlayStation there. ps3recomp already ships a model of that clock, and each port adjusts its own.

```relogio
```

There is a catch. The obvious way is to tick the clock every time an image reaches the screen. But when the window is hidden, Windows holds that delivery back, and the whole game slows down with it. So the clock follows real time, not the screen.

## The missing pieces

The PS3 has one main processor and several smaller ones, which receive small tasks all the time. Each task is a little program of its own, and the translator does not find all of them by itself.

So the game helps me find them. When it tries to run a task I have not translated yet, the program saves its bytes to a file, with a fingerprint in the name. I translate it, register it under the same fingerprint, and next time it is recognized:

```py
def fnv1a64(b):
    h = 1469598103934665603
    for x in b:
        h = ((h ^ x) * 1099511628211) & 0xFFFFFFFFFFFFFFFF
    return h
```

Naruto had four. Today the installer pulls all four out of the game executable itself, with no need to run the game first.

## Clicking the window is not attacking

On the keyboard and mouse setup, the left button attacks. That sounds simple until you switch windows and click to come back. If that click reaches the game, Naruto attacks without anyone asking him to.

So the click that brings the window back is left out. And a dialog box opened by the same program is not the game either. My first check only looked at which program the window came from, and that is exactly where it failed the test. The one that stayed compares the exact window.

## Where it is today

The game opens, gets through the videos and menus, enters the village, and lets you walk, jump and move the camera. Saving, closing and loading again works. On the heaviest street in the village, I measured between 28 and 30 frames per second.

There is still a lot missing:

- a complete fight, from start to finish;
- the whole campaign;
- sound over long sessions;
- a physical controller;
- running on a second PC, because so far I have only tested on mine.

## The game is not included

The repository only has my code and the tools. To install it, you need your own copy of the game, and the translation happens on your computer.

There is an emulator in this story, but only during installation: RPCS3 decrypts the executable from your copy. Once the game is installed, it is not used anymore.

The code is on [GitHub](https://github.com/OPaiva-1721/naruto-storm-recomp), and so are the installation instructions, in Portuguese.
