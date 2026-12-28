/**
 * Reusable Vietnamese Baritone Voiceover Generator (GIỌNG #01 — Nam Baritone Trầm Ấm Nội Lực)
 * Batches lines into 1 single Edge TTS call + slices via ffmpeg silencedetect to avoid rate limits.
 *
 * Prerequisites:
 *   npm.cmd install msedge-tts
 *   ffmpeg & ffprobe on PATH
 *
 * Usage:
 *   OUT_DIR=./03_audio/voiceover SCRIPT_JSON=./01_scripts/lines.json node.exe generate_vo_batched.mjs
 */

import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const outDir = path.resolve(process.env.OUT_DIR || './03_audio/voiceover');
const scriptJsonPath = process.env.SCRIPT_JSON ? path.resolve(process.env.SCRIPT_JSON) : null;
fs.mkdirSync(outDir, { recursive: true });

const defaultLines = [
  { id: 'vo_s1', subtitle: 'Hook mở đầu ấn tượng về quy mô và vị trí dự án.', text: 'Ít ai ngờ ngay cửa ngõ khu vực này đang mọc lên một đại đô thị biểu tượng mới.' },
  { id: 'vo_s2', subtitle: 'Điểm khác biệt cốt lõi và tổng mức đầu tư.', text: 'Sở hữu quy hoạch đồng bộ cùng hệ sinh thái tiện ích toàn diện chuẩn quốc tế.' },
  { id: 'vo_s3', subtitle: 'Cập nhật tiến độ thực tế và hạ tầng kết nối.', text: 'Công trường đang thi công thần tốc kết nối trực tiếp các trục giao thông huyết mạch.' },
  { id: 'vo_s4', subtitle: 'Cấu trúc phân khu và sản phẩm chủ đạo.', text: 'Dự án phân tách rõ các phân khu chức năng đáp ứng cả nhu cầu ở thực lẫn đầu tư dòng tiền.' },
  { id: 'vo_s5', subtitle: 'CTA mềm nhận hồ sơ quy hoạch chi tiết.', text: 'Để lại bình luận HỒ SƠ bên dưới để nhận ngay bản đồ quy hoạch và phân tích mới nhất anh chị nhé.' },
];

const lines = scriptJsonPath && fs.existsSync(scriptJsonPath)
  ? JSON.parse(fs.readFileSync(scriptJsonPath, 'utf8'))
  : defaultLines;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Mandatory GIỌNG #01 — Nam Baritone Trầm Ấm Nội Lực FFmpeg mastering chain (48 kHz stereo)
const BARITONE_FILTER =
  'silenceremove=start_periods=1:start_duration=0.04:start_threshold=-45dB,' +
  'asetrate=24000*0.935,aresample=48000,atempo=1.03,' +
  'highpass=f=65,equalizer=f=125:t=q:w=1.1:g=3.8,equalizer=f=3200:t=q:w=1.4:g=2.5,' +
  'acompressor=threshold=-18dB:ratio=3.0:attack=12:release=110,' +
  'loudnorm=I=-15.5:TP=-1.5:LRA=6';

async function synthBatch(text, maxAttempts = 6) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata('vi-VN-NamMinhNeural', OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text);
      const chunks = [];
      for await (const chunk of audioStream) chunks.push(chunk);
      tts.close();
      const buf = Buffer.concat(chunks);
      if (buf.length < 2000) throw new Error('Audio buffer too small');
      return buf;
    } catch (err) {
      lastErr = err;
      try { tts.close(); } catch {}
      console.log(`  [batch] attempt ${attempt} retry: ${err.message}`);
      await sleep(2500 * attempt);
    }
  }
  throw lastErr;
}

function probeDuration(filePath) {
  return parseFloat(
    execFileSync('ffprobe', [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1',
      filePath,
    ]).toString().trim()
  );
}

async function main() {
  const batchText = lines.map((l) => l.text).join('\n\n');
  const batchRaw = path.join(outDir, 'batch_all_raw.mp3');

  const buf = await synthBatch(batchText);
  fs.writeFileSync(batchRaw, buf);
  const batchDur = probeDuration(batchRaw);

  const sd = spawnSync('ffmpeg', [
    '-i', batchRaw,
    '-af', 'silencedetect=noise=-38dB:d=0.32',
    '-f', 'null', '-',
  ], { encoding: 'utf8' });
  const sdText = sd.stderr || '';

  const pauses = [];
  const re = /silence_start:\s*([\d.]+)[\s\S]*?silence_end:\s*([\d.]+)\s*\|\s*silence_duration:\s*([\d.]+)/g;
  let m;
  while ((m = re.exec(sdText)) !== null) {
    const start = parseFloat(m[1]);
    const end = parseFloat(m[2]);
    const dur = parseFloat(m[3]);
    if (start > 1.5 && end < batchDur - 1.2) pauses.push({ mid: (start + end) / 2, dur });
  }

  const totalChars = lines.reduce((s, l) => s + l.text.length, 0);
  const targets = [];
  let accChars = 0;
  for (let i = 0; i < lines.length - 1; i++) {
    accChars += lines[i].text.length;
    targets.push((accChars / totalChars) * batchDur);
  }

  const splitPoints = targets.map((t) => {
    const candidates = pauses.filter((p) => Math.abs(p.mid - t) <= 2.5);
    if (candidates.length > 0) {
      candidates.sort((a, b) => b.dur - a.dur);
      return candidates[0].mid;
    }
    return t;
  });

  const bounds = [0, ...splitPoints, batchDur];
  const manifest = [];

  for (let i = 0; i < lines.length; i++) {
    const item = lines[i];
    const wavPath = path.join(outDir, `${item.id}_baritone.wav`);
    execFileSync('ffmpeg', [
      '-y', '-i', batchRaw,
      '-ss', bounds[i].toFixed(3),
      '-to', bounds[i + 1].toFixed(3),
      '-af', BARITONE_FILTER,
      '-ac', '2', '-ar', '48000',
      wavPath,
    ], { stdio: 'ignore' });

    const dur = probeDuration(wavPath);
    const breath = i === lines.length - 1 ? 1.4 : 0.6;
    const slotDur = Math.ceil((dur + breath) * 2) / 2;
    const startSec = i === 0 ? 0 : manifest[i - 1].slotEnd;
    const voiceStart = startSec + 0.25;
    const slotEnd = startSec + slotDur;

    manifest.push({
      id: item.id,
      subtitle: item.subtitle,
      text: item.text,
      wavPath,
      voiceDuration: Number(dur.toFixed(3)),
      slotStart: Number(startSec.toFixed(3)),
      voiceStart: Number(voiceStart.toFixed(3)),
      slotEnd: Number(slotEnd.toFixed(3)),
      slotDuration: Number(slotDur.toFixed(3)),
    });
    console.log(`${item.id}: mastered=${dur.toFixed(2)}s | slot=[${startSec.toFixed(2)}s..${slotEnd.toFixed(2)}s]`);
  }

  const totalDuration = manifest[manifest.length - 1].slotEnd;
  fs.writeFileSync(
    path.join(outDir, 'vo_manifest.json'),
    JSON.stringify({ totalDuration, lines: manifest }, null, 2),
    'utf8'
  );
  console.log(`TOTAL DURATION: ${totalDuration.toFixed(2)}s`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
