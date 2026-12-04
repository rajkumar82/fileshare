// Start-up check for an app with no tests: run server.js on a free port with local storage and sign-in off,
// then ask for the page and the build id. Nothing outside this folder is touched.
//   node pipeline/smoke.js
const { spawn } = require('child_process'), net = require('net'), path = require('path');

const freePort = () => new Promise((ok) => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });

(async () => {
  const port = await freePort();
  const env = { ...process.env, PORT: String(port) };
  for (const k of ['BUCKET', 'PHOTOS_BUCKET', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'K_SERVICE']) delete env[k];
  const server = spawn(process.execPath, ['server.js'], { cwd: path.join(__dirname, '..'), env, stdio: 'inherit' });
  let exited = null;
  server.on('exit', (code) => { exited = code; });
  let seen = 'no answer';
  for (let i = 0; i < 30 && exited === null; i++) {
    await new Promise((ok) => setTimeout(ok, 1000));
    try {
      const page = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(5000) });
      const ver = await fetch(`http://127.0.0.1:${port}/api/version`, { signal: AbortSignal.timeout(5000) });
      seen = `page ${page.status}, version ${ver.status}`;
      if (page.ok && ver.ok) { console.log(`started: ${seen}`); server.kill(); process.exit(0); }
    } catch (e) { seen = e.message; }
  }
  console.error(exited === null ? `did not answer properly: ${seen}` : `server.js exited with code ${exited}`);
  server.kill();
  process.exit(1);
})();
