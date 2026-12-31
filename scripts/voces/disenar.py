#!/usr/bin/env python3
"""Diseña una voz nueva a partir de una descripción escrita. No copia a ninguna persona.

Uso: python disenar.py --modelo Qwen3-TTS-12Hz-1.7B-VoiceDesign --salida carpeta --voz "Cheerful young woman…" [--tomas 4]

Escucha las tomas, recorta la mejor después de «muy bien» y úsala como --ref en grabar_viva.py.
"""
import argparse, os
import soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

DICE = '¡Órale, chamacos, qué padre! ¿Con qué letra empiesa? ¡Ándale, eso es, muy bien! Ahorita vamos a haser magia: ¡uno, dos, tres!'
ACENTO = ' Native Mexican Spanish speaker from Mexico City, unmistakable Latin American accent like a Mexican cartoon dubbing actor (doblaje latino mexicano): seseo, soft clear s, soft j, sing-song Mexican intonation. Never a Spain or Castilian accent. Very expressive, natural emphasis, crystal clear diction, relaxed pace.'
a = argparse.ArgumentParser(description=__doc__)
for x in ('modelo', 'salida', 'voz'): a.add_argument('--' + x, required=True)
a.add_argument('--tomas', type=int, default=4)
A = a.parse_args(); os.makedirs(A.salida, exist_ok=True)
m = Qwen3TTSModel.from_pretrained(A.modelo, device_map='cpu', dtype=torch.bfloat16)
for i in range(A.tomas):
    w, sr = m.generate_voice_design(text=DICE, instruct=A.voz + ACENTO, language='Spanish', max_new_tokens=150); sf.write(f'{A.salida}/toma{i}.wav', w[0], sr); print(f'toma{i}.wav {len(w[0]) / sr:.1f} s', flush=True)
