#!/usr/bin/env python3
"""Arreglos propios de melodías de dominio público, para orquesta.

    python arreglos.py --salida carpeta [--solo id,id]

Escribe un MIDI por pieza y, con FluidSynth y FluidR3 GM (licencia MIT), un Opus.
Las melodías son tradicionales o de autores que murieron hace más de cien años;
aquí se anotan de cero y el acompañamiento es original de este proyecto.
"""
import argparse, os, random, re, subprocess
import mido

ESC = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}
INS = dict(piano=0, celesta=8, glock=9, cajita=10, vibra=11, marimba=12, xilo=13, campana=14, acordeon=21, guitarra=24, bajo=32, violin=40, cello=42, tremolo=44, pizz=45, arpa=46, timbal=47, cuerdas=48, coro=52, trompeta=56, trombon=57, tuba=58, corno=60, metales=61, sax=65, oboe=68, fagot=70, clarinete=71, piccolo=72, flauta=73, ocarina=79, silbido=78)
MAYOR = [0, 2, 4, 5, 7, 9, 11]


def nota(s):
    m = re.fullmatch(r"([a-g])([#b]*)(-?\d)", s)
    return 12 * (int(m[3]) + 1) + ESC[m[1]] + m[2].count('#') - m[2].count('b')


def mel(txt):
    """«c5 1 d5 .5 r 1»: pares de nota y pulsos. Devuelve [(inicio, nota, dura)] y el total."""
    t = 0.0; r = []; x = txt.replace('|', ' ').split()
    for n, d in zip(x[::2], x[1::2]):
        if n != 'r': r.append((t, nota(n), float(d)))
        t += float(d)
    return r, t


def acorde(s):
    m = re.fullmatch(r"([A-G])([#b]?)(m|7|m7|dim|)", s); r = (ESC[m[1].lower()] + (m[2] == '#') - (m[2] == 'b')) % 12
    return r, {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'dim': [0, 3, 6, 9]}[m[3]]


class Pieza:
    def __init__(s, bpm, compas=4, tono=0, balanceo=0.0):
        s.bpm, s.compas, s.tono, s.bal = bpm, compas, tono, balanceo
        s.ev = []; s.t = 0.0; s.canal = {}; s.az = random.Random(7); s.tempos = [(0, bpm)]; s.fin = 0; s.ac = []; s.segundas = []

    # Un canal por instrumento y lado
    def ch(s, ins, pan=64):
        k = (ins, pan)
        if k not in s.canal:
            # MIDI tiene 15 canales con instrumento: si ya van muchos, se comparte el lado
            if len(s.canal) >= 9:
                for (i, p), c in s.canal.items():
                    if i == ins: return c
            libres = [c for c in range(16) if c != 9]; assert len(s.canal) < 15, 'demasiados instrumentos'
            s.canal[k] = libres[len(s.canal)]
        return s.canal[k]

    def pon(s, ins, n, t, d, v, pan=64, corto=0.94):
        if s.bal and abs((t % 1) - 0.5) < 0.01: t += s.bal
        t += s.az.uniform(-0.008, 0.012); v = int(max(12, min(122, v + s.az.uniform(-6, 6))))
        c = 9 if ins == 'bat' else s.ch(ins, pan)
        s.ev.append((max(0, t), c, n if ins == 'bat' else n + s.tono, max(0.05, d * corto), v)); s.fin = max(s.fin, t + d)

    def voz(s, m, ins, v=84, oct=0, pan=64, corto=0.94, en=None, frase=None):
        """Melodía con respiración: cada frase crece y se apaga."""
        if len(m) > 2: s.segundas.append((m, ins, v, oct, pan, corto, s.t if en is None else en, frase, s.tono)); return
        no, tot = m; en = s.t if en is None else en; frase = frase or s.compas * 4
        for t, n, d in no:
            k = (t % frase) / frase; s.pon(ins, n + 12 * oct, en + t, d, v + 9 * (1 - abs(2 * k - 1)) - 4 + (5 if t % s.compas == 0 else 0), pan, corto)

    def armoniza(s):
        """La segunda voz canta la nota del acorde que queda justo debajo de la melodía."""
        for m, ins, v, oct, pan, corto, en, frase, tono in s.segundas:
            no = []
            for t, n, d in m[0]:
                a = next((x for x in reversed(s.ac) if x[0] <= en + t < x[1]), None)
                if not a: continue
                r_, q = acorde(a[2]); k = n - 3
                while (k - r_) % 12 not in q: k -= 1
                no.append((t, k, d))
            s.tono = tono; s.voz((no, m[1]), ins, v, oct, pan, corto, en, frase)
        s.segundas = []

    def base(s, acs, estilo, ins='pizz', bajo='bajo', v=58, vb=70, pan=44, en=None, paso=None):
        en = s.t if en is None else en; C = s.compas; paso = paso or C
        for i, a in enumerate(acs):
            if a == '-': continue
            r, q = acorde(a); t = en + i * paso; s.ac.append((t, t + paso, a)); b = 36 + r if r >= 4 else 48 + r; ac = [60 + (r + x) % 12 for x in q]; quinta = b + (7 if b + 7 < 55 else -5)
            P = lambda n, dt, d, vv=v, c=.8: s.pon(ins, n, t + dt, d, vv, pan, c); B = lambda n, dt, d, vv=vb, c=.8: bajo and s.pon(bajo, n, t + dt, d, vv, 64, c)
            if estilo == 'marcha':
                for z in range(int(paso)):
                    if z % 2 == 0: B(b if z % 4 == 0 else quinta, z, .9)
                    else: [P(n, z, .5) for n in ac[:3]]
            elif estilo == 'polca':
                for z in range(int(paso)):
                    B(b if z % 2 == 0 else quinta, z, .45); [P(n, z + .5, .4) for n in ac[:3]]
            elif estilo == 'arpa':
                pat = [b + 12, ac[0], ac[1], ac[2], ac[0] + 12, ac[2], ac[1], ac[0]]; B(b, 0, paso)
                for z in range(int(paso * 2)): P(pat[z % 8], z * .5, 1.2, v + (6 if z % 4 == 0 else 0), 1)
            elif estilo == 'arpa3':
                pat = [b + 12, ac[1], ac[2], ac[0] + 12, ac[2], ac[1]]; B(b, 0, paso)
                for z in range(int(paso * 2)): P(pat[z % 6], z * .5, 1.2, v, 1)
            elif estilo == 'jiga':
                for z in range(0, int(paso), 3): B(b if z % 6 == 0 else quinta, z, 2); [P(n, z + 2, .7) for n in ac[:3]]; [P(n, z + 1, .6, v - 14) for n in ac[1:3]]
            elif estilo == 'galope':
                for z in range(int(paso)):
                    if z % 2 == 0: B(b, z, .5)
                    for q2, vv in ((0, 8), (.5, -6), (.75, -2)): [P(n, z + q2, .22, v + vv) for n in ac[:3]]
            elif estilo == 'colchon':
                B(b, 0, paso, vb - 8, 1); [P(n, 0, paso, v, 1.02) for n in ac]
            elif estilo == 'rag':
                for z in range(int(paso)):
                    if z % 2 == 0: [B(x, z, .6) for x in ((b, b - 12) if z % 4 == 0 else (quinta,))]
                    else: [P(n, z, .5) for n in ac]
            elif estilo == 'son':
                B(b, 0, 1.2); B(quinta, 1.5, .9); B(b, 3 if paso > 3 else 2.5, .8)
                for z, vv in ((.5, 0), (1, -8), (2, 6), (2.5, -4), (3.5, 0)):
                    if z < paso: [P(n, z, .4, v + vv) for n in ac[:3]]

    def bat(s, dibujo, compases, v=62, en=None, C=None):
        """Percusión: {instrumento: «x..X»} repartido en el compás."""
        en = s.t if en is None else en; C = C or s.compas
        G = dict(bombo=36, tarola=38, borde=37, palma=39, plato=49, cerrado=42, abierto=46, pandero=54, maraca=70, clave=75, triangulo=81, bloque=76, madera=77, bongo=60, conga=63, plat2=57, escobilla=40)
        for c in range(compases):
            for k, p in dibujo.items():
                for i, x in enumerate(p):
                    if x != '.': s.pon('bat', G[k], en + c * C + i * C / len(p), .2, v + (16 if x == 'X' else 0) + s.az.uniform(-4, 4))

    def redoble(s, d, v0=30, v1=84):
        n = int(d * 6)
        for i in range(n): s.pon('bat', 38, s.t - d + i * d / n, .1, v0 + (v1 - v0) * i / n)

    def escala(s, de, a, d, ins, v=70, pan=64):
        n = abs(a - de); xs = [x for x in range(min(de, a), max(de, a) + 1) if (x % 12) in MAYOR]; xs = xs if a > de else xs[::-1]
        for i, x in enumerate(xs): s.pon(ins, x, s.t - d + i * d / len(xs), d / len(xs), v + i, pan)

    def ritmo(s, bpm): s.tempos.append((s.t, bpm))
    def sigue(s, pulsos): s.t += pulsos

    def midi(s, ruta):
        m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr); ms = []
        for t, b in s.tempos: ms.append((t, 0, mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(b))))
        for (ins, pan), c in s.canal.items(): ms += [(0, 0, mido.Message('program_change', channel=c, program=INS[ins])), (0, 0, mido.Message('control_change', channel=c, control=10, value=pan)), (0, 0, mido.Message('control_change', channel=c, control=91, value=62)), (0, 0, mido.Message('control_change', channel=c, control=7, value=104))]
        ms.append((0, 0, mido.Message('control_change', channel=9, control=7, value=88)))
        for t, c, n, d, v in s.ev: ms += [(t, 2, mido.Message('note_on', channel=c, note=n, velocity=v)), (t + d, 1, mido.Message('note_off', channel=c, note=n))]
        ms.sort(key=lambda x: (x[0], x[1])); ya = 0
        for t, _, x in ms: k = int(t * 480); tr.append(x.copy(time=k - ya)); ya = k
        m.save(ruta)


# ── Transformaciones de una melodía ──
def mas(m, k): return [(t, n + k, d) for t, n, d in m[0]], m[1]
def diat(n, k):
    o, g = divmod(n, 12); i = MAYOR.index(g) if g in MAYOR else min(range(7), key=lambda q: abs(MAYOR[q] - g)); i += k
    return 12 * (o + i // 7) + MAYOR[i % 7]
def terceras(m, *_): return m[0], m[1], 'segunda voz'
def junta(*ms):
    r = []; t = 0
    for m in ms: r += [(t + a, n, d) for a, n, d in m[0]]; t += m[1]
    return r, t


# ───────── Las piezas ─────────
def primavera():
    s = Pieza(108, 4, 0)
    p1 = 'e5 .5 e5 .5 e5 .5 d5 .25 c5 .25 g5 1.5 g5 .25 f5 .25'; A = mel(f'{p1} {p1} e5 .5 f5 .25 g5 .25 f5 .5 e5 .5 d5 1 r .5 c5 .5')
    q = 'g5 .5 f5 .25 e5 .25 f5 .5 g5 .5 a5 .5 g5 1 c5 .5'; B = mel(f'{q} {q} a5 .5 g5 .5 f5 .5 e5 .5 d5 .75 c5 .25 c5 1')
    ca = 'C C C C C G'.split(); cb = 'C C C C F G'.split()
    s.voz(mel('r 3.5 c5 .5'), 'cuerdas', 80); s.sigue(4)
    for i, (l, o, v) in enumerate((('cuerdas', 0, 90), ('flauta', 0, 66), ('cuerdas', 0, 90), ('oboe', 0, 72))):
        m = A if i < 2 else B; c = ca if i < 2 else cb; s.voz(m, l, v, o); s.voz(terceras(m), 'violin' if i % 2 == 0 else 'clarinete', v - 22, 0, 40); s.base(c, 'marcha' if i % 2 == 0 else 'arpa', 'pizz' if i % 2 == 0 else 'arpa', 'cello', 58, 74, paso=2); s.sigue(12)
    # Los pájaros
    for k in range(2):
        for j, (ins, p) in enumerate((('piccolo', 30), ('flauta', 98), ('ocarina', 64))): s.voz(mel('r %g g5 .25 a5 .25 g5 .25 a5 .25 g5 .5 e5 .5 c6 .25 b5 .25 c6 .5' % (j * 1.5 + .5)), ins, 60 - 6 * j, 1 if ins != 'ocarina' else 0, p)
        s.base(['C', 'G'], 'colchon', 'cuerdas', 'cello', 44, 48); s.sigue(8)
    for m, c in ((B, cb), (A, ca)):
        s.voz(m, 'cuerdas', 94); s.voz(m, 'trompeta', 60, 0, 80, .6); s.voz(m, 'glock', 52, 1); s.base(c, 'marcha', 'pizz', 'cello', 62, 80, paso=2); s.bat({'timbre' if 0 else 'triangulo': 'x...x...'}, 3, 44); s.sigue(12)
    s.voz(mel('c6 2 g5 1 e5 1 c5 3 r 1'), 'cuerdas', 70); s.base(['C', 'C'], 'arpa', 'arpa', 'cello', 50, 54); s.sigue(8); return s

def martinillo():
    s = Pieza(124, 4, 0, .1)
    T = mel('f5 1 g5 1 a5 1 f5 1 f5 1 g5 1 a5 1 f5 1 a5 1 bb5 1 c6 2 a5 1 bb5 1 c6 2 c6 .5 d6 .5 c6 .5 bb5 .5 a5 1 f5 1 c6 .5 d6 .5 c6 .5 bb5 .5 a5 1 f5 1 f5 1 c5 1 f5 2 f5 1 c5 1 f5 2')
    F2 = 'F Dm F Dm F F F F F Dm F Dm F F F F'.split()
    g = {'cerrado': 'x.x.x.x.', 'palma': '..x...x.', 'bombo': 'x...x...'}
    s.base(['F', 'Dm', 'Gm', 'C7'], 'marcha', 'guitarra', 'bajo', 60, 74); s.bat({'cerrado': 'x.x.x.x.'}, 4, 36); s.sigue(16)
    s.voz(T, 'clarinete', 84, 0, 50); s.base(F2, 'marcha', 'guitarra', 'bajo', 56, 72, paso=2); s.bat({'cerrado': 'x.x.x.x.', 'palma': '..x...x.'}, 8, 38); s.sigue(32)
    for i, (ins, pan, o) in enumerate((('marimba', 30, 0), ('silbido', 98, 0), ('acordeon', 64, 0))): s.voz(T, ins, 82 - 8 * i, o, pan, en=s.t + 8 * i)
    s.base(F2 + F2[:8], 'marcha', 'pizz', 'bajo', 58, 74, paso=2); s.bat(g, 12, 44); s.sigue(48)
    s.voz(T, 'trombon', 78, -1, 54); s.voz(terceras(T, 2), 'trompeta', 64, 0, 80, .7); s.base(F2, 'polca', 'guitarra', 'tuba', 54, 74, paso=2); s.bat(g, 8, 50); s.sigue(32)
    s.voz(mel('f6 .5 c6 .5 a5 .5 c6 .5 f6 2 r 4'), 'glock', 70); s.base(['F', 'F'], 'marcha', 'guitarra', 'bajo', 50, 66); s.sigue(8); return s

def mambru():
    s = Pieza(330, 6)
    A = mel('b4 2 b4 1 b4 1 a4 1 b4 1 c5 3 b4 2 b4 1 a4 2 a4 1 a4 1 g4 1 a4 1 b4 3 g4 2 a4 1 b4 2 b4 1 b4 1 a4 1 b4 1 c5 3 e5 2 e5 1 d5 1 d5 1 d5 1 c5 2 a4 1 g4 3 r 2 d5 1'); B = mel('d5 2 d5 1 e5 2 e5 1 d5 3 r 2 d5 1 d5 2 d5 1 e5 2 e5 1 d5 3 r 2 d4 1')
    ca = 'G G C G D7 D7 G G G G C C D7 D7 G G'.split(); cb = 'G C G G G C G D7'.split()
    R = {'pandero': 'x.xx.x', 'bombo': 'x..x..'}
    s.base(['G', 'D7', 'G', 'D7'], 'jiga', 'guitarra', 'bajo', 60, 76); s.bat({'pandero': 'x..x..'}, 4, 40); s.voz(mel('r 23 d4 1'), 'marimba', 80); s.sigue(24)
    for j, (l1, l2, p) in enumerate((('marimba', None, 64), ('acordeon', 'marimba', 64), ('trompeta', 'violin', 70))):
        s.voz(A, l1, 86, 1 if l1 == 'marimba' else 0, p); l2 and s.voz(terceras(A), l2, 62, 1 if l2 != 'marimba' else 0, 40); s.base(ca, 'jiga', 'guitarra', 'bajo', 58, 76, paso=3); s.bat(R, 8, 40 + j * 8); s.sigue(48)
        s.voz(B, ('flauta', 'violin', 'trompeta')[j], 82, 0); s.voz(terceras(B), ('clarinete', 'acordeon', 'violin')[j], 60, 0, 44); s.base(cb, 'jiga', 'guitarra', 'bajo', 58, 76, paso=3); s.bat(R, 4, 40 + j * 8); s.sigue(24)
    s.voz(A, 'marimba', 88, 1); s.voz(A, 'trompeta', 74, 0, 80); s.voz(terceras(A), 'violin', 70, 0, 40); s.base(ca, 'jiga', 'guitarra', 'bajo', 62, 80, paso=3); s.bat({**R, 'palma': '...x..'}, 8, 58); s.sigue(48)
    s.voz(mel('g5 1 d5 1 b4 1 g4 3 g5 3 r 3'), 'marimba', 78, 1); s.base(['G', 'G'], 'jiga', 'guitarra', 'bajo', 54, 70); s.sigue(12); return s

def cucaracha():
    s = Pieza(128, 4)
    A = mel('f4 1.5 a4 1 c4 .5 c4 .5 c4 .5 f4 1.5 a4 1 r 1.5 f4 1 f4 .5 e4 .5 e4 .5 d4 .5 d4 1 c4 2.5 c4 .5 c4 .5 c4 .5 e4 1.5 g4 1 c4 .5 c4 .5 c4 .5 e4 1.5 g4 1 r 1.5 c5 1 d5 .5 c5 .5 bb4 .5 a4 .5 g4 1 f4 2.5 r 1.5')
    B = mel('f4 .5 f4 .5 a4 .5 a4 .5 c5 1.5 a4 .5 c5 .5 d5 .5 c5 .5 bb4 .5 a4 .5 bb4 .5 g4 1 e4 .5 e4 .5 g4 .5 g4 .5 bb4 1.5 g4 .5 bb4 .5 c5 .5 bb4 .5 a4 .5 g4 .5 a4 .5 f4 1')
    ca = 'F F F C7 C7 C7 C7 F'.split(); cb = 'F C7 C7 F'.split(); R = {'maraca': 'x.xxx.xx', 'clave': 'x..x..x.', 'bongo': '....x.xx'}
    s.base(['F', 'C7', 'F', 'C7'], 'son', 'guitarra', 'bajo', 62, 80); s.bat({'maraca': 'x.xxx.xx'}, 4, 44); s.voz(mel('r 14.5 c4 .5 c4 .5 c4 .5'), 'trompeta', 84, 1); s.sigue(16)
    for l1, l2, v in (('marimba', None, 40), ('trompeta', 'trompeta', 52)):
        s.voz(A, l1, 88, 1, 72); l2 and s.voz(terceras(A), l2, 66, 1, 46); s.base(ca, 'son', 'guitarra', 'bajo', 58, 80); s.bat(R, 8, v); s.sigue(32)
        s.voz(junta(B, B), 'violin' if l2 else 'acordeon', 82, 1); s.voz(terceras(junta(B, B)), 'violin' if l2 else 'clarinete', 62, 1 if l2 else 0, 44); s.base(cb + cb, 'son', 'guitarra', 'bajo', 58, 80); s.bat(R, 8, v + 4); s.voz(mel('r 30.5 c4 .5 c4 .5 c4 .5'), l2 or 'marimba', 80, 1); s.sigue(32)
    s.voz(A, 'trompeta', 92, 1, 74); s.voz(terceras(A), 'trompeta', 74, 1, 50); s.voz(A, 'marimba', 74, 2); s.base(ca, 'son', 'guitarra', 'bajo', 64, 84); s.bat({**R, 'palma': '..x...x.'}, 8, 56); s.sigue(32)
    s.voz(mel('f5 .5 f5 .5 c5 1 f5 1 r 5'), 'trompeta', 84); s.base(['F', '-'], 'son', 'guitarra', 'bajo', 60, 80); s.sigue(6); return s

def cancan():
    s = Pieza(152, 4)
    A = mel('c5 2 d5 .5 f5 .5 e5 .5 d5 .5 g5 1 g5 1 g5 .5 a5 .5 e5 .5 f5 .5 d5 1 d5 1 d5 .5 f5 .5 e5 .5 d5 .5 c5 .5 c6 .5 b5 .5 a5 .5 g5 .5 f5 .5 e5 .5 d5 .5'); Z = mel('c5 2 d5 .5 f5 .5 e5 .5 d5 .5 g5 1 g5 1 g5 .5 a5 .5 e5 .5 f5 .5 d5 1 d5 1 d5 .5 f5 .5 e5 .5 d5 .5 c5 .5 g5 .5 d5 .5 e5 .5 c5 1 r 1')
    M = mel('e6 .5 d6 .5 c6 .5 b5 .5 c6 .5 g5 .5 e5 .5 g5 .5 f5 .5 a5 .5 d6 .5 c6 .5 b5 1 g5 1 e6 .5 d6 .5 c6 .5 b5 .5 c6 .5 e6 .5 g6 .5 e6 .5 d6 .5 b5 .5 g5 .5 b5 .5 c6 1 r 1')
    ca = 'C G7 C G7 G7 G7 C G7'.split(); cz = 'C G7 C G7 G7 G7 C C'.split(); cm = 'C C F G7 C C G7 C'.split()
    R = {'bombo': 'x...x...', 'tarola': '..x...x.', 'cerrado': 'xxxxxxxx'}
    s.base(['G7', 'G7'], 'polca', 'pizz', 'tuba', 60, 78); s.redoble(-0 or .001); s.sigue(8); s.escala(67, 83, 2, 'cuerdas', 70)
    for (l, l2, v, tono) in (('cuerdas', 'flauta', 46, 0), ('clarinete', 'xilo', 48, 0), ('trompeta', 'piccolo', 56, 2)):
        s.tono = tono
        for m, c in ((A, ca), (Z, cz)): s.voz(m, l, 92); s.voz(m, l2, 64, 1, 80); s.base(c, 'polca', 'pizz', 'tuba', 60, 80, paso=2); s.bat(R, 4, v); s.sigue(16)
        for k in range(2): s.voz(M, ('xilo', 'glock', 'cuerdas')[(k + tono) % 3], 78); s.voz(terceras(M), 'clarinete', 54, 0, 44); s.base(cm, 'polca', 'pizz', 'fagot', 56, 74, paso=2); s.bat({'pandero': 'x.x.x.x.', 'bombo': 'x...x...'}, 4, 44); s.sigue(16)
    for m, c in ((A, ca), (Z, cz)): s.voz(m, 'cuerdas', 96); s.voz(m, 'trompeta', 84, 0, 76, .7); s.voz(m, 'piccolo', 66, 1, 90); s.voz(terceras(m), 'metales', 70, -1, 44); s.base(c, 'polca', 'pizz', 'tuba', 64, 84, paso=2); s.bat({**R, 'plato': 'x.......'}, 4, 60); s.sigue(16)
    s.base(['C', 'C'], 'polca', 'cuerdas', 'tuba', 70, 84, paso=2); s.sigue(4); s.base(['C'], 'colchon', 'metales', 'tuba', 74, 84, paso=1); s.sigue(4); return s

def tell():
    s = Pieza(138, 4)
    p1 = 'g4 .25 g4 .25 g4 .5 g4 .25 g4 .25 g4 .5 g4 .25 g4 .25 c5 .5 d5 .5 e5 .5'; p2 = 'g4 .25 g4 .25 g4 .5 g4 .25 g4 .25 g4 .5 c5 .25 e5 .25 e5 .5 d5 .25 b4 .25 g4 .5'; p4 = 'c5 .25 e5 .25 g5 1.25 f5 .25 e5 .25 d5 .25 c5 .5 e5 .5 c5 .5'
    A = mel(f'{p1} {p2} {p1} {p4}'); B = mel('e5 .5 e5 .25 f5 .25 e5 .5 d5 .5 c5 .5 b4 .5 a4 1 d5 .5 d5 .25 e5 .25 d5 .5 c5 .5 b4 .5 a4 .5 g4 1 e5 .5 e5 .25 f5 .25 e5 .5 d5 .5 c5 .5 b4 .5 a4 .5 c5 .5 b4 .5 a4 .5 g4 .5 f#4 .5 g4 1 r 1')
    ca = 'C C C G7 C C C C'.split(); cb = 'Am Am G7 G7 Am Am G7 G7'.split(); R = {'tarola': 'x.xxx.xxx.xxx.xx', 'bombo': 'x...x...'}
    F = mel('g4 .25 g4 .25 g4 .5 g4 .25 g4 .25 g4 .5 g4 .25 g4 .25 g4 .5 g4 1 c5 .25 c5 .25 c5 .5 c5 .25 c5 .25 c5 .5 c5 .25 c5 .25 c5 .5 c5 1 e5 .25 e5 .25 e5 .5 e5 .25 e5 .25 e5 .5 e5 .25 e5 .25 e5 .5 e5 1 g5 .25 g5 .25 g5 .5 g5 .25 g5 .25 g5 .5 g5 1 r 1')
    s.voz(F, 'trompeta', 92, 0, 72); s.voz(mas(F, -12), 'corno', 80, 0, 50); s.bat({'tarola': 'x.xxx.xx'}, 4, 40); s.sigue(16)
    for i in range(2):
        s.tono = 0 if i == 0 else 5 - 3
        for l in ('cuerdas', 'clarinete' if i else 'flauta'): s.voz(A, l, 90, 1, 64, .6); s.voz(terceras(A), 'cuerdas' if i else 'violin', 60, 1, 40, .6); s.base(ca, 'galope', 'pizz', 'bajo', 50, 78, paso=2); s.bat(R, 4, 36 + i * 6); s.sigue(16)
        s.voz(B, 'oboe' if i == 0 else 'violin', 84, 1); s.voz(terceras(B), 'fagot', 60, 0, 44); s.base(cb, 'galope', 'pizz', 'bajo', 46, 72, paso=2); s.bat({'pandero': 'x.x.x.x.'}, 4, 40); s.sigue(16)
        s.voz(A, 'cuerdas', 94, 1, 64, .6); s.voz(A, 'trompeta', 80, 0, 80, .6); s.voz(mas(A, -12), 'corno', 66, 0, 48, .6); s.base(ca, 'galope', 'pizz', 'tuba', 54, 82, paso=2); s.bat({**R, 'plato': 'x.......'}, 4, 48); s.sigue(16)
    s.voz(mel('c5 .25 c5 .25 c5 .5 c5 .25 c5 .25 c5 .5 c5 .5 e5 .5 g5 .5 e5 .5 c5 1 r 1 c5 2'), 'metales', 88, 0); s.base(['C', 'C'], 'galope', 'cuerdas', 'tuba', 54, 82, paso=2); s.sigue(8); return s

def turca():
    s = Pieza(126, 2)
    A = mel('b4 .25 a4 .25 g#4 .25 a4 .25 c5 .5 r .5 d5 .25 c5 .25 b4 .25 c5 .25 e5 .5 r .5 f5 .25 e5 .25 d#5 .25 e5 .25 b5 .25 a5 .25 g#5 .25 a5 .25 b5 .25 a5 .25 g#5 .25 a5 .25 c6 1 a5 .5 c6 .5 b5 .5 a5 .5 g5 .5 a5 .5 b5 .5 a5 .5 g5 .5 a5 .5 b5 .5 a5 .5 g5 .5 f#5 .5 e5 1')
    B = mel('e5 .5 f5 .5 g5 .5 g5 .5 a5 .25 g5 .25 f5 .25 e5 .25 d5 1 e5 .5 f5 .5 g5 .5 g5 .5 a5 .25 g5 .25 f5 .25 e5 .25 d5 1 c5 .5 d5 .5 e5 .5 e5 .5 f5 .25 e5 .25 d5 .25 c5 .25 b4 1 c5 .5 d5 .5 e5 .5 e5 .5 f5 .25 e5 .25 d5 .25 c5 .25 b4 1')
    ca = '- Am Am Am Am Em Em Em'.split() ; ca = 'Am Am Am Am Em Em Em Em'.split(); cb = 'C G C G Am Em Am E7'.split(); R = {'bombo': 'x.x.', 'tarola': '.x.x', 'triangulo': 'xxxx'}
    s.base(['Am'] * 4, 'marcha', 'pizz', 'fagot', 56, 74); s.bat({'bombo': 'x.x.', 'pandero': '.x.x'}, 4, 40); s.sigue(8)
    for i, (l, l2) in enumerate((('piano', None), ('clarinete', 'glock'), ('cuerdas', 'piccolo'))):
        for z in range(2): s.voz(A, l, 86, 0, corto=.8); l2 and s.voz(A, l2, 56, 1, 84, .7); s.base(ca, 'marcha', 'pizz', 'fagot', 56, 74); s.bat(R, 8, 36 + 8 * i); s.sigue(A[1])
        s.voz(B, ('oboe', 'xilo', 'trompeta')[i], 84); s.voz(terceras(B), 'clarinete', 58, 0, 44); s.base(cb, 'marcha', 'guitarra' if i == 0 else 'pizz', 'fagot', 56, 74); s.bat({'pandero': 'x.xx', 'bombo': 'x...'}, 8, 42 + 6 * i); s.sigue(B[1])
    s.voz(A, 'cuerdas', 94); s.voz(A, 'piano', 80, 1); s.voz(mas(A, -12), 'fagot', 66); s.base(ca, 'marcha', 'metales', 'tuba', 56, 82); s.bat({**R, 'plato': 'x...'}, 8, 54); s.sigue(A[1])
    s.voz(mel('a5 .5 e5 .5 c5 .5 e5 .5 a5 1 r 1 a4 1'), 'cuerdas', 88); s.base(['Am', 'Am'], 'marcha', 'pizz', 'tuba', 60, 80); s.sigue(6); return s

def gruta():
    s = Pieza(112, 4)
    A = mel('b3 .5 c#4 .5 d4 .5 e4 .5 f#4 .5 d4 .5 f#4 1 f4 .5 c#4 .5 f4 1 e4 .5 c4 .5 e4 1 b3 .5 c#4 .5 d4 .5 e4 .5 f#4 .5 d4 .5 f#4 .5 b4 .5 a4 .5 f#4 .5 d4 .5 f#4 .5 a4 2')
    B = mel('f#4 .5 g#4 .5 a#4 .5 b4 .5 c#5 .5 a#4 .5 c#5 1 d5 .5 a#4 .5 d5 1 c#5 .5 a#4 .5 c#5 1 f#4 .5 g#4 .5 a#4 .5 b4 .5 c#5 .5 a#4 .5 c#5 1 d5 .5 a#4 .5 d5 1 c#5 2')
    ca = 'Bm Bm C# C Bm Bm D D'.split(); cb = 'F# F# Bb F# F# F# Bb F#'.split()
    pasos = (('fagot', 'pizz', 112, 0, {}), ('pizz', 'clarinete', 120, 0, {'triangulo': 'x.......'}), ('cuerdas', 'oboe', 134, 1, {'bombo': 'x...x...', 'cerrado': '..x...x.'}), ('cuerdas', 'trompeta', 152, 1, {'bombo': 'x...x...', 'tarola': '..x...x.', 'pandero': 'xxxxxxxx'}), ('cuerdas', 'metales', 172, 1, {'bombo': 'x.x.x.x.', 'tarola': '.x.x.x.x', 'plato': 'x.......'}))
    for i, (l, l2, bpm, o, R) in enumerate(pasos):
        for m, c in ((A, ca), (B, cb), (A, ca)) if i in (0, 2, 3, 4) else ((A, ca), (A, ca)):
            s.ritmo(bpm); s.voz(m, l, 66 + i * 7, o, 56, .55); i and s.voz(m, l2, 52 + i * 8, 0, 80, .55); i > 2 and s.voz(mas(m, -12), 'trombon', 70, 0, 44, .5)
            s.base(c, 'marcha' if i < 2 else 'polca', 'pizz' if i < 3 else 'tremolo', 'cello' if i < 2 else 'tuba', 44 + i * 6, 64 + i * 5, paso=2); R and s.bat(R, 4, 38 + i * 6); s.sigue(16)
    for k in range(3): s.pon('metales', 59, s.t, .4, 100); s.pon('cuerdas', 71, s.t, .4, 100); s.pon('timbal', 47, s.t, .5, 104); s.bat({'plato': 'x'}, 1, 70, C=1); s.sigue(2 if k < 2 else 4)
    return s

def oda():
    s = Pieza(116, 4)
    a = 'f#4 1 f#4 1 g4 1 a4 1 a4 1 g4 1 f#4 1 e4 1 d4 1 d4 1 e4 1 f#4 1'; A = mel(f'{a} f#4 1.5 e4 .5 e4 2'); Z = mel(f'{a} e4 1.5 d4 .5 d4 2'); B = mel('e4 1 e4 1 f#4 1 d4 1 e4 1 f#4 .5 g4 .5 f#4 1 d4 1 e4 1 f#4 .5 g4 .5 f#4 1 e4 1 d4 1 e4 1 a3 2')
    ca = 'D D A7 D D D D A7'.split(); cz = 'D D A7 D D D A7 D'.split(); cb = 'A7 D A7 D A7 D Bm A7'.split(); D3 = terceras
    s.voz(mel('d3 4 a3 4'), 'cello', 60); s.sigue(4)
    for m, c in ((A, ca), (Z, cz)): s.voz(m, 'cello', 80, 0, 56); s.base(c, 'arpa', 'arpa', None, 44, paso=2); s.sigue(16)
    for m, c in ((B, cb), (Z, cz)): s.voz(m, 'clarinete', 82, 1); s.voz(D3(m), 'corno', 60, 1, 44); s.base(c, 'arpa', 'arpa', 'cello', 50, 60, paso=2); s.sigue(16)
    for m, c in ((A, ca), (Z, cz), (B, cb), (Z, cz)): s.voz(m, 'cuerdas', 90, 1); s.voz(m, 'coro', 70, 0, 64, 1); s.voz(D3(m), 'violin', 64, 1, 40); s.base(c, 'marcha', 'pizz', 'tuba', 56, 76, paso=2); s.bat({'bombo': 'x...x...', 'tarola': '..x...x.'}, 4, 42); s.sigue(16)
    s.tono = 2; s.redoble(2)
    for m, c in ((A, ca), (Z, cz)): s.voz(m, 'trompeta', 92, 1, 74); s.voz(m, 'cuerdas', 92, 1); s.voz(m, 'coro', 84, 1, 64, 1); s.voz(D3(m), 'metales', 74, 0, 44); s.voz(m, 'glock', 60, 2); s.base(c, 'polca', 'pizz', 'tuba', 60, 84, paso=2); s.bat({'bombo': 'x...x...', 'tarola': '..x...xx', 'plato': 'x.......'}, 4, 56); s.sigue(16)
    s.base(['D'], 'colchon', 'metales', 'tuba', 76, 84); s.pon('timbal', 38, s.t, 3, 100); s.bat({'plato': 'x...'}, 1, 70); s.sigue(6); return s

def serenata():
    s = Pieza(126, 4)
    A = mel('g4 1 r .5 d4 .5 g4 1 r .5 d4 .5 g4 .5 d4 .5 g4 .5 b4 .5 d5 1 r 1 c5 1 r .5 a4 .5 c5 1 r .5 a4 .5 c5 .5 a4 .5 f#4 .5 a4 .5 d4 1 r 1'); B = mel('g4 .5 g4 1 b4 .25 a4 .25 g4 1 r 1 g4 .5 f#4 1 a4 .25 c5 .25 f#4 1 r 1 g4 .5 g4 1 b4 .25 a4 .25 g4 1 r 1 a4 .5 g4 .5 f#4 .5 e4 .5 d4 1 r 1')
    C = mel('d5 2 b4 .5 d5 .5 c5 .5 a4 .5 b4 1.5 g4 .5 g4 1 r 1 c5 2 a4 .5 c5 .5 b4 .5 g4 .5 a4 1.5 f#4 .5 d4 1 r 1')
    ca = 'G G D7 D7'.split(); cb = 'G D7 G D7'.split(); cc = 'G G Am D7'.split()
    s.base(['G', 'G'], 'marcha', 'pizz', 'cello', 58, 70); s.sigue(8)
    for i, (l, l2) in enumerate((('cuerdas', None), ('flauta', 'pizz'), ('cuerdas', 'clarinete'))):
        s.voz(A, l, 90, 1); l2 and s.voz(A, l2, 66, 0, 80); s.voz(mas(A, -12), 'cello', 66, 1); s.base(ca, 'marcha', 'pizz', 'cello', 52, 70); s.sigue(16)
        s.voz(B, 'violin' if i != 1 else 'oboe', 82, 1); s.base(cb, 'arpa', 'pizz' if i != 1 else 'arpa', 'cello', 48, 64); i and s.bat({'triangulo': 'x...x...'}, 4, 38); s.sigue(16)
        s.voz(junta(C, C), ('clarinete', 'celesta', 'cuerdas')[i], 78, 1); s.voz(terceras(junta(C, C)), 'fagot', 54, 0, 44); s.base(cc + cc, 'marcha', 'pizz', 'cello', 54, 68); s.bat({'escobilla': '..x...x.'}, 8, 32 + 4 * i); s.sigue(32)
    s.voz(A, 'cuerdas', 94, 1); s.voz(A, 'glock', 60, 2); s.voz(mas(A, -12), 'corno', 66, 1, 44); s.base(ca, 'polca', 'pizz', 'cello', 54, 76); s.sigue(16); s.voz(mel('g5 1 d5 .5 b4 .5 g4 2 r 4'), 'cuerdas', 76); s.base(['G', '-'], 'marcha', 'pizz', 'cello', 56, 70); s.sigue(8); return s

def ragtime():
    s = Pieza(150, 4)
    A = mel('e4 .5 c5 1 e4 .5 c5 1 e4 .5 c5 3 r .5 c6 .5 d6 .5 d#6 .5 e6 .5 c6 .5 d6 .5 e6 1 b5 .5 d6 1 c6 3 d4 .5 d#4 .5 e4 .5 c5 1 e4 .5 c5 1 e4 .5 c5 3 r .5 a5 .5 g5 .5 f#5 .5 a5 .5 c6 .5 e6 1 d6 .5 c6 .5 a5 .5 d6 1 r 2 d4 .5 d#4 .5'.replace('c5 3 r .5 c6', 'c5 3 c6').replace('c5 3 r .5 a5 .5 g5 .5 f#5', 'c5 3.5 a5 .5 g5 .5 f#5'))
    # cada frase ocupa ocho compases exactos
    A = mel('e4 .5 c5 1 e4 .5 c5 1 e4 .5 c5 .5 | c5 2.5 c6 .5 d6 .5 d#6 .5 | e6 .5 c6 .5 d6 .5 e6 1 b5 .5 d6 1 | c6 3 d4 .5 d#4 .5 | e4 .5 c5 1 e4 .5 c5 1 e4 .5 c5 .5 | c5 3 a5 .5 g5 .5 | f#5 .5 a5 .5 c6 .5 e6 1 d6 .5 c6 .5 a5 .5 | d6 3 d4 .5 d#4 .5')
    Z = mel('e4 .5 c5 1 e4 .5 c5 1 e4 .5 c5 .5 | c5 2.5 c6 .5 d6 .5 d#6 .5 | e6 .5 c6 .5 d6 .5 e6 1 b5 .5 d6 1 | c6 3 c6 .5 d6 .5 | e6 .5 c6 .5 d6 .5 e6 1 c6 .5 d6 .5 c6 .5 | e6 .5 c6 .5 d6 .5 e6 1 c6 .5 d6 .5 c6 .5 | e6 .5 c6 .5 d6 .5 e6 1 b5 .5 d6 1 | c6 3 d4 .5 d#4 .5')
    ca = 'C C F C C G7 C C C C F C D7 D7 G7 G7'.split(); cz = 'C C F C C G7 C C C C7 F Fm C G7 C C'.split()
    s.voz(mel('d6 .5 e6 .5 c6 .5 a5 1 b5 .5 g5 1 d5 .5 e5 .5 c5 .5 a4 1 b4 .5 g4 1 d4 .5 e4 .5 c4 .5 a3 1 b3 .5 a3 .5 g#3 .5 g3 1 r 2 d4 .5 d#4 .5'), 'piano', 84); s.sigue(16)
    for i, (l, l2) in enumerate((('piano', None), ('clarinete', 'piano'), ('xilo', 'trompeta'))):
        for m, c in ((A, ca), (Z, cz)): s.voz(m, l, 86, 0); l2 and s.voz(m, l2, 60, 0, 84); s.base(c, 'rag', 'piano' if i < 2 else 'guitarra', 'tuba' if i else 'bajo', 56, 72, paso=2); i and s.bat({'madera': 'x.x.x.x.', 'escobilla': '..x...x.'}, 8, 40); s.sigue(32)
    s.voz(mel('c5 1 g5 1 c6 1 r 3'), 'piano', 84); s.base(['C', '-'], 'rag', 'piano', 'tuba', 56, 74, paso=3); s.sigue(5); return s


def jarabe():
    s = Pieza(330, 6)
    A = mel('a5 1 f#5 1 f5 1 f#5 1 d5 1 c#5 1 | d5 1 a4 2 r 1 f#4 1 g4 1 | a4 1 b4 1 c#5 1 d5 1 e5 1 f#5 1 | g5 1 e5 2 r 1 g5 1 f#5 1 | g5 1 e5 1 d#5 1 e5 1 c#5 1 b4 1 | c#5 1 a4 2 r 1 a5 1 g#5 1 | a5 1 b5 1 a5 1 g5 1 f#5 1 e5 1 | d5 3 r 1 a5 1 g#5 1')
    ca = 'D D D A7 A7 A7 A7 D'.split(); R = {'maraca': 'x.xx.x', 'bombo': 'x..x..'}; Q = {**R, 'madera': '..x..x', 'palma': '...x..'}
    s.base(['D', 'A7', 'D', 'A7'], 'jiga', 'guitarra', 'bajo', 62, 80); s.bat({'maraca': 'x.xx.x'}, 4, 44); s.voz(mel('r 22 a5 1 g#5 1'), 'trompeta', 82); s.sigue(24)
    for l1, l2, v in (('trompeta', None, 42), ('violin', 'violin', 48), ('trompeta', 'trompeta', 54)):
        s.voz(A, l1, 88, 0, 74); l2 and s.voz(terceras(A), l2, 66, 0, 46); s.base(ca, 'jiga', 'guitarra', 'bajo', 60, 80); s.bat(R if v < 54 else Q, 8, v); s.sigue(48)
    # La respuesta, una cuarta arriba: marimba y acordeón se turnan
    G = [('G' if a == 'D' else 'D7') for a in ca]
    s.voz(mas(A, 5), 'marimba', 90, 0, 60); s.base(G, 'jiga', 'guitarra', 'bajo', 58, 78); s.bat({'maraca': 'x.xx.x', 'madera': '..x..x'}, 8, 44); s.sigue(48)
    s.voz(mas(A, 5), 'acordeon', 82, -1, 60); s.voz(terceras(mas(A, 5)), 'marimba', 64, 0, 40); s.base(G, 'jiga', 'guitarra', 'bajo', 58, 78); s.bat(R, 8, 48); s.sigue(48)
    s.voz(A, 'trompeta', 92, 0, 76); s.voz(terceras(A), 'trompeta', 72, 0, 50); s.voz(A, 'violin', 72, 0, 36); s.base(ca, 'jiga', 'guitarra', 'bajo', 64, 84); s.bat(Q, 8, 60); s.sigue(48)
    s.voz(mel('d5 1 d5 1 d5 1 a5 2 r 1 d6 2 r 7'), 'trompeta', 86); s.base(['D', 'D'], 'jiga', 'guitarra', 'bajo', 60, 78); s.sigue(12); return s

def tarantela():
    s = Pieza(372, 6)
    A = mel('e5 2 e5 1 a5 2 a5 1 | e5 2 e5 1 e5 1 f5 1 e5 1 | f5 2 f5 1 a5 1 g5 1 f5 1 | e5 2 e5 1 c5 1 d5 1 e5 1 | d5 2 d5 1 b4 1 c5 1 d5 1 | c5 2 c5 1 a4 1 b4 1 c5 1 | b4 1 a4 1 b4 1 d5 1 c5 1 b4 1 | a4 3 a5 2 a5 1')
    B = mel('c5 1 b4 1 c5 1 d5 1 c5 1 b4 1 | c5 2 c5 1 a4 1 b4 1 c5 1 | b4 1 a4 1 b4 1 d5 1 c5 1 b4 1 | a4 3 a4 2 b4 1')
    ca = 'Am Am F Am E7 Am E7 Am'.split(); cb = 'Am Am E7 Am'.split(); R = {'pandero': 'x.xx.x', 'bombo': 'x..x..'}
    s.base(['Am', 'E7', 'Am', 'E7'], 'jiga', 'guitarra', 'bajo', 62, 78); s.bat({'pandero': 'x.xx.x'}, 4, 48); s.voz(mel('r 21 a5 2 a5 1'), 'acordeon', 80); s.sigue(24)
    for l1, l2, l3, v in (('acordeon', None, 'clarinete', 44), ('violin', 'acordeon', 'flauta', 50), ('clarinete', 'violin', 'acordeon', 54)):
        for _ in range(2 if v > 44 else 1): s.voz(A, l1, 86); l2 and s.voz(terceras(A), l2, 62, 0, 42); s.base(ca, 'jiga', 'guitarra', 'bajo', 58, 78); s.bat(R, 8, v); s.sigue(48)
        s.voz(junta(B, B), l3, 82, 1 if l3 == 'flauta' else 0, 72); s.voz(terceras(junta(B, B)), 'violin', 60, 0, 44); s.base(cb + cb, 'jiga', 'guitarra', 'bajo', 58, 78); s.bat({**R, 'triangulo': 'x.....'}, 8, v); s.sigue(48)
    # Un respiro en tono mayor, y otra vez a bailar
    C_ = mel('e5 2 e5 1 g5 2 g5 1 | c6 3 g5 3 | a5 2 a5 1 g5 1 f5 1 e5 1 | d5 3 r 3 | d5 2 d5 1 f5 2 f5 1 | b5 3 g5 3 | a5 1 b5 1 a5 1 g5 1 f5 1 d5 1 | c5 3 a5 2 a5 1')
    s.voz(C_, 'flauta', 84); s.voz(terceras(C_), 'clarinete', 62, 0, 44); s.base('C C F G G7 G7 G7 C'.split(), 'jiga', 'guitarra', 'bajo', 56, 74); s.bat(R, 8, 44); s.sigue(48)
    s.voz(A, 'acordeon', 90); s.voz(A, 'violin', 76, 0, 36); s.voz(terceras(A), 'clarinete', 64, 0, 86); s.base(ca, 'jiga', 'guitarra', 'bajo', 64, 84); s.bat({**R, 'palma': '...x..'}, 8, 60); s.sigue(48)
    s.voz(mel('a5 1 e5 1 c5 1 a4 3 a5 3 r 3'), 'acordeon', 82); s.base(['Am', 'Am'], 'jiga', 'guitarra', 'bajo', 58, 76); s.sigue(12); return s

def yankee():
    s = Pieza(204, 4, -5)
    A = mel('c5 1 c5 1 d5 1 e5 1 | c5 1 e5 1 d5 1 g4 1 | c5 1 c5 1 d5 1 e5 1 | c5 2 b4 2 | c5 1 c5 1 d5 1 e5 1 | f5 1 e5 1 d5 1 c5 1 | b4 1 g4 1 a4 1 b4 1 | c5 2 c5 2')
    B = mel('a4 1.5 b4 .5 a4 1 g4 1 | a4 1 b4 1 c5 2 | g4 1.5 a4 .5 g4 1 f4 1 | e4 2 g4 2 | a4 1.5 b4 .5 a4 1 g4 1 | a4 1 b4 1 c5 1 a4 1 | g4 1 c5 1 b4 1 d5 1 | c5 2 c5 2')
    ca = 'C C C G C C C G C C F F G G C C'.split(); cb = 'F F F F C C C C F F F F C G C C'.split(); R = {'tarola': 'x.xxx.x.', 'bombo': 'x...x...'}
    s.bat({'tarola': 'X.xxX.x.'}, 4, 40); s.base(['C', 'G', 'C', 'G'], 'marcha', 'pizz', 'bajo', 54, 72); s.sigue(16)
    for i, (l1, l2, l3, o) in enumerate((('piccolo', None, 'flauta', 0), ('clarinete', 'marimba', 'silbido', 0), ('trompeta', 'corno', 'piccolo', 0))):
        s.voz(A, l1, 82, 0, 72); l2 and s.voz(terceras(A), l2, 60, 0, 44); s.base(ca, 'marcha', 'pizz', 'bajo' if i < 2 else 'tuba', 56, 74, paso=2); s.bat(R if i else {'tarola': 'x.xxx.x.'}, 8, 34 + 8 * i); s.sigue(32)
        s.voz(B, l3, 82, 1 if l3 != 'silbido' else 0, 60); s.voz(B, 'clarinete' if i != 1 else 'guitarra', 64, 0, 44); s.base(cb, 'marcha', 'pizz', 'bajo' if i < 2 else 'tuba', 56, 74, paso=2); s.bat({**R, 'triangulo': 'x...x...'}, 8, 34 + 8 * i); s.sigue(32)
    s.voz(junta(A, B), 'trompeta', 86, 0, 76); s.voz(junta(A, B), 'piccolo', 66, 1, 40); s.voz(terceras(junta(A, B)), 'trombon', 62, -1, 50); s.base(ca + cb, 'marcha', 'pizz', 'tuba', 60, 80, paso=2); s.bat({**R, 'palma': '..x...x.'}, 16, 54); s.sigue(64)
    s.voz(mel('g5 1 e5 1 c5 1 e5 1 g5 1 c6 1 r 2'), 'piccolo', 78, 0); s.base(['C', 'C'], 'marcha', 'pizz', 'bajo', 54, 72); s.sigue(8); return s

def rema():
    s = Pieza(318, 6)
    A = mel('c5 3 c5 3 | c5 2 d5 1 e5 3 | e5 2 d5 1 e5 2 f5 1 | g5 6 | c6 1 c6 1 c6 1 g5 1 g5 1 g5 1 | e5 1 e5 1 e5 1 c5 1 c5 1 c5 1 | g5 2 f5 1 e5 2 d5 1 | c5 6')
    ca = 'C C C C C C G7 C'.split(); R = {'maraca': 'x.xx.x', 'bombo': 'x..x..'}
    s.base(['C', 'F', 'C', 'G7'], 'jiga', 'guitarra', 'bajo', 56, 72); s.bat({'maraca': 'x.xx.x'}, 4, 34); s.voz(mel('g5 2 e5 1 c5 2 e5 1 a5 2 f5 1 c5 3 g5 2 e5 1 c5 2 e5 1 d5 2 b4 1 g4 3'), 'marimba', 74, 0, 40); s.sigue(24)
    s.voz(A, 'silbido', 82, 0); s.base(ca, 'jiga', 'guitarra', 'bajo', 56, 72); s.bat({'maraca': 'x.xx.x'}, 8, 36); s.sigue(48)
    s.voz(A, 'marimba', 88, 0); s.voz(terceras(A), 'clarinete', 60, 0, 44); s.base(ca, 'jiga', 'guitarra', 'bajo', 56, 74); s.bat(R, 8, 40); s.sigue(48)
    # En canon: cada barquita sale dos compases después
    for i, (ins, pan) in enumerate((('flauta', 30), ('clarinete', 98), ('acordeon', 64))): s.voz(junta(A, A), ins, 80 - 6 * i, 0, pan, en=s.t + 12 * i)
    s.base(['C'] * 20, 'jiga', 'pizz', 'bajo', 56, 74); s.bat(R, 20, 42); s.sigue(120)
    F = mas(A, 5); s.voz(F, 'violin', 82, 0, 40); s.voz(terceras(F), 'marimba', 62, 0, 84); s.base('F F F F F F C7 F'.split(), 'jiga', 'guitarra', 'bajo', 58, 74); s.bat({**R, 'triangulo': 'x.....'}, 8, 44); s.sigue(48)
    s.voz(A, 'acordeon', 86); s.voz(A, 'glock', 58, 1); s.voz(terceras(A), 'violin', 64, 0, 40); s.base(ca, 'jiga', 'guitarra', 'bajo', 60, 78); s.bat({**R, 'palma': '...x..'}, 8, 50); s.sigue(48)
    s.voz(mel('g5 2 e5 1 c5 2 e5 1 c6 3 r 3'), 'marimba', 76); s.base(['C', 'C'], 'jiga', 'guitarra', 'bajo', 52, 68); s.sigue(12); return s

def comadreja():
    s = Pieza(342, 6)
    A = mel('c5 2 c5 1 d5 2 d5 1 | e5 1 g5 1 e5 1 c5 2 g4 1 | c5 2 c5 1 d5 2 d5 1 | e5 3 c5 2 g4 1 | c5 2 c5 1 d5 2 d5 1 | e5 1 g5 1 e5 1 c5 3 | a5 3 d5 2 f5 1 | e5 3 c5 3')
    ca = 'C G C C C G C C C G C C F G7 C C'.split(); R = {'madera': 'x.xx.x', 'bombo': 'x..x..'}
    # El «¡pop!» suena siempre en la nota alta de la penúltima frase
    pop = lambda en: (s.pon('bat', 57, en + 36, .3, 58), s.pon('bat', 39, en + 36, .2, 84))
    s.base(['C', 'G7', 'C', 'G7'], 'jiga', 'pizz', 'bajo', 58, 74); s.bat({'madera': 'x.xx.x'}, 4, 40); s.voz(mel('r 23 g4 1'), 'clarinete', 80); s.sigue(24)
    for l1, l2, v in (('clarinete', None, 38), ('xilo', 'clarinete', 44), ('flauta', 'violin', 46)):
        s.voz(A, l1, 86, 0, 66); l2 and s.voz(terceras(A), l2, 62, 0, 42); pop(s.t); s.base(ca, 'jiga', 'pizz', 'bajo', 58, 76, paso=3); s.bat(R, 8, v); s.sigue(48)
    G = [dict(C='F', G='C', F='Bb', G7='C7')[a] for a in ca]; M = mas(A, 5)
    s.voz(M, 'fagot', 90, -1, 60); s.voz(M, 'marimba', 64, 0, 90); pop(s.t); s.base(G, 'jiga', 'guitarra', 'bajo', 54, 70, paso=3); s.bat({'madera': 'x.xx.x'}, 8, 40); s.sigue(48)
    s.voz(M, 'acordeon', 84, 0); s.voz(terceras(M), 'violin', 64, 0, 40); pop(s.t); s.base(G, 'jiga', 'guitarra', 'bajo', 58, 76, paso=3); s.bat({**R, 'pandero': 'x..x..'}, 8, 46); s.sigue(48)
    s.voz(A, 'trompeta', 84, 0, 76); s.voz(A, 'xilo', 72, 1, 40); s.voz(terceras(A), 'clarinete', 64, 0, 50); pop(s.t); s.base(ca, 'jiga', 'guitarra', 'bajo', 62, 80, paso=3); s.bat({**R, 'palma': '...x..'}, 8, 54); s.sigue(48)
    s.voz(mel('c5 1 e5 1 g5 1 c6 3 c5 3 r 3'), 'xilo', 80); s.base(['C', 'C'], 'jiga', 'pizz', 'bajo', 54, 72); s.sigue(12); return s


PIEZAS = {f.__name__: f for f in (primavera, martinillo, mambru, cucaracha, cancan, tell, turca, gruta, oda, serenata, ragtime, jarabe, tarantela, yankee, rema, comadreja)}

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('--salida', required=True); a.add_argument('--solo'); a.add_argument('--banco', default='/usr/share/sounds/sf2/FluidR3_GM.sf2'); x = a.parse_args()
    os.makedirs(x.salida, exist_ok=True)
    for id_ in (x.solo.split(',') if x.solo else PIEZAS):
        p = PIEZAS[id_](); p.armoniza(); r = f'{x.salida}/{id_}'; p.midi(r + '.mid')
        subprocess.run(['fluidsynth', '-ni', '-q', '-r', '48000', '-g', '0.55', '-R', '1', '-C', '0', '-o', 'synth.reverb.room-size=0.62', '-o', 'synth.reverb.level=0.55', '-F', r + '.wav', x.banco, r + '.mid'], check=True, stdout=subprocess.DEVNULL)
        filtro = 'silenceremove=start_periods=1:start_threshold=-55dB,highpass=f=45,equalizer=f=3200:t=q:w=1:g=-1.5,equalizer=f=9000:t=h:w=4000:g=1.5,acompressor=threshold=-20dB:ratio=2.2:attack=20:release=220,loudnorm=I=-18:TP=-2:LRA=9,areverse,silenceremove=start_periods=1:start_threshold=-52dB,afade=t=in:d=1.2,areverse,aresample=48000'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', r + '.wav', '-af', filtro, '-c:a', 'libopus', '-b:a', '56k', r + '.ogg'], check=True)
        d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration,size', '-of', 'csv=p=0', r + '.ogg'], capture_output=True, text=True).stdout.strip()
        print(id_, d, 'canales', len(p.canal), flush=True)
