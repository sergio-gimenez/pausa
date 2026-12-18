# Stand-in for the real sites: every host answers "REAL <host>", plus a few redirects.
import http.server, pathlib, ssl, sys
REDIRECTS = {'youtu.be': 'https://www.youtube.com/watch?v=1', 't.co': 'https://x.com/a', 'twitter.com': 'https://x.com/home'}
class Site(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        host = self.headers['Host'].split(':')[0]
        if host in REDIRECTS:
            self.send_response(302); self.send_header('Location', REDIRECTS[host]); self.end_headers(); return
        self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers()
        self.wfile.write(f'<title>REAL {host}</title><h1>{host}{self.path}</h1><textarea id=d></textarea><a id=l href="https://x.com/l">x</a>'.encode())
    def log_message(self, *args): pass
certs = pathlib.Path(sys.argv[1])
server = http.server.ThreadingHTTPServer(('127.0.0.1', 8443), Site)
context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain(certs / 'cert.pem', certs / 'key.pem')
server.socket = context.wrap_socket(server.socket, server_side=True)
server.serve_forever()
