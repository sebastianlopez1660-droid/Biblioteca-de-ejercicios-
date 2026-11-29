# Uso: python3 fixpub.py SPRITE_PRIMERO:COD1,COD2,...  CODIGO...
# Vuelve a publicar videos ya publicados (re-render corregido): sube los mp4, cambia la URL (sha) en el mapa
# de la biblioteca y en las fichas cifradas del visor, y rehace las hojas de miniaturas afectadas.
# Los argumentos con ':' describen una hoja de miniaturas completa (en orden); el resto son los códigos corregidos.
import json, subprocess, sys, shutil, os, re, hashlib, base64, glob
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
REPO = '/home/claude/biblioteca-de-ejercicios-'
W = '/home/claude/work'
S = '/home/claude/share'
run = lambda *a, **k: subprocess.run(list(a), check=True, capture_output=True, text=True, **k).stdout.strip()
sheets = [a for a in sys.argv[1:] if ':' in a]
codes = [a for a in sys.argv[1:] if ':' not in a]
for c in codes:
    shutil.copy(f'/home/claude/engine/out/{c}.mp4', f'{REPO}/videos-3d/{c}.mp4')
run('git', '-C', REPO, 'add', 'videos-3d')
msg = f'Corrige accesorios en videos 3D: {", ".join(codes)}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01WQrQBCLKBTDuaeJ8sNsdzG'
run('git', '-C', REPO, '-c', 'user.name=Claude', '-c', 'user.email=noreply@anthropic.com', 'commit', '-q', '-m', msg)
p = subprocess.run(['git', '-C', REPO, '-c', 'push.negotiate=true', 'push', 'origin', 'videos-3d'], capture_output=True, text=True)
print(p.stderr[-200:])
sha = run('git', '-C', REPO, 'rev-parse', 'HEAD')
# visor
recs = json.load(open(f'{S}/recs_all.json'))
for f in glob.glob(f'{S}/b/*.json'): recs.update(json.load(open(f)))
ll = json.load(open(f'{S}/llaves.json'))
old = {}
touched = set()
for c in codes:
    k = ll[c]
    i = hashlib.sha256(('id:' + k).encode()).hexdigest()[:20]
    key = hashlib.sha256(('key:' + k).encode()).digest()[:16]
    raw = base64.b64decode(recs[i])
    d = json.loads(AESGCM(key).decrypt(raw[:12], raw[12:], None))
    v = d['video']
    old[c] = re.search(r'@([0-9a-f]{40})/', v['ext']).group(1)
    v['ext'] = v['ext'].replace(old[c], sha)
    iv = os.urandom(12)
    recs[i] = base64.b64encode(iv + AESGCM(key).encrypt(iv, json.dumps(d, ensure_ascii=False, separators=(',', ':')).encode(), None)).decode()
    touched.add(int(i[:2], 16) % 64)
vfiles = []
for b in sorted(touched):
    json.dump({i: v for i, v in recs.items() if int(i[:2], 16) % 64 == b}, open(f'{S}/b/{b}.json', 'w'), separators=(',', ':'))
    vfiles.append({'as': f'b/{b}.json', 'path': f'{S}/b/{b}.json'})
json.dump(recs, open(f'{S}/recs_all.json', 'w'), separators=(',', ':'))
# mapa
U = 'https://cdn.jsdelivr.net/gh/sebastianlopez1660-droid/biblioteca-de-ejercicios-@{}/videos-3d/{}.mp4'
edits = [{'old_text': f'"{c}":{{"ext":"{U.format(old[c], c)}"', 'new_text': f'"{c}":{{"ext":"{U.format(sha, c)}"'} for c in codes]
# miniaturas
sfiles = []
for c in codes:
    src = f'/home/claude/engine/out/{c}.mp4'
    d = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src))
    run('ffmpeg', '-loglevel', 'error', '-y', '-ss', str(min(9, d / 3)), '-i', src, '-frames:v', '1', '-vf', 'scale=640:-2', '-q:v', '4', f'{W}/thumbs/{c}.jpg')
for sh in sheets:
    first, lst = sh.split(':')
    cs = lst.split(',')
    ins = []
    for c in cs: ins += ['-i', f'{W}/thumbs/{c}.jpg']
    n = len(cs)
    fc = ''.join(f'[{i}]scale=480:270[v{i}];' for i in range(n)) + ''.join(f'[v{i}]' for i in range(n)) + f'hstack=inputs={n}'
    run('ffmpeg', '-loglevel', 'error', '-y', *ins, '-filter_complex', fc, '-q:v', '5', f'{W}/sprites/{first}.jpg')
    sfiles.append({'as': f'videos/sprites/{first}.jpg', 'path': f'{W}/sprites/{first}.jpg'})
json.dump({'sha': sha, 'old': old, 'edits': edits, 'sprites': sfiles, 'viewer': vfiles}, open(f'{W}/fix_out.json', 'w'), ensure_ascii=False)
print(json.dumps({'sha': sha, 'old': old, 'sprites': sfiles, 'viewer': vfiles}, ensure_ascii=False))
print(json.dumps(edits, ensure_ascii=False))
