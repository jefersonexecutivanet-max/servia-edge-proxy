const http = require("http");
const https = require("https");

const TARGET = process.env.SERVIA_ORIGIN || "https://servia-production-0a2539f1.up.railway.app";
const u = new URL(TARGET);
const client = u.protocol === "https:" ? https : http;
const defaultPort = u.protocol === "https:" ? 443 : 80;

const server = http.createServer((req, res) => {
  const opts = {
    hostname: u.hostname,
    port: u.port || defaultPort,
    path: req.url,
    method: req.method,
    headers: Object.assign({}, req.headers, {
      host: u.host,
      "x-forwarded-proto": "https",
      "x-forwarded-host": "servia.thelotech.abrdns.com"
    })
  };
  const upstream = client.request(opts, (up) => {
    const headers = Object.assign({}, up.headers);
    res.writeHead(up.statusCode, headers);
    up.pipe(res);
  });
  upstream.on("error", (e) => {
    if (!res.headersSent) res.writeHead(502);
    res.end("Bad gateway: " + e.message);
  });
  req.pipe(upstream);
});

const port = process.env.PORT || 10000;
server.listen(port, () => console.log("proxy listening on " + port));
