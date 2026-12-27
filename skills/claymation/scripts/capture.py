"""Contact sheet and video of a claymation scene.
   python3 capture.py FOLDER/template sheet 0.5 2 4.2 ...                        -> sheet.jpg (single frames too with --stills)
   python3 capture.py FOLDER/template video [--fps 24] [--size 1080x1920]        -> video.mp4 with sound
FOLDER holds lib/, three/, fonts/ and your scene (a copy of assets/). Each pose is drawn once; repeated frames reuse it."""
import sys, os, base64, json, subprocess, threading, http.server, socketserver, functools, glob, time, argparse
import numpy as np, cv2
from playwright.sync_api import sync_playwright
from sound import mix
a = argparse.ArgumentParser(); a.add_argument('scene'); a.add_argument('what'); a.add_argument('t', nargs='*', type=float); a.add_argument('--size', default=None); a.add_argument('--fps', type=int, default=24); a.add_argument('--stills', action='store_true'); a.add_argument('--out', default='.'); a = a.parse_args()
E = os.path.abspath(a.scene); root, name = os.path.split(E); size = a.size or ('540x960' if a.what == 'sheet' else '1080x1920'); os.makedirs(a.out, exist_ok=True); o = lambda n: os.path.join(a.out, n)
class M(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *x): pass
sv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(M, directory=root)); threading.Thread(target=sv.serve_forever, daemon=True).start()
ex = next((x for x in ['/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', r'C:\Program Files\Google\Chrome\Application\chrome.exe', *glob.glob('/opt/pw-browsers/chromium*/chrome-linux*/chrome')] if os.path.exists(x)), None)
gl = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] if sys.platform.startswith('linux') else []
SHOT = "()=>{__claymation.paint();return document.querySelector('canvas').toDataURL('image/jpeg',.94)}"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=ex, args=gl + ['--no-proxy-server']); w, h = map(int, size.split('x')); g = b.new_page(viewport=dict(width=w, height=h)); err = []
    g.on('pageerror', lambda e: (err.append(1), print('ERROR', str(e)[:500]))); g.on('console', lambda m: m.type in ('error', 'warning') and 'GPU stall' not in m.text and print(m.text[:700]))
    t0 = time.time(); g.goto(f'http://127.0.0.1:{sv.server_address[1]}/{name}/index.html?capture&size={size}'); g.wait_for_function('window.__ready', timeout=180000); print('built in', round(time.time() - t0, 1), 's'); g.evaluate('__claymation.restart()')
    shot = lambda: cv2.imdecode(np.frombuffer(base64.b64decode(g.evaluate(SHOT).split(',')[1]), 'uint8'), 1)
    if a.what == 'sheet':
        I, now = [], 0; dur = g.evaluate('__claymation.dur'); ts = a.t or [dur * k / 9.5 for k in range(1, 10)]
        for t in sorted(ts):
            g.evaluate('n=>{for(let i=0;i<n;i++)__claymation.advance(1/120)}', round((t - now) * 120)); now = t; q = shot()
            if a.stills: cv2.imwrite(o(f'shot_{t:.2f}.jpg'), q)
            q = cv2.resize(q, (360, round(360 * h / w)), interpolation=cv2.INTER_AREA); cv2.putText(q, f'{t:.2f}', (8, 24), 0, .6, (255, 255, 255), 2); I.append(q)
        n = min(5, len(I)); 
        while len(I) % n: I.append(I[0] * 0)
        cv2.imwrite(o('sheet.jpg'), np.vstack([np.hstack(I[i:i + n]) for i in range(0, len(I), n)])); print(o('sheet.jpg'))
    else:
        dur = g.evaluate('__claymation.dur'); N = round(dur * a.fps); silent = o('_silent.mp4'); ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', size, '-r', str(a.fps), '-i', '-', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], stdin=subprocess.PIPE); q = shot(); t0 = time.time(); n = 1
        for i in range(N):
            if i and g.evaluate('s=>__claymation.advance(s)', 1 / a.fps): q = shot(); n += 1
            ff.stdin.write(q.tobytes())
        ff.stdin.close(); ff.wait(); print(n, 'poses in', round(time.time() - t0), 's'); ev = g.evaluate('__claymation.flapEvents'); json.dump(ev, open(o('events.json'), 'w')); mix(ev, dur, o('_sound.wav'))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', silent, '-i', o('_sound.wav'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', o('video.mp4')], check=True); [os.remove(o(x)) for x in ('_silent.mp4', '_sound.wav')]; print(o('video.mp4'))
    b.close()
sys.exit(1 if err else 0)
