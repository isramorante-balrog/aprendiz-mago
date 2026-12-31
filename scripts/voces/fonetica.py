"""Oído fonético: qué tan claro se oye una sílaba suelta, sonido por sonido.

Usa facebook/wav2vec2-lv-60-espeak-cv-ft (Apache 2.0), que reconoce sonidos y no palabras; por eso acierta donde un reconocedor normal duda.
La carpeta del modelo va en la variable de entorno VOZ_FONOS.
"""
import itertools, json, os, re
import librosa, numpy as np, torch
from transformers import Wav2Vec2Config, Wav2Vec2ForCTC

D = os.environ['VOZ_FONOS']; modelo = Wav2Vec2ForCTC(Wav2Vec2Config.from_json_file(f'{D}/config.json')).eval()
modelo.load_state_dict(torch.load(f'{D}/pytorch_model.bin', weights_only=True, map_location='cpu'), strict=False)
V = json.load(open(f'{D}/vocab.json', encoding='utf8'))
REGLAS = [('ch', 'C'), ('ll', 'Y'), ('qu', 'k'), (r'gu(?=[eiéí])', 'G'), ('gü', 'Gw'), (r'g(?=[eiéí])', 'j'), (r's?c(?=[eiéí])', 's'), ('c', 'k'), ('z', 's'), ('v', 'b'), ('h', ''), ('^r|rr', 'R'), ('x', 'ks'), ('w', 'gw'), ('á', 'a'), ('é', 'e'), ('í', 'i'), ('ó', 'o'), ('ú', 'u'), (r'y$', 'i'), (r'i(?=[aeou])', 'I'), (r'u(?=[aeio])', 'U')]
SUENA = {'C': ['tʃ'], 'Y': ['ʝ', 'j', 'dʒ'], 'y': ['ʝ', 'j', 'dʒ'], 'G': ['ɡ', 'ɣ'], 'g': ['ɡ', 'ɣ'], 'j': ['x', 'h'], 'R': ['r', 'r r'], 'r': ['ɾ', 'r'], 'b': ['b', 'β'], 'd': ['d', 'ð'], 'ñ': ['ɲ', 'n j'], 'I': ['j', 'i'], 'U': ['w', 'u'], 'w': ['w'], 'a': ['a', 'aː', 'ɑː'], 'e': ['e', 'eː', 'eɪ'], 'i': ['i', 'iː'], 'o': ['o', 'oː', 'oʊ'], 'u': ['u', 'uː'], 'n': ['n', 'ŋ']}


def sonidos(s):
    s = s.lower().strip('¡!¿?. ')
    for x, z in REGLAS: s = re.sub(x, z, s)
    ops = [[f.split() for f in SUENA.get(c, [c]) if all(q in V for q in f.split())] or [[c]] for c in s]
    return [sum(o, []) for o in itertools.islice(itertools.product(*ops), 400)]


@torch.no_grad()
def lee(y, sr):
    """Probabilidad de cada sonido en cada instante."""
    x = librosa.resample(y, orig_sr=sr, target_sr=16000); x = np.concatenate([np.zeros(3200, 'f4'), x, np.zeros(3200, 'f4')]); x = (x - x.mean()) / (x.std() + 1e-7)
    return torch.log_softmax(modelo(torch.tensor(x)[None]).logits[0], -1)


def nota(p, silaba):
    ops = sonidos(silaba); n = torch.tensor([len(o) for o in ops]); mejor = p.max(-1).values.sum()
    v = -torch.nn.functional.ctc_loss(p[:, None].expand(-1, len(ops), -1), torch.tensor(sum(([V[q] for q in o] for o in ops), [])), torch.full((len(ops),), len(p)), n, reduction='none') - mejor
    return min(1.0, float(torch.exp((v / n).max())))


def rivales(p, silaba):
    """La vocal que más compite con la escrita y su ventaja: menor a 1 quiere decir que se oye la otra."""
    s = silaba.lower().strip('¡!').translate(str.maketrans('áéíóú', 'aeiou')); v = [m.start() for m in re.finditer(r'[aeo]|(?<![gq])[iu](?![aeo])|(?<=[gq]u)[ei]', s)]
    if len(s) < 2 or not v or re.search('[aeiou]{2}', re.sub('(?<=[gq])u(?=[ei])', '', s)): return None
    i = v[-1]; fuerte = {'c': 'k', 'qu': 'k', 'g': 'gu'}; ini = s[:i]
    def con(c):
        if c == s[i]: return s
        b = re.sub('^gu$', 'g', ini); b = re.sub('^qu$', 'k', b)
        if ini == 'c' and s[i] in 'ei': b = 's'
        elif ini in ('c', 'g') and s[i] not in 'ei': b = fuerte[ini] if ini == 'c' or c in 'ei' else ini
        elif ini == 'g': b = 'j'
        return b + c + s[i + 1:]
    propia = nota(p, s); q, c = max((nota(p, con(c)), c) for c in 'aeiou' if c != s[i]); return c, propia / max(q, 1e-6)


def claridad(y, sr, silaba):
    """0 a 1: probabilidad de los sonidos esperados frente a la mejor lectura posible. También devuelve lo que se oyó."""
    p = lee(y, sr); k = p.argmax(-1).tolist(); inv = {i: q for q, i in V.items()}
    return nota(p, silaba), ' '.join(inv[q] for i, q in enumerate(k) if q and (i == 0 or k[i - 1] != q) and inv[q][0] != '<')


def vocal(p):
    """Reparto entre las cinco vocales a lo largo de un sonido sostenido; aquí no sirve contar sonidos, porque es uno solo."""
    G = {'a': 'a aː ɑ ɑː ɐ ʌ', 'e': 'e eː ɛ ɛː', 'i': 'i iː ɪ', 'o': 'o oː ɔ ɔː', 'u': 'u uː ʊ'}
    m = {c: sum(p[25:-25, V[q]].exp() for q in g.split() if q in V) for c, g in G.items()}; t = sum(m.values()) + 1e-9; w = t / t.sum()
    return {c: float((x / t * w).sum()) for c, x in m.items()}
