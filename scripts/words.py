"""Word timings with local Whisper (faster-whisper small.en, MIT) -> data/words.json [{w, line, s, e}].

  scripts/py scripts/words.py <project>                       after voice.py (uses data/narration.wav + data/lines.json)
  scripts/py scripts/words.py <project> --audio my_vo.m4a      YOUR OWN recording: becomes data/narration.wav, and the
                                                               line times (data/lines.json) are rebuilt from what you said

The words keep the SCRIPT's spelling with the times Whisper heard. Words Whisper heard differently ("7" vs "seven")
or missed share the time between their matched neighbours, by length. Also writes data/words.txt to eyeball.

No Whisper (not installed, or its model can't download)? After voice.py the line times are exact anyway, so each
line's words are spread inside it by length, with pauses at commas and full stops (within ~0.1-0.2 s of the speech).
"""
import argparse, json, re, subprocess
from difflib import SequenceMatcher
from pathlib import Path

norm = lambda w: re.sub(r'[^\w\u0900-\u097F]+', '', w.lower())


def align(script_words, heard, t0, t1):
    """script_words: [str]; heard: [(word, s, e)] → [(s, e)] per script word, inside [t0, t1]"""
    a = [norm(w) for w in script_words]; b = [norm(h[0]) for h in heard]
    times = [None] * len(a)
    for blk in SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size): times[blk.a + k] = (heard[blk.b + k][1], heard[blk.b + k][2])
    # fill gaps between matched neighbours, split by word length
    i = 0
    while i < len(a):
        if times[i] is not None: i += 1; continue
        j = i
        while j < len(a) and times[j] is None: j += 1
        lo = times[i - 1][1] if i > 0 else t0; hi = times[j][0] if j < len(a) else t1
        if hi <= lo: hi = lo + 0.05 * (j - i)
        L = [max(1, len(a[k])) for k in range(i, j)]; tot = sum(L); c = lo
        for k, l in zip(range(i, j), L): d = (hi - lo) * l / tot; times[k] = (c, c + d * 0.9); c += d
        i = j
    return times


def inline_fallback(P, S):
    L = json.loads((P / 'data/lines.json').read_text())['lines']; words = []
    for i, ln in enumerate(S['lines']):
        toks = [w for w in ln['text'].split() if norm(w)]
        wts = [len(norm(w)) + 2.5 + (2.5 if w.endswith(',') else 4.5 if re.search(r'[.?!]$', w) and k < len(toks) - 1 else 0) for k, w in enumerate(toks)]
        lo, hi = L[i]['start'], L[i]['end']; c = lo; tot = sum(wts)
        for w, wt in zip(toks, wts):
            d = (hi - lo) * wt / tot; speak = d - (hi - lo) * (wt - len(norm(w)) - 2.5) / tot
            words.append({'w': w, 'line': i, 's': round(c, 3), 'e': round(c + speak * 0.92, 3)}); c += d
    (P / 'data/words.json').write_text(json.dumps(words, indent=1))
    (P / 'data/words.txt').write_text('\n'.join(f"{w['s']:7.2f} {w['e']:7.2f}  L{w['line']:<2d} {w['w']}" for w in words))
    print(f'data/words.json: {len(words)} words (spread inside the voice line times)')


def speech_recognition_fallback(P, S, audio_path, lang='hi-IN'):
    """Transcribe custom --audio via SpeechRecognition when faster-whisper is unavailable, and save env.json + lines.json + words.json."""
    import numpy as np, speech_recognition as sr
    from scipy.io import wavfile
    (P / 'data').mkdir(exist_ok=True)
    wav = P / 'data/narration.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', audio_path, '-ac', '1', '-ar', '24000', str(wav)], check=True)
    sr_hz, y = wavfile.read(wav)
    y_f = y.astype(np.float64) / 32768.0
    dur = len(y_f) / sr_hz
    hop = int(0.05 * sr_hz); n = len(y_f) // hop
    rms = np.sqrt(np.mean(y_f[:n * hop].reshape(n, hop) ** 2, axis=1))
    env = [round(float(v / (rms.max() + 1e-9)), 3) for v in rms]
    (P / 'data/env.json').write_text(json.dumps({'dur': round(dur, 3), 'dt': 0.05, 'env': env}))
    thr = max(0.015, rms.max() * 0.08); quiet = rms < thr
    segs, st = [], None
    for i, q in enumerate(quiet):
        if not q and st is None: st = i
        elif q and st is not None:
            if not segs or (i * 0.05 - segs[-1][1]) > 0.30: segs.append([round(st * 0.05, 2), round(i * 0.05, 2)])
            else: segs[-1][1] = round(i * 0.05, 2)
            st = None
    if st is not None: segs.append([round(st * 0.05, 2), round(dur, 2)])
    rec = sr.Recognizer(); lines = []
    for idx, (a, b) in enumerate(segs):
        if b - a < 0.3: continue
        seg_wav = P / f'data/_seg_{idx}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-ss', str(max(0, a - 0.05)), '-to', str(min(dur, b + 0.05)), '-ac', '1', '-ar', '16000', str(seg_wav)], check=True)
        with sr.AudioFile(str(seg_wav)) as src: aud = rec.record(src)
        try: txt = rec.recognize_google(aud, language=lang)
        except Exception: txt = ''
        seg_wav.unlink(missing_ok=True)
        if txt: lines.append({'i': len(lines), 'text': txt, 'start': a, 'end': b})
    (P / 'data/lines.json').write_text(json.dumps({'duration': round(dur, 3), 'lines': lines}, ensure_ascii=False, indent=1), encoding='utf-8')
    if not S.get('lines'):
        S['lines'] = [{'text': ln['text']} for ln in lines]
        (P / 'script.json').write_text(json.dumps(S, ensure_ascii=False, indent=2), encoding='utf-8')
    return inline_fallback(P, S)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--audio'); ap.add_argument('--lang', default='hi-IN'); a = ap.parse_args()
    P = Path(a.project); S = json.loads((P / 'script.json').read_text(encoding='utf-8'))
    try:
        from faster_whisper import WhisperModel
        model = WhisperModel('small.en', device='cpu', compute_type='int8')
    except Exception as e:
        if a.audio:
            print(f'Whisper unavailable ({type(e).__name__}); using SpeechRecognition ({a.lang}) on {a.audio}')
            return speech_recognition_fallback(P, S, a.audio, a.lang)
        if not (P / 'data/lines.json').exists():
            raise SystemExit(f'Whisper is needed for your own recording and could not load: {e}')
        print(f'Whisper unavailable ({type(e).__name__}); spreading words inside the exact line times instead')
        return inline_fallback(P, S)
    if a.audio:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.audio, '-ac', '1', '-ar', '24000', str(P / 'data/narration.wav')], check=True)
    try:   # decode with ffmpeg ourselves (avoids PyAV version problems), 16 kHz mono float32
        import numpy as np
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(P / 'data/narration.wav'), '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        segs, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), word_timestamps=True, vad_filter=False)
        heard = [(w.word.strip(), w.start + 0.04, w.end) for s in segs for w in s.words]   # Whisper starts run a little early
    except Exception as e:
        if a.audio or not (P / 'data/lines.json').exists():
            raise SystemExit(f'Whisper could not transcribe the recording: {e}')
        print(f'Whisper failed ({type(e).__name__}: {e}); spreading words inside the exact line times instead')
        return inline_fallback(P, S)
    toks = [(w, i) for i, ln in enumerate(S['lines']) for w in ln['text'].split() if norm(w)]
    dur_audio = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(P / 'data/narration.wav')], capture_output=True, text=True).stdout)
    times = align([w for w, _ in toks], heard, 0.0, dur_audio)
    words = [{'w': w, 'line': i, 's': round(s, 3), 'e': round(e, 3)} for (w, i), (s, e) in zip(toks, times)]
    if a.audio or not (P / 'data/lines.json').exists():
        lines = []
        for i, ln in enumerate(S['lines']):
            ws = [w for w in words if w['line'] == i]; lines.append({'i': i, 'text': ln['text'], 'start': ws[0]['s'], 'end': ws[-1]['e']})
        (P / 'data/lines.json').write_text(json.dumps({'duration': round(dur_audio, 3), 'lines': lines}, indent=1))
    else:   # keep every word inside its line's exact TTS window
        L = json.loads((P / 'data/lines.json').read_text())['lines']
        for w in words: lo, hi = L[w['line']]['start'], L[w['line']]['end']; w['s'] = round(min(max(w['s'], lo), hi), 3); w['e'] = round(min(max(w['e'], w['s']), hi), 3)
    (P / 'data/words.json').write_text(json.dumps(words, indent=1))
    (P / 'data/words.txt').write_text('\n'.join(f"{w['s']:7.2f} {w['e']:7.2f}  L{w['line']:<2d} {w['w']}" for w in words))
    print(f'data/words.json: {len(words)} words (Whisper heard {len(heard)})')


if __name__ == '__main__':
    main()
