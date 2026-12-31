import threading,functools,http.server,json,pathlib
import os
_s=pathlib.Path(__file__).resolve().parent;K=pathlib.Path(os.environ.get('JAKTOZE') or (_s.parent if _s.name=='vyroba' else _s))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(*a): pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(K)));threading.Thread(target=S.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{S.server_port}/';ARG=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
