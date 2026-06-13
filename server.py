#!/usr/bin/env python3
"""AudioConvert Pro — Local Development Server
Adds COOP/COEP headers required by FFmpeg.wasm (SharedArrayBuffer).
"""
import http.server
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        super().end_headers()

    def log_message(self, format, *args):
        try:
            print(f"[{self.log_date_time_string()}] {args[0]}")
        except UnicodeEncodeError:
            print(f"[{self.log_date_time_string()}] (request)")

print(f"""
  AudioConvert Pro - Local Server
  Open: http://localhost:{PORT}
  Press Ctrl+C to stop
""")

with socketserver.TCPServer(("127.0.0.1", PORT), Handler) as httpd:
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n服务器已停止。")
