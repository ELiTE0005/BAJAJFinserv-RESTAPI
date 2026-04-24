const express = require('express');
const cors = require('cors');
const { processData } = require('./src/processor');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.post('/bfhl', (req, res) => {
  const { data } = req.body;

  if (!Array.isArray(data)) {
    return res.status(400).json({ error: '"data" must be an array' });
  }

  const result = processData(data);
  res.json(result);
});

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.get('/', (_req, res) => {
  res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>BFHL API</title>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&display=swap" rel="stylesheet"/>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{
      font-family:'JetBrains Mono',monospace;
      background:#000;
      color:#c8ffc8;
      display:flex;align-items:center;justify-content:center;
      min-height:100vh;padding:24px;
      background-image:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,65,.012) 2px,rgba(0,255,65,.012) 4px);
    }
    @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(0,255,65,0)}50%{box-shadow:0 0 18px 3px rgba(0,255,65,.18)}}

    .wrap{max-width:560px;width:100%;animation:fadeUp .5s ease both}

    /* terminal chrome */
    .chrome{background:#0b150b;border:1px solid rgba(0,255,65,.18);border-radius:10px 10px 0 0;padding:10px 16px;display:flex;align-items:center;gap:7px}
    .dot{width:12px;height:12px;border-radius:50%;display:inline-block}
    .chrome-title{margin-left:10px;font-size:11px;color:#2e5c2e}

    .card{background:#060c06;border:1px solid rgba(0,255,65,.18);border-top:none;border-radius:0 0 10px 10px;padding:32px 36px;animation:pulse 3s ease-in-out infinite}

    .prompt{color:#00ff41;font-size:20px;margin-bottom:4px}
    h1{font-size:19px;font-weight:700;color:#00ff41;letter-spacing:.04em;text-shadow:0 0 16px rgba(0,255,65,.4)}
    .cursor{display:inline-block;width:10px;height:16px;background:#00ff41;margin-left:4px;vertical-align:middle;animation:blink 1.1s step-end infinite;box-shadow:0 0 8px #00ff41}
    .sub{font-size:12px;color:#2e5c2e;margin:6px 0 28px}

    table{width:100%;border-collapse:collapse;font-size:13px}
    tr{border-bottom:1px solid rgba(0,255,65,.1)}
    tr:last-child{border-bottom:none}
    td{padding:12px 10px;vertical-align:middle}
    td:first-child{color:#00c832;font-weight:600;white-space:nowrap;width:140px}
    td:last-child{color:#4a894a}

    .ok{display:inline-block;width:7px;height:7px;background:#00ff41;border-radius:50%;margin-right:7px;box-shadow:0 0 6px #00ff41}
    .tag{display:inline-block;background:rgba(0,255,65,.08);border:1px solid rgba(0,255,65,.25);border-radius:999px;padding:1px 10px;font-size:11px;color:#00ff41;font-weight:700;margin-bottom:22px}

    .divider{border:none;border-top:1px solid rgba(0,255,65,.1);margin:20px 0}
    .footer{font-size:11px;color:#2e5c2e;margin-top:20px}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="chrome">
      <span class="dot" style="background:#ff5f57"></span>
      <span class="dot" style="background:#febc2e"></span>
      <span class="dot" style="background:#28c840"></span>
      <span class="chrome-title">bfhl-api — node</span>
    </div>
    <div class="card">
      <span class="tag">REST API</span>
      <div class="prompt">❯</div>
      <h1>BFHL Hierarchy API<span class="cursor"></span></h1>
      <p class="sub">// rajbirbiswas_05032005 &nbsp;·&nbsp; RA2311047010110</p>
      <table>
        <tr>
          <td>POST /bfhl</td>
          <td>Process node edges — returns hierarchies &amp; summary</td>
        </tr>
        <tr>
          <td>GET /health</td>
          <td><span class="ok"></span>Server is running</td>
        </tr>
      </table>
      <hr class="divider"/>
      <p class="footer">Content-Type: application/json &nbsp;·&nbsp; body: { "data": ["A-&gt;B", ...] }</p>
    </div>
  </div>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(`BFHL API running on port ${PORT}`);
});
