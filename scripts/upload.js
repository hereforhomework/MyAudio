// Usage: npm run upload (package.json runs sync.js first)
// Sends the audio in tracks.json that is not online yet. It never changes or removes audio already online.
import { readFile, stat, rm, mkdtemp } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { retry } from '../src/lib/common.js';
import { MAX, connect, login, listTracks, addTrack } from '../src/lib/library.js';

const ffmpeg = await import('ffmpeg-static').then((m) => m.default, () => 'ffmpeg');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = async (name) => JSON.parse(await readFile(path.join(root, name), 'utf8'));
const mb = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`;

const onRetry = (attempt, max) => console.log(`\n  Connection dropped. Trying again (${attempt} of ${max})…`);

// Makes a copy that fits the limit, at the best quality that does. The file in audio/ is not touched.
async function shrink(src, folder) {
  const info = spawnSync(ffmpeg, ['-hide_banner', '-i', src], { encoding: 'utf8' }).stderr || '';
  const time = /Duration: (\d+):(\d+):([\d.]+)/.exec(info);
  if (!time) throw new Error('could not read its length');
  const seconds = time[1] * 3600 + time[2] * 60 + Number(time[3]);
  const out = path.join(folder, 'small.m4a');
  let rate = Math.min(192, Math.floor((MAX * 8 * 0.97) / seconds / 1000));
  for (; rate >= 24; rate = Math.floor(rate * 0.92)) {
    const run = spawnSync(ffmpeg, ['-v', 'error', '-y', '-i', src, '-map', '0:a:0', '-vn', '-c:a', 'aac', '-b:a', `${rate}k`, '-movflags', '+faststart', out], { stdio: 'inherit' });
    if (run.status !== 0) throw new Error('could not convert it');
    if ((await stat(out)).size <= MAX) return { out, rate };
  }
  throw new Error('too long to fit in 50 MB');
}

const config = await readJson('config.json');
if (!config.supabase?.url || !config.supabase?.key) {
  console.error('Fill in "url" and "key" under "supabase" in config.json first.');
  process.exit(1);
}
connect(config);

let password = process.env.MYAUDIO_PASSWORD;
if (!password) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  password = await rl.question('Password (it will be visible as you type): ');
  rl.close();
}

const temp = await mkdtemp(path.join(tmpdir(), 'myaudio-'));
let failed = 0;
try {
  await retry(() => login(password), onRetry);
  const online = await retry(listTracks, onRetry);
  const waiting = (await readJson('tracks.json')).filter((t) => !online.some((o) => o.id === t.id));
  let total = online.reduce((sum, t) => sum + t.size, 0);
  for (const [i, track] of waiting.entries()) {
    try {
      let src = path.join(root, track.file);
      if ((await stat(src)).size > MAX) {
        console.log(`Making a smaller copy of "${track.title}"…`);
        const small = await shrink(src, temp);
        src = small.out;
        console.log(`  now ${small.rate} kbps`);
      }
      const body = await readFile(src);
      console.log(`Uploading ${i + 1} of ${waiting.length}: ${track.title} (${mb(body.length)})`);
      const { id, title, artist = '', description = '', tags, added } = track;
      const entry = { id, title, artist, description, tags, added, file: `${id}${path.extname(src)}`, size: body.length };
      await addTrack(entry, body, (percent) => process.stdout.write(`\r  ${percent}%`), onRetry);
      console.log('\r  done');
      total += body.length;
    } catch (err) {
      failed++;
      console.error(`\nFailed: ${track.title}: ${err.message}`);
    }
  }
  console.log(`${waiting.length - failed} uploaded, ${failed} failed. ${mb(total)} of the free 1024 MB used.`);
} catch (err) {
  failed++;
  console.error(err.message);
} finally {
  await rm(temp, { recursive: true, force: true });
}
process.exitCode = failed ? 1 : 0;
