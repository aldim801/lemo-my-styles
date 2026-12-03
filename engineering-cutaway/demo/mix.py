# Sound for the demo: an outdoor bed, tag pops, the well rising, the pump hum, water in the pipes, the tank filling.
# usage: python mix.py <LIB> <events.json> <out.wav>
import sys, json
import numpy as np
LIB, EVF, OUT = sys.argv[1:4]
sys.path.insert(0, LIB + '/core/audio')
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, pop, thump, rumble, compress, limit, add
from scipy.io import wavfile

ev = json.load(open(EVF)); DUR = ev['dur']; EV = ev['ev']
buf = np.zeros((int(DUR * SR) + SR, 2))

# bed: soft air + a few birds (downward FM chirps)
add(buf, lp(brown(DUR), 900) * .05, 0, pan=0)
rng = np.random.default_rng(3)
def chirp(f0=3200, d=.12):
    tt = t_(d); f = f0 * (1 - .35 * tt / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.sin(np.pi * tt / d) ** 2
for k in range(14):
    at = rng.uniform(.3, DUR - 1); n = rng.integers(2, 4)
    for j in range(n): add(buf, chirp(rng.uniform(2600, 3800)) * .05, at + j * .16, pan=rng.uniform(-.7, .7))

def hum(d, f=96):
    tt = t_(d); x = sum(a * np.sin(2 * np.pi * f * h * tt) for h, a in [(1, 1), (2, .5), (3, .25), (5, .12)])
    x += bp(noise(d), 300, 2400) * .08
    fade = np.minimum(1, tt / .35) * np.minimum(1, (d - tt) / .3)
    return x * fade
def gurgle(d):
    x = bp(noise(d), 250, 1400, 3) * (.6 + .4 * np.sin(2 * np.pi * 5.5 * t_(d) + 3 * np.sin(2 * np.pi * .7 * t_(d))))
    tt = t_(d); return norm(x) * np.minimum(1, tt / .2) * np.minimum(1, (d - tt) / .4)
def pour(d):
    tt = t_(d); x = bp(noise(d), 500, 4000, 2) * (1 - .5 * tt / d)
    return norm(x) * np.minimum(1, tt / .3) * np.minimum(1, (d - tt) / .6)

for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'pop': add(buf, pop(.9), t, .45)
    elif ty == 'rise': add(buf, rumble(1.1, .8), t, .35); add(buf, thump(.9, 60), t + 1.05, .5)
    elif ty == 'pump_on': add(buf, thump(.7, 90), t, .35)
    elif ty == 'flow': add(buf, gurgle(e['d'] + .6), t, .22, pan=.1)
    elif ty == 'fill': add(buf, pour(e['d'] + .8), t, .2, pan=.3)
on = next(e['t'] for e in EV if e['type'] == 'flow') - .3
add(buf, hum(DUR - on - .2) * .12, on, pan=.15)

buf = buf[:int(DUR * SR)]
for c in range(2): buf[:, c] = compress(buf[:, c])
buf = norm(buf, .8)
for c in range(2): buf[:, c] = limit(buf[:, c])
wavfile.write(OUT, SR, buf.astype(np.float32))
print('wrote', OUT)
