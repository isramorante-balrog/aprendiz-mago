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
def claridad(y, sr, silaba):
    """0 a 1: probabilidad de los sonidos esperados frente a la mejor lectura posible. También devuelve lo que se oyó."""
    x = librosa.resample(y, orig_sr=sr, target_sr=16000); x = np.concatenate([np.zeros(3200, 'f4'), x, np.zeros(3200, 'f4')]); x = (x - x.mean()) / (x.std() + 1e-7)
    p = torch.log_softmax(modelo(torch.tensor(x)[None]).logits[0], -1); mejor = p.max(-1).values.sum()
    v = max((-torch.nn.functional.ctc_loss(p[:, None], torch.tensor([[V[q] for q in o]]), torch.tensor([len(p)]), torch.tensor([len(o)]), reduction='sum') - mejor).item() / len(o) for o in sonidos(silaba))
    k = p.argmax(-1).tolist(); inv = {i: q for q, i in V.items()}
    return min(1.0, float(np.exp(v))), ' '.join(inv[q] for i, q in enumerate(k) if q and (i == 0 or k[i - 1] != q) and inv[q][0] != '<')
