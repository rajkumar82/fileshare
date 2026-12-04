// After a deploy: wait until the live site reports the build id of the files in this folder.
// The id is the hash of public/ that the server serves at /api/version, with '/' in paths as on Cloud Run.
//   node pipeline/verify.js https://fileshare.nocod.dev
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const site = process.argv[2];
if (!site) { console.error('usage: node pipeline/verify.js <site url>'); process.exit(2); }
const pub = path.join(__dirname, '..', 'public');
const all = crypto.createHash('sha1');
(function walk(dir) {
  for (const f of fs.readdirSync(dir).sort()) {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) { walk(full); continue; }
    const h = crypto.createHash('sha1').update(fs.readFileSync(full)).digest('hex').slice(0, 16);
    all.update(path.relative(pub, full).split(path.sep).join('/') + h);
  }
})(pub);
const want = all.digest('hex').slice(0, 12);

(async () => {
  let seen = '';
  for (let i = 0; i < 12; i++) {
    try {
      const r = await fetch(site + '/api/version', { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      seen = r.ok ? (await r.json()).build : 'HTTP ' + r.status;
    } catch (e) { seen = e.message; }
    if (seen === want) { console.log(`live: ${site} is serving build ${want}`); return; }
    await new Promise((ok) => setTimeout(ok, 10000));
  }
  console.error(`NOT live: ${site} reports "${seen}", expected build ${want}`);
  process.exit(1);
})();
