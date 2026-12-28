/**
 * Reusable 9:16 Luxury Real Estate Reel Builder + CapCut Desktop Draft Packager (Windows)
 *
 * Reads vo_manifest.json, renders clean 1080x1920 30fps Ken Burns clips, builds 3 separated
 * 48kHz audio tracks (Baritone VO / Luxury BGM / Transition SFX), exports final MP4 + 4x4
 * QA contact sheet, writes fallback CapCut pack (.srt + clips + audio), and registers a
 * CapCut Desktop Draft in %LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft\.
 *
 * Usage:
 *   PROJECT_DIR=./video-production DRAFT_NAME=My_Project_Reel_01 HEADER_TEXT="PROJECT • 2027" \
 *   IMAGES_CSV="img1.jpg,img2.jpg,img3.jpg,img4.jpg,img5.jpg" node.exe build_reel_and_capcut.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(process.env.PROJECT_DIR || '.');
const DRAFT_NAME = process.env.DRAFT_NAME || 'BDS_Luxury_Reel_01';
const HEADER_TEXT = process.env.HEADER_TEXT || 'REAL ESTATE AI AGENCY';
const SCENE_IMAGES = (process.env.IMAGES_CSV || '').split(',').map((s) => s.trim()).filter(Boolean);

if (SCENE_IMAGES.length === 0) {
  console.error('Missing IMAGES_CSV env var with comma-separated clean image paths.');
  process.exit(1);
}

const VO_MANIFEST = path.join(ROOT, '03_audio/voiceover/vo_manifest.json');
const PACK_DIR = path.join(ROOT, '05_project-files/capcut-pack');
const CLIPS_DIR = path.join(PACK_DIR, 'clips');
const AUDIO_DIR = path.join(PACK_DIR, 'audio');
const EXPORT_DIR = path.join(ROOT, '06_exports/final');
const SFX_DIR = path.join(ROOT, '03_audio/sfx');
const SCRIPTS_DIR = path.join(ROOT, '01_scripts');

[CLIPS_DIR, AUDIO_DIR, EXPORT_DIR, SFX_DIR, SCRIPTS_DIR].forEach((d) => fs.mkdirSync(d, { recursive: true }));

const manifest = JSON.parse(fs.readFileSync(VO_MANIFEST, 'utf8'));
const { totalDuration, lines } = manifest;

function runFFmpeg(args) {
  execFileSync('ffmpeg', ['-y', ...args], { stdio: 'inherit' });
}

function formatSrtTime(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const ms = Math.round((sec - Math.floor(sec)) * 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function formatAssTime(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  const cs = Math.floor((sec - Math.floor(sec)) * 100);
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}

// 1. Render clean 1080x1920 30fps Ken Burns clips
const clipPaths = [];
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const img = path.resolve(SCENE_IMAGES[i % SCENE_IMAGES.length]);
  const dur = line.slotDuration;
  const frames = Math.round(dur * 30);
  const outClip = path.join(CLIPS_DIR, `clip_0${i + 1}.mp4`);
  clipPaths.push(outClip);

  const zoomExpr = i % 2 === 0
    ? `min(zoom+0.0007,1.15)`
    : `if(eq(on,1),1.14,max(zoom-0.0007,1.0))`;

  runFFmpeg([
    '-loop', '1', '-i', img,
    '-vf',
    `scale=1440:2560:force_original_aspect_ratio=increase,crop=1440:2560,` +
    `zoompan=z='${zoomExpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1080x1920:fps=30,` +
    `eq=contrast=1.04:saturation=1.06,format=yuv420p`,
    '-t', dur.toFixed(3),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-g', '30', '-movflags', '+faststart', '-an',
    outClip,
  ]);
}

// 2. Separated Audio Tracks (48 kHz stereo)
const voTrackPath = path.join(AUDIO_DIR, 'track_01_voiceover_baritone.wav');
const voInputs = [];
const voFilters = [];
lines.forEach((l, idx) => {
  voInputs.push('-i', l.wavPath);
  const delayMs = Math.round(l.voiceStart * 1000);
  voFilters.push(`[${idx}:a]adelay=${delayMs}|${delayMs},apad=whole_dur=${totalDuration.toFixed(3)}[v${idx}]`);
});
runFFmpeg([
  ...voInputs,
  '-filter_complex',
  `${voFilters.join(';')};${lines.map((_, i) => `[v${i}]`).join('')}amix=inputs=${lines.length}:duration=first:normalize=0,atrim=0:${totalDuration.toFixed(3)}[out]`,
  '-map', '[out]', '-ac', '2', '-ar', '48000', voTrackPath,
]);

const bgmTrackPath = path.join(AUDIO_DIR, 'track_02_bgm_luxury_pad.wav');
const fadeOutStart = Math.max(0, totalDuration - 2.2);
runFFmpeg([
  '-f', 'lavfi', '-i', `sine=frequency=130.81:sample_rate=48000:duration=${totalDuration.toFixed(3)}`,
  '-f', 'lavfi', '-i', `sine=frequency=196.00:sample_rate=48000:duration=${totalDuration.toFixed(3)}`,
  '-f', 'lavfi', '-i', `sine=frequency=246.94:sample_rate=48000:duration=${totalDuration.toFixed(3)}`,
  '-f', 'lavfi', '-i', `sine=frequency=329.63:sample_rate=48000:duration=${totalDuration.toFixed(3)}`,
  '-filter_complex',
  `[0:a][1:a][2:a][3:a]amix=inputs=4:duration=first:normalize=1,lowpass=f=680,highpass=f=85,aecho=0.8:0.88:60:0.4,` +
  `volume=-24dB,afade=t=in:st=0:d=1.5,afade=t=out:st=${fadeOutStart.toFixed(2)}:d=2.2[bgm]`,
  '-map', '[bgm]', '-ac', '2', '-ar', '48000', bgmTrackPath,
]);

const sfxTrackPath = path.join(AUDIO_DIR, 'track_03_sfx_transitions.wav');
const singleWhoosh = path.join(SFX_DIR, 'whoosh.wav');
runFFmpeg([
  '-f', 'lavfi', '-i', 'anoisesrc=d=0.45:c=pink:r=48000',
  '-af', 'bandpass=f=900:w=600,afade=t=in:st=0:d=0.18,afade=t=out:st=0.22:d=0.23,volume=-18dB',
  '-ac', '2', '-ar', '48000', singleWhoosh,
]);

const cutTimes = lines.slice(1).map((l) => Math.max(0, l.slotStart - 0.15));
const sfxInputs = [];
const sfxFilters = [];
cutTimes.forEach((t, idx) => {
  sfxInputs.push('-i', singleWhoosh);
  const delayMs = Math.round(t * 1000);
  sfxFilters.push(`[${idx}:a]adelay=${delayMs}|${delayMs},apad=whole_dur=${totalDuration.toFixed(3)}[s${idx}]`);
});
runFFmpeg([
  ...sfxInputs,
  '-filter_complex',
  `${sfxFilters.join(';')};${cutTimes.map((_, i) => `[s${i}]`).join('')}amix=inputs=${cutTimes.length}:duration=first:normalize=0,atrim=0:${totalDuration.toFixed(3)}[out]`,
  '-map', '[out]', '-ac', '2', '-ar', '48000', sfxTrackPath,
]);

// 3. SRT & ASS Subtitles
const srtPath = path.join(PACK_DIR, `${DRAFT_NAME}_subtitles.srt`);
const assPath = path.join(SCRIPTS_DIR, `${DRAFT_NAME}_overlay.ass`);
fs.writeFileSync(
  srtPath,
  lines.map((l, idx) => `${idx + 1}\n${formatSrtTime(l.voiceStart)} --> ${formatSrtTime(l.voiceStart + l.voiceDuration)}\n${l.subtitle}\n`).join('\n'),
  'utf8'
);

const assHeader = `[Script Info]
Title: ${DRAFT_NAME}
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 1

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Header,Arial,40,&H0074C0E3,&H00FFFFFF,&H00361607,&H99071636,1,0,0,0,100,100,2,0,3,12,0,8,60,60,110,1
Style: Caption,Arial,46,&H00FFFFFF,&H0074C0E3,&H00281005,&HB4071636,1,0,0,0,100,100,0,0,3,16,0,2,65,65,280,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
Dialogue: 0,0:00:00.00,${formatAssTime(totalDuration)},Header,,0,0,0,,${HEADER_TEXT}
`;
const assEvents = lines.map((l) => `Dialogue: 1,${formatAssTime(l.voiceStart)},${formatAssTime(l.slotEnd - 0.08)},Caption,,0,0,0,,${l.subtitle}`).join('\n');
fs.writeFileSync(assPath, assHeader + assEvents + '\n', 'utf8');

// 4. Final MP4 + 4x4 QA Contact Sheet
const concatFile = path.join(ROOT, 'concat_clips.txt');
fs.writeFileSync(concatFile, clipPaths.map((p) => `file '${p.replace(/\\/g, '/')}'`).join('\n'), 'utf8');
const finalMp4 = path.join(EXPORT_DIR, `${DRAFT_NAME}.mp4`);
const assEscaped = assPath.replace(/\\/g, '/').replace(':', '\\:');

runFFmpeg([
  '-f', 'concat', '-safe', '0', '-i', concatFile,
  '-i', voTrackPath, '-i', bgmTrackPath, '-i', sfxTrackPath,
  '-filter_complex', `[0:v]ass='${assEscaped}'[vout];[1:a][2:a][3:a]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.89[aout]`,
  '-map', '[vout]', '-map', '[aout]',
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart',
  finalMp4,
]);

const verifySheet = path.join(EXPORT_DIR, 'verify_contact_sheet.jpg');
runFFmpeg(['-i', finalMp4, '-vf', 'fps=0.35,scale=360:-1,tile=4x4', '-frames:v', '1', verifySheet]);

// 5. Package CapCut Desktop Draft (Windows)
if (process.env.LOCALAPPDATA) {
  const capRoot = path.join(process.env.LOCALAPPDATA, 'CapCut', 'User Data', 'Projects', 'com.lveditor.draft');
  if (fs.existsSync(capRoot)) {
    const draftDir = path.join(capRoot, DRAFT_NAME);
    fs.mkdirSync(draftDir, { recursive: true });
    const draftId = crypto.randomUUID().toUpperCase();
    const nowUs = Date.now() * 1000;
    const totalUs = Math.round(totalDuration * 1_000_000);
    const coverPath = path.join(draftDir, 'draft_cover.jpg');
    fs.copyFileSync(path.resolve(SCENE_IMAGES[0]), coverPath);

    const videoMaterials = [];
    const videoSegments = [];
    const textMaterials = [];
    const textSegments = [];

    lines.forEach((l, idx) => {
      const vMatId = crypto.randomUUID().toUpperCase();
      const durUs = Math.round(l.slotDuration * 1_000_000);
      const startUs = Math.round(l.slotStart * 1_000_000);
      videoMaterials.push({ id: vMatId, type: 'video', path: clipPaths[idx], material_name: path.basename(clipPaths[idx]), duration: durUs, width: 1080, height: 1920, has_audio: false, category_name: 'local' });
      videoSegments.push({ id: crypto.randomUUID().toUpperCase(), material_id: vMatId, target_timerange: { start: startUs, duration: durUs }, source_timerange: { start: 0, duration: durUs }, speed: 1.0, volume: 1.0, visible: true, clip: { alpha: 1.0, flip: { horizontal: false, vertical: false }, rotation: 0.0, scale: { x: 1.0, y: 1.0 }, transform: { x: 0.0, y: 0.0 } } });

      const tMatId = crypto.randomUUID().toUpperCase();
      const tStartUs = Math.round(l.voiceStart * 1_000_000);
      const tDurUs = Math.round((l.slotEnd - l.voiceStart - 0.1) * 1_000_000);
      textMaterials.push({ id: tMatId, type: 'text', content: JSON.stringify({ text: l.subtitle, styles: [{ fill: { content: { solid: { color: [1, 1, 1] } } }, size: 8.5, bold: true, range: [0, l.subtitle.length] }] }), alignment: 1, font_size: 8.5, text_color: '#FFFFFF', background_color: '#071636', background_alpha: 0.75 });
      textSegments.push({ id: crypto.randomUUID().toUpperCase(), material_id: tMatId, target_timerange: { start: tStartUs, duration: tDurUs }, source_timerange: { start: 0, duration: tDurUs }, visible: true, clip: { alpha: 1.0, flip: { horizontal: false, vertical: false }, rotation: 0.0, scale: { x: 1.0, y: 1.0 }, transform: { x: 0.0, y: -0.62 } } });
    });

    const audioMaterials = [];
    const audioTracks = [];
    [
      { name: 'track_01_voiceover_baritone.wav', path: voTrackPath, vol: 1.0 },
      { name: 'track_02_bgm_luxury_pad.wav', path: bgmTrackPath, vol: 0.85 },
      { name: 'track_03_sfx_transitions.wav', path: sfxTrackPath, vol: 0.9 },
    ].forEach((a) => {
      const aMatId = crypto.randomUUID().toUpperCase();
      audioMaterials.push({ id: aMatId, type: 'extract_music', path: a.path, name: a.name, duration: totalUs, category_name: 'local' });
      audioTracks.push({ id: crypto.randomUUID().toUpperCase(), type: 'audio', attribute: 0, flag: 0, segments: [{ id: crypto.randomUUID().toUpperCase(), material_id: aMatId, target_timerange: { start: 0, duration: totalUs }, source_timerange: { start: 0, duration: totalUs }, speed: 1.0, volume: a.vol, visible: true }] });
    });

    fs.writeFileSync(path.join(draftDir, 'draft_content.json'), JSON.stringify({
      id: draftId, version: 360000, new_version: '110.0.0',
      platform: { os: 'windows', os_version: '10.0.22631', app_id: 359289, app_version: '5.0.0' },
      canvas_config: { width: 1080, height: 1920, ratio: '9:16' }, fps: 30.0, duration: totalUs,
      materials: { videos: videoMaterials, audios: audioMaterials, texts: textMaterials, effects: [], transitions: [], canvases: [], speeds: [], sound_channel_mappings: [] },
      tracks: [
        { id: crypto.randomUUID().toUpperCase(), type: 'video', attribute: 0, flag: 0, segments: videoSegments },
        { id: crypto.randomUUID().toUpperCase(), type: 'text', attribute: 0, flag: 0, segments: textSegments },
        ...audioTracks,
      ],
    }, null, 2), 'utf8');

    fs.writeFileSync(path.join(draftDir, 'draft_meta_info.json'), JSON.stringify({
      draft_id: draftId, draft_name: DRAFT_NAME, draft_fold_path: draftDir.replace(/\\/g, '/'),
      draft_root_path: capRoot.replace(/\\/g, '/'), draft_cover: coverPath.replace(/\\/g, '/'),
      draft_removable_storage_device: '', tm_draft_create: nowUs, tm_draft_modified: nowUs, tm_duration: totalUs, draft_materials: [],
    }, null, 2), 'utf8');

    const rootMetaPath = path.join(capRoot, 'root_meta_info.json');
    if (fs.existsSync(rootMetaPath)) {
      fs.copyFileSync(rootMetaPath, rootMetaPath + '.bak');
      const rootMeta = JSON.parse(fs.readFileSync(rootMetaPath, 'utf8'));
      const store = Array.isArray(rootMeta.all_draft_store) ? rootMeta.all_draft_store : [];
      const filtered = store.filter((d) => d.draft_name !== DRAFT_NAME);
      filtered.unshift({
        cloud_draft_cover: false, cloud_draft_sync: false, draft_cloud_last_action_download: false,
        draft_cloud_purchase_info: '', draft_cloud_template_id: '', draft_cloud_tutorial_info: '',
        draft_cloud_videocut_purchase_info: '', draft_cover: `${draftDir.replace(/\\/g, '/')}\\draft_cover.jpg`,
        draft_fold_path: draftDir.replace(/\\/g, '/'), draft_id: draftId, draft_is_ai_shorts: false,
        draft_is_cloud_temp_draft: false, draft_is_infinite_canvas_draft: false, draft_is_invisible: false,
        draft_is_pippit_draft: false, draft_is_web_article_video: false,
        draft_json_file: `${draftDir.replace(/\\/g, '/')}\\draft_content.json`, draft_name: DRAFT_NAME,
        draft_new_version: '', draft_root_path: capRoot.replace(/\\/g, '/'), draft_timeline_materials_size: 0,
        draft_type: '', draft_web_article_video_enter_from: '', streaming_edit_draft_ready: true,
        tm_draft_cloud_completed: '', tm_draft_cloud_entry_id: -1, tm_draft_cloud_modified: 0,
        tm_draft_cloud_parent_entry_id: -1, tm_draft_cloud_space_id: -1,
        tm_draft_create: nowUs, tm_draft_modified: nowUs, tm_draft_removed: 0, tm_duration: totalUs,
      });
      rootMeta.all_draft_store = filtered;
      fs.writeFileSync(rootMetaPath, JSON.stringify(rootMeta), 'utf8');
      console.log(`Registered CapCut Desktop Draft: ${DRAFT_NAME}`);
    }
  }
}

console.log('DONE! Final MP4:', finalMp4);
console.log('Contact Sheet:', verifySheet);
