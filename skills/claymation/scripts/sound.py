"""Synthesised clay noises: squish (kneading), pop (squashed away), thud (lands), roll."""
import numpy as np, wave
from scipy.signal import butter, sosfilt
SR = 44100
def _b(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def noise(type, g, f=1.):
    if type == 'thud':
        t = np.arange(int(.32 * SR)) / SR; fr = 58 + 90 * np.exp(-t * 32); y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 17) + .3 * _b(g.standard_normal(len(t)), 200, 1500) * np.exp(-t * 45)
    elif type == 'pop':
        t = np.arange(int(.12 * SR)) / SR; fr = 260 + 420 * (t / .12); y = .6 * np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 38) * np.minimum(1, t * 600)
    elif type == 'roll':
        t = np.arange(int(.8 * SR)) / SR; y = 1.6 * _b(g.standard_normal(len(t)), 60, 320) * np.sin(np.pi * t / .8) ** 1.5 * (1 + .4 * np.sin(t * 60))
    else:   # squish: low wet bubbles
        d = g.uniform(.14, .22); t = np.arange(int(d * SR)) / SR; y = .35 * _b(g.standard_normal(len(t)), 300, 1700) * np.sin(np.pi * t / d) ** 2
        for _ in range(4):
            i = int(g.uniform(0, .6) * len(t)); q = t[:len(t) - i]; a = g.uniform(170, 420); y[i:] += .3 * np.sin(2 * np.pi * (a * q + a * 2.5 * q * q)) * np.exp(-q * 45) * np.minimum(1, q * 500)
    return y * f
def mix(ev, dur, out, volume=.42):
    g = np.random.default_rng(3); y = np.zeros(int(dur * SR) + SR)
    for e in ev:
        if e.get('kind') != 'clay': continue
        s = noise(e['type'], g, e.get('gain', 1)); i = int(e['t'] * SR); s = s[:max(0, len(y) - i)]; y[i:i + len(s)] += s
    y = y[:int(dur * SR)]; y = y / max(1e-6, abs(y).max()) * volume
    with wave.open(out, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype('<i2').tobytes())
