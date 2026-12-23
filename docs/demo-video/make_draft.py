"""영상 이어 붙이기: 장면별로 자르고(marks 의 cut 구간 제외) 나레이션을 얹어 한 편으로 만든다.

나레이션은 SCENARIO.md 표의 나레이션 칸. `[이름]` 뒤 문장은 live.mjs 가 남긴 beat(그 동작이 화면에 나온 시각)에 놓는다.
음성은 macOS `say -v Yuna` 로 만든 임시 음성이다 (clips/voice/). 최종 음성은 편집에서 바꾼다.
장면 영상이 나레이션보다 짧으면 마지막 화면을 멈춰 늘린다.

  python3 make_draft.py                 # clips/ 의 영상과 marks.json → clips/draft.mp4
  DIR=final OUT=final.mp4 python3 make_draft.py
환경 변수
  DIR    영상과 marks 가 있는 clips/ 아래 폴더 (기본: clips 바로 아래)
  MARKS  marks 파일 이름 (기본 marks.json)
  START  장면 앞부분을 건너뛸 곳. 예: '{"login": 12.3}' (로그인 화면이 늦게 뜬 녹화)
  CUTS   더 자를 구간. 예: '{"home": [[9.2, 10.4]]}' (쿠폰 화면에 머무는 시간)
  END    장면을 여기서 끊는다. 예: '{"login": 14.3}' (로그인 뒤 화면은 빼기)
  ONLY   이 장면만 다시 만들고 나머지는 clips/draft/ 의 것을 그대로 쓴다. 예: home,pay
  CLIP   장면이 쓸 영상 파일을 바꾼다. 예: '{"ai": "ai-retake.webm"}'
  PAYEND 결제 완료 장면을 다른 녹화에서 가져온다. 예: '{"clip": "ai.webm", "marks": "marks.json"}'
         (pay 장면을 [paid] beat 에서 끊고, 그 녹화의 [paid] 부터 끝까지를 잇는다)
"""
import json
import os
import re
import subprocess

ORDER = ['login', 'home', 'shop', 'ai', 'tour', 'allergy', 'options', 'diet', 'ready', 'chat', 'pay', 'wallet', 'checkout', 'mypage', 'closing']
W, H, FPS = 780, 1688, 30
LEAD, GAP, TAIL = 0.3, 0.25, 0.8  # 장면 시작 뒤 첫 말까지, 문장 사이, 마지막 말 뒤 최소 여유

here = os.path.dirname(os.path.abspath(__file__))
clips = os.path.join(here, 'clips')
src_dir = os.path.join(clips, os.environ.get('DIR', ''))
marks = json.load(open(os.path.join(src_dir, os.environ.get('MARKS', 'marks.json')), encoding='utf-8'))
START = json.loads(os.environ.get('START', '{}'))
END = json.loads(os.environ.get('END', '{}'))
CUTS = json.loads(os.environ.get('CUTS', '{}'))
ONLY = [x for x in os.environ.get('ONLY', '').split(',') if x]
CLIP = json.loads(os.environ.get('CLIP', '{}'))
PAYEND = json.loads(os.environ.get('PAYEND', 'null'))
OUT = os.path.join(clips, os.environ.get('OUT', 'draft.mp4'))
os.chdir(clips)


def dur(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout
    return float(out.strip())


def narration():
    """{장면: [(beat 이름 또는 None, 문장)]}"""
    out = {}
    for line in open(os.path.join(here, 'SCENARIO.md'), encoding='utf-8'):
        if not re.match(r'\| \d+ \|', line):
            continue
        c = [x.strip() for x in line.strip().strip('|').split('|')]
        name = 'closing' if c[1] == '(편집)' else c[1].strip('`')
        parts = re.split(r'\[([^\]]+)\]', c[4].strip('"'))
        segs = [(None, parts[0].strip())] + [(parts[i], parts[i + 1].strip()) for i in range(1, len(parts), 2)]
        out[name] = [(b, t) for b, t in segs if t]
    return out


def pieces(name):
    """장면의 조각 [(영상 경로, 시작, 끝)] 과 beat 이름 → 장면 안 시각"""
    m = marks[name]
    clip = m[0]['clip']
    path = os.path.join(src_dir, CLIP.get(clip, f'{clip}.webm'))
    start = START.get(name, m[0]['start'])
    later = [marks[n][0]['start'] for n in ORDER if marks.get(n) and marks[n][0].get('clip') == clip and marks[n][0]['start'] > start]
    end = END.get(name, min(later) if later else dur(path))
    beats = {b['beat']: b['t'] for b in m if 'beat' in b}
    extra = None
    if name == 'pay' and PAYEND and 'paid' in beats:
        end = beats['paid']
        other = json.load(open(os.path.join(src_dir, PAYEND['marks']), encoding='utf-8'))
        p = os.path.join(src_dir, PAYEND['clip'])
        t = next(b['t'] for b in other['pay'] if b.get('beat') == 'paid')
        extra = (p, t, dur(p))
    cuts = sorted([c['cut'] for c in m if 'cut' in c] + CUTS.get(name, []))
    segs, t = [], start
    for a, b in cuts:
        if a >= end: break
        if a > t: segs.append((path, t, a))
        t = max(t, b)
    if end > t: segs.append((path, t, end))
    segs = [s for s in segs if s[2] - s[1] > 0.05]

    def local(x):
        acc = 0.0
        for _, a, b in segs:
            if x <= a: return acc
            if x <= b: return acc + x - a
            acc += b - a
        return acc
    at = {k: local(v) for k, v in beats.items()}
    if extra:
        at['paid'] = sum(b - a for _, a, b in segs)
        segs.append(extra)
    return segs, at


os.makedirs('draft', exist_ok=True)
os.makedirs('voice', exist_ok=True)
lines = narration()
parts = []
for name in ORDER:
    if ONLY and name not in ONLY and os.path.exists(f'draft/{name}.mp4'):
        parts.append(f'draft/{name}.mp4')
        continue
    if name == 'closing':
        segs, at, length = [], {}, 0.0
    else:
        segs, at = pieces(name)
        length = sum(b - a for _, a, b in segs)
    placed, t_end = [], 0.0
    for i, (beat, text) in enumerate(lines.get(name, [])):
        wav = f'voice/{name}-{i}.aiff'
        subprocess.run(['say', '-v', 'Yuna', '-r', '190', '-o', wav, text], check=True)
        if beat and beat not in at: print(f'  {name}: beat "{beat}" 없음 → 앞 문장 뒤에 붙임')
        t = LEAD if beat is None else at.get(beat, 0) + 0.2
        if placed: t = max(t, t_end + GAP)
        placed.append((wav, t)); t_end = t + dur(wav)
    need = max(length, t_end + TAIL)
    print(f'{name:9s} 영상 {length:5.1f}s  말 끝 {t_end:5.1f}s  → {need:5.1f}s')

    fit = f'scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2:color=white,fps={FPS},setsar=1'
    args, fc = [], ''
    if name == 'closing':
        args = ['-i', 'closing.mp4']
        fc = f'[0:v]{fit},tpad=stop_mode=clone:stop_duration={need}[v]'
        n_in = 1
    else:
        files = list(dict.fromkeys(p for p, _, _ in segs))
        for p in files: args += ['-i', p]
        fc = ''.join(f'[{files.index(p)}:v]trim={a}:{b},setpts=PTS-STARTPTS,{fit}[s{i}];' for i, (p, a, b) in enumerate(segs))
        fc += ''.join(f'[s{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=1:a=0[c];'
        fc += f'[c]tpad=stop_mode=clone:stop_duration={max(0, need - length) + 0.1}[v]'
        n_in = len(files)
    for wav, _ in placed: args += ['-i', wav]
    if placed:
        fc += ';' + ''.join(f'[{n_in + k}:a]adelay={int(t * 1000)}:all=1[a{k}];' for k, (_, t) in enumerate(placed))
        fc += ''.join(f'[a{k}]' for k in range(len(placed))) + f'amix=inputs={len(placed)}:normalize=0,apad[a]'
    else:
        args += ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono']
        fc += f';[{n_in}:a]anull[a]'
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *args, '-filter_complex', fc, '-map', '[v]', '-map', '[a]', '-t', f'{need}',
                    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '23', '-c:a', 'aac', '-ar', '44100', '-ac', '1', f'draft/{name}.mp4'], check=True)
    parts.append(f'draft/{name}.mp4')

with open('draft/list.txt', 'w') as f:
    f.writelines(f"file '{os.path.basename(p)}'\n" for p in parts)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', 'draft/list.txt', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'veryfast', '-crf', '20', '-r', str(FPS), '-c:a', 'aac', '-ar', '44100', '-movflags', '+faststart', OUT], check=True)
print(os.path.relpath(OUT, here), round(dur(OUT), 1), 's')
