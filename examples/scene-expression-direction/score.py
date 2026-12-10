"""Original cue-led instrumental for the 50-second Paper Star edit."""

import argparse
import math
import wave
from pathlib import Path

import numpy as np


RATE = 48000
BEAT = .50
SECONDS = 50
ROOTS = [45, 41, 48, 43, 45, 41, 48, 43, 41, 48, 43, 45, 41,
         43, 45, 45, 41, 48, 43, 45, 41, 48, 43, 41, 48]
VOICES = {
    45: (57, 60, 64, 71),
    41: (57, 60, 64, 67),
    48: (55, 59, 62, 64),
    43: (55, 59, 62, 69),
}
MELODY = (
    (0, 72, .75), (1, 76, .48), (1.75, 79, .77), (3, 76, .60),
    (4, 74, .87), (5.5, 72, .68), (6.5, 69, .82), (7.5, 71, .38),
    (8, 72, .70), (9, 76, .48), (9.75, 81, .72), (11, 79, .61),
    (12, 76, .68), (13.5, 74, .44), (14.3, 72, 1.10),
)


def make_score():
    mix = np.zeros((SECONDS * RATE, 2), dtype=np.float32)
    random = np.random.default_rng(8291)

    def place(sound, beat, level, pan=0):
        begin = round(beat * BEAT * RATE)
        end = min(len(mix), begin + len(sound))
        if end <= begin:
            return
        left, right = math.cos((pan + 1) * math.pi / 4), math.sin((pan + 1) * math.pi / 4)
        mix[begin:end] += sound[:end-begin, None] * np.array([left, right]) * level

    def time(seconds):
        return np.arange(round(seconds * RATE)) / RATE

    def note(midi, length, voice):
        f = 440 * 2 ** ((midi - 69) / 12)
        t = time(length)
        a = t * f * 2 * math.pi
        release = np.minimum(1, np.maximum(0, (length - t) / min(.16, length / 3)))
        if voice == 'pad':
            env = np.minimum(1, t / .38) * release ** .9
            return env * (.52 * np.sin(a + .18 * np.sin(t * 9)) + .19 * np.sin(a * 2.002) +
                          .11 * np.sin(a * 1.005 + 1.7) + .06 * np.sin(a * 3.002))
        if voice == 'bass':
            return np.minimum(1, t / .021) * np.exp(-2.4*t) * release * (.74*np.sin(a) + .25*np.sin(a*2))
        if voice == 'bell':
            return np.minimum(1, t / .006) * release * (
                .62*np.sin(a)*np.exp(-3.4*t) + .16*np.sin(a*2)*np.exp(-6*t) +
                .11*np.sin(a*3.01)*np.exp(-15*t) + .05*np.sin(a*6.98)*np.exp(-45*t))
        return np.minimum(1, t / .011) * release * (
            .73*np.sin(a + (.8*np.exp(-7*t))*np.sin(2*a)) * np.exp(-2.3*t) + .15*np.sin(2*a)*np.exp(-6*t))

    t = time(.33)
    kick = np.sin(2*np.pi*(48*t + 1.14*(1-np.exp(-34*t))))*np.exp(-13*t)
    t = time(.18)
    noise = random.uniform(-1,1,len(t))
    snare = (.65*np.diff(noise,prepend=0) + .19*np.sin(t*2*np.pi*185)*np.exp(-14*t))*np.exp(-30*t)
    t = time(.083)
    noise = random.uniform(-1,1,len(t))
    hat = np.diff(noise,prepend=0)*np.exp(-64*t)

    for i, root in enumerate(ROOTS):
        beat = i*4
        chord = VOICES[root]
        lift = 13 <= i <= 21
        hush = 11 <= i <= 12 or i >= 22
        for j, pitch in enumerate(chord):
            place(note(pitch,2.20 if i<24 else 2.02,'pad'),beat,.071 if lift else .053,(j-1.5)*.47)
        steps = (0,.75,1.5,2.5,3.25) if lift else (0,1.5,3.0)
        for j, slot in enumerate(steps):
            if i==24 and j>1:
                break
            place(note(chord[(j+2)%4]+(12 if j%3==1 else 0),.91,'keys'),
                  beat+slot,.15 if j==0 else .105, -.27 if j%2==0 else .24)
        if not hush:
            for slot in ((0,1.5,2.5) if lift else (0,2.5)):
                place(note(root+(-12 if root>=45 else 0),.53,'bass'),beat+slot,.224 if lift else .155)
        if 3 <= i <= 21 and not hush:
            kicks = (0,1.5,2.5) if lift else (0,2.5)
            for slot in kicks:
                place(kick,beat+slot,.30 if lift else .22)
            for slot in (1,3):
                place(snare,beat+slot,.114 if lift else .067,.04)
            for slot in (.5,1.5,2.5,3.5):
                place(hat,beat+slot,.052 if lift else .028,.32 if slot%2 else -.20)

    for start,level,shift in [(0,.14,0),(16,.145,-5),(32,.16,0),(52,.245,0),(68,.22,0),(84,.12,-5)]:
        for offset,pitch,length in MELODY:
            beat = start+offset
            if beat>=98 or 44<=beat<52:
                continue
            signal = note(pitch+shift,length*BEAT+.38,'bell')
            place(signal,beat,level,-.13)
            place(signal,beat+.75,level*.24,.53)
            if start in (52,68) and offset in (0,4,8,12):
                place(note(pitch-12,.78,'keys'),beat,level*.48,-.45)

    for beat,pitch in [(16,76),(32,81),(44,72),(52,84),(68,88),(88,84),(96,79)]:
        place(note(pitch,1.3,'bell'),beat,.112,.52)
    mix += .052*np.pad(mix[:-2779,::-1],((2779,0),(0,0)))
    mix[-RATE:] *= np.linspace(1,0,RATE)[:,None]**1.45
    mix *= .84/np.max(np.abs(mix))
    return np.round(32767*np.tanh(mix)).astype('<i2')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('output',type=Path)
    with wave.open(str(parser.parse_args().output),'wb') as out:
        out.setnchannels(2)
        out.setsampwidth(2)
        out.setframerate(RATE)
        out.writeframes(make_score().tobytes())
