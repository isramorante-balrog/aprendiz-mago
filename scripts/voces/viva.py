"""Voz expresiva de la app: Qwen3-TTS (Apache 2.0) a partir de una voz diseñada con disenar.py.

Toma de las variables de entorno el modelo (VOZ_BASE), la grabación de referencia (VOZ_REF) y lo que dice (VOZ_DICE).
"""
import os, re
import numpy as np, torch
from qwen_tts import Qwen3TTSModel

torch.set_num_threads(int(os.environ.get('VOZ_HILOS', os.cpu_count())))
modelo = Qwen3TTSModel.from_pretrained(os.environ['VOZ_BASE'], device_map='cpu', dtype=torch.bfloat16)
molde = modelo.create_voice_clone_prompt(ref_audio=os.environ['VOZ_REF'], ref_text=os.environ['VOZ_DICE'])


def seseo(t):
    """En México «ce, ci, z» suenan como «s»; escribirlo así evita que se cuele el acento de España."""
    for x, z in [(r's?c(?=[eiéí])', 's'), (r'S?C(?=[eiéí])', 'S'), (r'(?<!z)z(?!z)', 's'), ('Z', 'S')]: t = re.sub(x, z, t)
    return t


def lote(ts, tope):
    ws, sr = modelo.generate_voice_clone(text=[seseo(t) for t in ts], language=['Spanish'] * len(ts), voice_clone_prompt=molde * len(ts), max_new_tokens=tope)
    return [np.asarray(w, 'f4') for w in ws], sr
