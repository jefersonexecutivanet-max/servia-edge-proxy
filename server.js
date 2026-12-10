const http = require("http");
const TARGET = "http://191.217.212.85:20421";
const u = new URL(TARGET);
const server = http.createServer((req, res) => {
  const opts = {
    hostname: u.hostname, port: u.port, path: req.url, method: req.method,
    headers: Object.assign({}, req.headers, { host: u.host, "x-forwarded-proto": "https", "x-forwarded-host": "servia.thelotech.abrdns.com" })
  };
  const upstream = http.request(opts, (up) => {
    const headers = Object.assign({}, up.headers);
    res.writeHead(up.statusCode, headers);
    up.pipe(res);
  });
  upstream.on("error", (e) => { if(!res.headersSent) res.writeHead(502); res.end("Bad gateway: "+e.message); });
  req.pipe(upstream);
});
const port = process.env.PORT || 10000;
server.listen(port, () => console.log("proxy listening on "+port));