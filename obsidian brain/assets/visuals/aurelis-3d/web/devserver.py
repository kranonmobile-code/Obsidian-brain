"""Statische server voor de AURELIS-3D-ontwikkelpagina, met één extra route:
POST /save?name=<bestand> schrijft de body naar web/opslag/<bestand>.
Zo kan de pagina posters en ijkrenders op schijf zetten zonder downloaddialoog.
Alleen lokaal (127.0.0.1)."""
import http.server, os, sys, re, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # aurelis3d/
OPSLAG = os.path.join(ROOT, 'web', 'opslag')
os.makedirs(OPSLAG, exist_ok=True)


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def do_POST(self):
        u = urllib.parse.urlparse(self.path)
        if u.path != '/save':
            self.send_error(404); return
        naam = urllib.parse.parse_qs(u.query).get('name', [''])[0]
        if not re.fullmatch(r'[A-Za-z0-9._-]{1,120}', naam):
            self.send_error(400); return
        n = int(self.headers.get('Content-Length', 0))
        data = self.rfile.read(n)
        with open(os.path.join(OPSLAG, naam), 'wb') as fh:
            fh.write(data)
        self.send_response(200); self.end_headers(); self.wfile.write(b'ok')

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8942
    http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
