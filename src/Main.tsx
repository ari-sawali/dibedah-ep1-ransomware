import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, staticFile, Easing, delayRender, continueRender, random} from 'remotion';
import cues from './cues.json';

export const FPS = 30, W = 1080, H = 1920;
export const fr = (s: number) => Math.round(s * FPS);
const clampO = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const spr = (frame: number, delay = 0, damping = 11, stiffness = 170) =>
  spring({frame: Math.max(0, frame - delay), fps: FPS, config: {damping, stiffness, mass: 0.7}});
export const lin = (frame: number, a: number, b: number, from = 0, to = 1, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [a, b], [from, to], {...clampO, easing});
export const shake = (f: number, amp = 14) => (f >= 0 && f < 14 ? Math.sin(f * 2.4) * (14 - f) / 14 * amp : 0);

const BG = '#0A0E0B', PANEL = '#101711', PANEL2 = '#0D130E', LINE = '#22301F';
const GREEN = '#3DFF7A', GDIM = '#22C55E', AMBER = '#FFB224', RED = '#FF4440';
const TXT = '#EDF7EE', MUT = '#8FAE94', BLUE = '#3FA7D6';

export const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      new FontFace('Pop', `url(${staticFile('pop-900.woff2')})`, {weight: '900'}).load(),
      new FontFace('Pop', `url(${staticFile('pop-600.woff2')})`, {weight: '600'}).load(),
      new FontFace('Mono', `url(${staticFile('mono-700.woff2')})`, {weight: '700'}).load(),
      new FontFace('Mono', `url(${staticFile('mono-400.woff2')})`, {weight: '400'}).load(),
    ]).then((fs) => { fs.forEach((x) => (document as any).fonts.add(x)); continueRender(h); })
      .catch((e) => { console.error(e); continueRender(h); });
  }, [h]);
};

export const KineticWords: React.FC<{text: string; frame: number; delay?: number; size: number; color: string; stagger?: number; align?: string}> =
({text, frame, delay = 0, size, color, stagger = 3, align = 'center'}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'left' ? 'flex-start' : 'center', gap: size * 0.25, fontFamily: 'Pop', fontWeight: 900, fontSize: size, lineHeight: 1.05, color}}>
    {text.split(' ').map((w, i) => {
      const p = spr(frame, delay + i * stagger, 10, 190);
      return (
        <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.12}}>
          <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 115}%) rotate(${(1 - p) * 6}deg)`}}>{w}</span>
        </span>
      );
    })}
  </div>
);

const Cam: React.FC<{frame: number; dur: number; depth?: number; children: React.ReactNode}> =
({frame, dur, depth = 0.35, children}) => {
  const t = lin(frame, 0, dur, 0, 1, Easing.linear);
  return <AbsoluteFill style={{transform: `scale(${1 + 0.05 * depth * t}) translate(${-30 * depth * t}px, ${-14 * depth * t}px)`}}>{children}</AbsoluteFill>;
};

const Bg: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{background: BG}}>
    <svg width={W} height={H} style={{position: 'absolute'}}>
      {Array.from({length: 13}).map((_, i) => <line key={`v${i}`} x1={i * 90} y1={0} x2={i * 90} y2={H} stroke={LINE} strokeWidth={1} opacity={0.35} />)}
      {Array.from({length: 22}).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 90} x2={W} y2={i * 90} stroke={LINE} strokeWidth={1} opacity={0.35} />)}
      {Array.from({length: 26}).map((_, i) => {
        const x = random(`px${i}`) * W, sp = 0.3 + random(`ps${i}`) * 0.9, r = 2 + random(`pr${i}`) * 5;
        const y = H - ((frame * sp * 1.6 + random(`py${i}`) * H) % H);
        return <circle key={i} cx={x + Math.sin(frame * 0.04 + i) * 12} cy={y} r={r} fill={GREEN} opacity={0.10 + 0.16 * random(`po${i}`)} />;
      })}
      <rect x={0} y={((frame * 3.2) % (H + 300)) - 300} width={W} height={180} fill={GREEN} opacity={0.045} />
    </svg>
  </AbsoluteFill>
);

const Header: React.FC<{frame: number}> = ({frame}) => (
  <div style={{position: 'absolute', top: 64, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 3}}>
    <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 42, color: TXT}}>
      DIBEDAH<span style={{color: GREEN}}>_</span>
      <span style={{color: GREEN, opacity: Math.floor(frame / 16) % 2 === 0 ? 1 : 0.15}}>▊</span>
    </div>
    <div style={{fontFamily: 'Mono', fontWeight: 400, fontSize: 25, color: MUT, border: `2px solid ${LINE}`, borderRadius: 999, padding: '8px 20px', background: PANEL2}}>
      EP.01 · RANSOMWARE
    </div>
  </div>
);

const Captions: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS;
  const idx = cues.captions.findIndex((c) => t >= c.start && t < c.end);
  if (idx < 0) return null;
  const c = cues.captions[idx];
  const local = frame - fr(c.start);
  const p = spr(local, 0, 13, 200);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, bottom: 128, display: 'flex', justifyContent: 'center', zIndex: 4}}>
      <div style={{background: 'rgba(6,10,7,0.88)', border: `2px solid ${LINE}`, borderRadius: 22, padding: '20px 34px', transform: `scale(${0.92 + 0.08 * p})`, opacity: p}}>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 45, color: TXT, textAlign: 'center', lineHeight: 1.25}}>{c.text}</div>
      </div>
    </div>
  );
};

const GLYPHS = 'ABCDEFGHKMNPRSTUVXYZ0123456789#$%&';
const scrName = (seed: string, len: number, frame: number, settled: boolean) => {
  let s = '';
  const b = settled ? 0 : Math.floor(frame / 2);
  for (let i = 0; i < len; i++) s += GLYPHS[Math.floor(random(`${seed}-${b}-${i}`) * GLYPHS.length)];
  return s;
};

const LockBadge: React.FC<{p: number}> = ({p}) => (
  <div style={{position: 'absolute', top: -14, right: -14, width: 46, height: 46, borderRadius: 23, background: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: '0 4px 14px rgba(0,0,0,0.5)'}}>
    <svg width={26} height={26} viewBox="0 0 24 24">
      <path d="M7 10V7a5 5 0 0 1 10 0v3" stroke="#fff" strokeWidth={2.6} fill="none" />
      <rect x={5} y={10} width={14} height={10} rx={2} fill="#fff" />
      <circle cx={12} cy={15} r={2.1} fill={RED} />
    </svg>
  </div>
);

type FileDef = {name: string; ext: string; color: string};
const FileCard: React.FC<{f: FileDef; frame: number; lockFrame: number; w?: number; h?: number; seed: string}> =
({f, frame, lockFrame, w = 178, h = 148, seed}) => {
  const raw = (frame - lockFrame) / 9;
  const p = Math.max(0, Math.min(1, raw));
  const lp = spr(frame, lockFrame, 9, 220);
  const locked = p >= 1;
  const name = locked ? scrName(seed, 8, frame, true) + '.lock'
    : p > 0 ? f.name.slice(0, Math.floor(f.name.length * (1 - p))) + scrName(seed, Math.ceil(f.name.length * p * 0.7), frame, false)
    : f.name;
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: 18, background: locked ? '#2B1010' : PANEL, border: `2px solid ${locked ? RED : LINE}`, padding: 14, boxSizing: 'border-box', transform: `scale(${1 - 0.05 * Math.sin(Math.min(1, Math.max(0, raw)) * Math.PI)})`}}>
      <div style={{width: 52, height: 52, borderRadius: 12, background: locked ? '#5B1A1A' : f.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Mono', fontWeight: 700, fontSize: 17, color: '#fff'}}>{f.ext}</div>
      <div style={{fontFamily: 'Mono', fontWeight: 400, fontSize: 19, color: locked ? '#FF9D9A' : TXT, marginTop: 12, whiteSpace: 'nowrap', overflow: 'hidden'}}>{name}</div>
      {p > 0.4 && <LockBadge p={lp} />}
    </div>
  );
};

const FILES1: FileDef[] = [
  {name: 'foto-liburan.jpg', ext: 'JPG', color: '#2F9E44'}, {name: 'skripsi-final.docx', ext: 'DOC', color: BLUE},
  {name: 'laporan-2026.xlsx', ext: 'XLS', color: GDIM}, {name: 'database.sql', ext: 'SQL', color: '#8B5CF6'},
  {name: 'video-keluarga.mp4', ext: 'MP4', color: '#E2603C'}, {name: 'presentasi.pptx', ext: 'PPT', color: '#D97706'},
  {name: 'faktur-q3.pdf', ext: 'PDF', color: '#C8372D'}, {name: 'lagu-favorit.mp3', ext: 'MP3', color: '#0EA5A5'},
  {name: 'backup-data.zip', ext: 'ZIP', color: '#B08900'}, {name: 'catatan-penting.txt', ext: 'TXT', color: '#64748B'},
  {name: 'desain-logo.psd', ext: 'PSD', color: '#2563EB'}, {name: 'kontrak-kerja.pdf', ext: 'PDF', color: '#C8372D'},
];
const FILES2: FileDef[] = [
  ...FILES1,
  {name: 'foto-keluarga.jpg', ext: 'JPG', color: '#2F9E44'}, {name: 'gaji-nov.xlsx', ext: 'XLS', color: GDIM},
  {name: 'arsip-email.db', ext: 'DB', color: '#8B5CF6'}, {name: 'proyek-client.zip', ext: 'ZIP', color: '#B08900'},
];

/* ---------------- SCENE 1 — HOOK ---------------- */
const Scene1: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = fr(cues.bounds[0]);
  const type = 'ransomware.exe --run'.slice(0, Math.max(0, Math.floor((frame - fr(3.3)) / 2)));
  return (
    <Cam frame={frame} dur={dur}>
      <div style={{position: 'absolute', top: 268, left: 60, right: 60}}>
        <KineticWords text="FILE LO" frame={frame} delay={2} size={118} color={TXT} />
        <KineticWords text="TERKUNCI." frame={frame} delay={9} size={118} color={RED} />
      </div>
      <div style={{position: 'absolute', top: 620, left: 130, width: 820, height: 640, borderRadius: 28, border: `3px solid ${LINE}`, background: PANEL2, transform: `translateX(${shake(frame - fr(cues.ev.lock_start) - 88, 7)}px)`}}>
        <div style={{display: 'flex', gap: 12, padding: '20px 24px', borderBottom: `2px solid ${LINE}`}}>
          <div style={{width: 18, height: 18, borderRadius: 9, background: RED}} />
          <div style={{width: 18, height: 18, borderRadius: 9, background: AMBER}} />
          <div style={{width: 18, height: 18, borderRadius: 9, background: GDIM}} />
          <div style={{fontFamily: 'Mono', fontSize: 22, color: MUT, marginLeft: 14}}>laptop — file saya</div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 178px)', gap: 16, padding: 22, justifyContent: 'center'}}>
          {FILES1.map((f, i) => <FileCard key={i} f={f} frame={frame} lockFrame={fr(cues.ev.lock_start) + i * 8} seed={`s1f${i}`} />)}
        </div>
      </div>
      <div style={{position: 'absolute', top: 1330, left: 130, fontFamily: 'Mono', fontSize: 27, color: RED}}>
        {frame > fr(3.3) ? `> ${type}` : ''}
        {frame > fr(3.3) && <span style={{opacity: Math.floor(frame / 8) % 2 === 0 ? 1 : 0}}>▊</span>}
      </div>
    </Cam>
  );
};

/* ---------------- SCENE 2 — DEFINISI ---------------- */
const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = fr(cues.bounds[1] - cues.bounds[0]);
  const gl = (frame % 53) < 5 ? (random(`gl${Math.floor(frame / 3)}`) - 0.5) * 14 : 0;
  const rows = [
    {k: 'NYUSUP', v: 'masuk lewat email atau unduhan palsu', c: AMBER},
    {k: 'ENKRIPSI', v: 'file dikunci pake kunci acak yang rumit', c: GREEN},
    {k: 'TEBUHAN', v: 'bayar tebusan, atau file lo hilang', c: RED},
  ];
  return (
    <Cam frame={frame} dur={dur}>
      <div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center', fontFamily: 'Mono', fontSize: 34, color: MUT}}>
        {'> itu namanya:'}
      </div>
      <div style={{position: 'absolute', top: 380, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{position: 'relative', display: 'inline-block', fontFamily: 'Pop', fontWeight: 900, fontSize: 116, color: TXT, letterSpacing: 1}}>
          <span style={{position: 'absolute', left: gl, top: 0, color: RED, opacity: 0.55}}>RANSOMWARE</span>
          <span style={{position: 'absolute', left: -gl, top: 0, color: GREEN, opacity: 0.45}}>RANSOMWARE</span>
          <span style={{position: 'relative'}}>RANSOMWARE</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 640, left: 90, right: 90, display: 'flex', flexDirection: 'column', gap: 26}}>
        {rows.map((r, i) => {
          const p = spr(frame, 26 + i * 42, 11, 180);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, background: PANEL, border: `2px solid ${LINE}`, borderRadius: 22, padding: '26px 30px', transform: `translateX(${(1 - p) * 90}px)`, opacity: p}}>
              <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 30, color: '#0A0E0B', background: r.c, borderRadius: 12, padding: '10px 18px', minWidth: 218, textAlign: 'center'}}>{r.k}</div>
              <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 37, color: TXT, lineHeight: 1.25}}>{r.v}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1180, left: 60, right: 60, textAlign: 'center', fontFamily: 'Mono', fontSize: 29, color: MUT, opacity: lin(frame, 165, 185)}}>
        korban: siapa aja. termasuk lo.
      </div>
    </Cam>
  );
};

/* ---------------- SCENE 3 — CARA KERJA ---------------- */
const S3START = cues.bounds[1];
const STAGE = cues.steps.map((s) => fr(s - S3START)); // [introEnd, s1End, s2End, s3End] local frames
const NOTE_LOCAL = fr(cues.ev.note_slam - S3START);
const CLICK_LOCAL = fr(cues.ev.click - S3START);

const StepDots: React.FC<{frame: number}> = ({frame}) => {
  const active = frame < STAGE[0] ? 0 : frame < STAGE[1] ? 1 : frame < STAGE[2] ? 2 : frame < STAGE[3] ? 3 : 4;
  return (
    <div style={{display: 'flex', gap: 14, alignItems: 'center'}}>
      {[1, 2, 3, 4].map((n) => {
        const on = active >= n;
        const cur = active === n - 1 || (active === 0 && n === 1);
        return (
          <div key={n} style={{width: 54, height: 54, borderRadius: 27, border: `3px solid ${on ? GREEN : LINE}`, background: on ? GREEN : 'transparent', color: on ? '#0A0E0B' : MUT, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Mono', fontWeight: 700, fontSize: 26, transform: `scale(${cur && active > 0 ? 1.15 : 1})`}}>{n}</div>
        );
      })}
    </div>
  );
};

const StageEmail: React.FC<{frame: number}> = ({frame}) => {
  const p = spr(frame, 0, 12, 180);
  const clickAt = CLICK_LOCAL - STAGE[0];
  const cx = lin(frame, clickAt - 55, clickAt, 720, 296, Easing.inOut(Easing.cubic));
  const cy = lin(frame, clickAt - 55, clickAt, 580, 360, Easing.inOut(Easing.cubic));
  const clicked = frame >= clickAt;
  return (
    <div style={{position: 'absolute', top: 430, left: 110, width: 860, background: PANEL, border: `2px solid ${clicked ? RED : LINE}`, borderRadius: 26, padding: '34px 38px', transform: `scale(${0.94 + 0.06 * p})`, opacity: p}}>
      <div style={{fontFamily: 'Mono', fontSize: 25, color: MUT}}>dari: <span style={{color: TXT}}>promo-undian@menang-xyz.site</span></div>
      <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 44, color: TXT, marginTop: 16, lineHeight: 1.15}}>SELAMAT! Anda memenangkan hadiah Rp50 juta</div>
      <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 31, color: MUT, marginTop: 14}}>Klik lampiran di bawah ini untuk klaim hadiah Anda sekarang juga.</div>
      <div style={{marginTop: 30, display: 'inline-flex', alignItems: 'center', gap: 16, background: clicked ? '#3A1212' : PANEL2, border: `3px solid ${clicked ? RED : AMBER}`, borderRadius: 16, padding: '18px 24px', transform: `scale(${clicked ? 1.06 : 1})`}}>
        <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 30, color: TXT}}>hadiah.pdf<span style={{color: RED}}>.exe</span></div>
        <div style={{fontFamily: 'Mono', fontSize: 22, color: AMBER}}>lampiran</div>
      </div>
      <div style={{fontFamily: 'Mono', fontSize: 24, color: RED, marginTop: 22, opacity: clicked ? 1 : 0}}>ekstensi ganda = jebakan klasik</div>
      <svg style={{position: 'absolute', left: cx, top: cy, overflow: 'visible'}} width={54} height={54} viewBox="0 0 24 24">
        <path d="M4 2 L20 12 L13 13.5 L16 21 L13 22.5 L10 15 L6 19 Z" fill="#fff" stroke="#0A0E0B" strokeWidth={1.4} />
      </svg>
    </div>
  );
};

const StageProcess: React.FC<{frame: number}> = ({frame}) => {
  const p = spr(frame, 0, 12, 180);
  const rows = [
    {n: 'chrome.exe', cpu: '12%', hot: false}, {n: 'explorer.exe', cpu: '3%', hot: false},
    {n: 'spotify.exe', cpu: '5%', hot: false}, {n: 'rnsmwr.exe', cpu: '48%', hot: true},
    {n: 'system', cpu: '2%', hot: false},
  ];
  return (
    <div style={{position: 'absolute', top: 430, left: 110, width: 860, background: PANEL, border: `2px solid ${LINE}`, borderRadius: 26, padding: '30px 36px', opacity: p}}>
      <div style={{fontFamily: 'Mono', fontSize: 26, color: MUT, marginBottom: 20}}>task manager — proses yang berjalan</div>
      {rows.map((r, i) => {
        const rp = spr(frame, 8 + i * 9, 12, 190);
        return (
          <div key={i} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '17px 20px', borderRadius: 14, marginBottom: 10, background: r.hot ? '#2B1A08' : PANEL2, border: r.hot ? `2px solid ${AMBER}` : '2px solid transparent', transform: `translateX(${(1 - rp) * 60}px)`, opacity: rp}}>
            <div style={{fontFamily: 'Mono', fontSize: 31, color: r.hot ? AMBER : TXT}}>{r.n}</div>
            {r.hot
              ? <div style={{fontFamily: 'Mono', fontSize: 23, color: '#0A0E0B', background: AMBER, borderRadius: 8, padding: '5px 14px', fontWeight: 700}}>BERJALAN · DIAM-DIAM</div>
              : <div style={{fontFamily: 'Mono', fontSize: 26, color: MUT}}>{r.cpu}</div>}
          </div>
        );
      })}
      <div style={{fontFamily: 'Mono', fontSize: 24, color: MUT, marginTop: 16}}>tidak ada jendela. tidak ada suara. dia kerja sendiri.</div>
    </div>
  );
};

const StageEncrypt: React.FC<{frame: number}> = ({frame}) => {
  const start = STAGE[2];
  const local = frame - start;
  const lockedCount = FILES2.reduce((acc, _, i) => acc + (local > 14 + i * 23 ? 1 : 0), 0);
  const pct = Math.round((lockedCount / FILES2.length) * 100);
  const ghostP = lin(local, 190, 240, 1, 0);
  return (
    <div style={{position: 'absolute', top: 415, left: 0, right: 0}}>
      <div style={{margin: '0 110px 24px', display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{flex: 1, height: 26, borderRadius: 13, background: PANEL2, border: `2px solid ${LINE}`, overflow: 'hidden'}}>
          <div style={{height: '100%', width: `${pct}%`, background: RED, transition: 'none'}} />
        </div>
        <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 30, color: RED, minWidth: 250}}>enkripsi {pct}%</div>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 196px)', gap: 15, justifyContent: 'center'}}>
        {FILES2.map((f, i) => <FileCard key={i} f={f} frame={local} lockFrame={14 + i * 23} w={196} h={138} seed={`s3f${i}`} />)}
      </div>
      <div style={{textAlign: 'center', marginTop: 26, fontFamily: 'Mono', fontSize: 27, color: MUT, opacity: ghostP < 1 ? 1 : 0.0}}>
        <span style={{opacity: ghostP}}>file asli: </span>
        <span style={{color: ghostP > 0.4 ? TXT : RED}}>foto-keluarga.jpg</span>
        <span style={{color: RED, opacity: 1 - ghostP}}> → dihapus permanen</span>
      </div>
    </div>
  );
};

const StageNote: React.FC<{frame: number}> = ({frame}) => {
  const local = frame - NOTE_LOCAL;
  const p = spr(local, 0, 8, 150);
  const secs = Math.max(0, 71 * 3600 + 59 * 60 + 59 - Math.floor(Math.max(0, local) / FPS));
  const hh = String(Math.floor(secs / 3600)).padStart(2, '0'), mm = String(Math.floor((secs % 3600) / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
  return (
    <div style={{position: 'absolute', top: 440, left: 120, width: 840, background: '#1A0505', border: `4px solid ${RED}`, borderRadius: 28, padding: '44px 42px', transform: `scale(${0.6 + 0.4 * p}) translateX(${shake(local, 16)}px)`, opacity: Math.min(1, p * 1.6)}}>
      <div style={{display: 'flex', justifyContent: 'center'}}>
        <svg width={92} height={84} viewBox="0 0 24 22">
          <path d="M12 2 L23 21 L1 21 Z" fill={AMBER} stroke="#0A0E0B" strokeWidth={1.2} />
          <rect x={11} y={9} width={2.4} height={7} fill="#0A0E0B" />
          <circle cx={12.2} cy={18.6} r={1.5} fill="#0A0E0B" />
        </svg>
      </div>
      <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 56, color: RED, textAlign: 'center', marginTop: 22, lineHeight: 1.12}}>SEMUA FILE LO TERKUNCI</div>
      <div style={{fontFamily: 'Mono', fontSize: 28, color: TXT, textAlign: 'center', marginTop: 24}}>bayar tebusan dalam:</div>
      <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 84, color: AMBER, textAlign: 'center', marginTop: 6}}>{hh}:{mm}:{ss}</div>
      <div style={{fontFamily: 'Mono', fontSize: 27, color: MUT, textAlign: 'center', marginTop: 18}}>atau file lo hilang selamanya.</div>
      <div style={{margin: '30px auto 0', width: 380, textAlign: 'center', background: RED, color: '#fff', fontFamily: 'Pop', fontWeight: 900, fontSize: 32, borderRadius: 14, padding: '16px 0'}}>BAYAR SEKARANG</div>
    </div>
  );
};

const Scene3: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = fr(cues.bounds[2] - cues.bounds[1]);
  return (
    <Cam frame={frame} dur={dur} depth={0.25}>
      <div style={{position: 'absolute', top: 240, left: 90, right: 90, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 58, color: TXT}}>CARA KERJANYA</div>
        <StepDots frame={frame} />
      </div>
      {frame < STAGE[0] && (
        <div style={{position: 'absolute', top: 700, left: 60, right: 60}}>
          <KineticWords text="CUMA 4 LANGKAH" frame={frame} delay={2} size={92} color={GREEN} />
          <div style={{textAlign: 'center', fontFamily: 'Mono', fontSize: 30, color: MUT, marginTop: 26}}>dan file lo selesai.</div>
        </div>
      )}
      {frame >= STAGE[0] && frame < STAGE[1] && <StageEmail frame={frame - STAGE[0]} />}
      {frame >= STAGE[1] && frame < STAGE[2] && <StageProcess frame={frame - STAGE[1]} />}
      {frame >= STAGE[2] && frame < STAGE[3] && <StageEncrypt frame={frame} />}
      {frame >= STAGE[3] && <StageNote frame={frame} />}
    </Cam>
  );
};

/* ---------------- SCENE 4 — INTI ---------------- */
const Scene4: React.FC = () => {
  const frame = useCurrentFrame();
  const dur = fr(cues.bounds[3] - cues.bounds[2]);
  const keyP = spr(frame, fr(cues.ev.key_in - cues.bounds[2]), 10, 160);
  const qAt = fr(cues.ev.bayar_q - cues.bounds[2]);
  const qP = spr(frame, qAt, 8, 170);
  const intiAt = fr(cues.ev.inti - cues.bounds[2]);
  return (
    <Cam frame={frame} dur={dur}>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{transform: `scale(${keyP}) rotate(${-8 + 4 * Math.sin(frame * 0.05)}deg)`}}>
          <svg width={300} height={300} viewBox="0 0 100 100">
            <circle cx={34} cy={34} r={20} fill="none" stroke={AMBER} strokeWidth={9} />
            <line x1={48} y1={48} x2={86} y2={86} stroke={AMBER} strokeWidth={9} strokeLinecap="round" />
            <line x1={70} y1={70} x2={84} y2={62} stroke={AMBER} strokeWidth={9} strokeLinecap="round" />
            <line x1={80} y1={80} x2={92} y2={72} stroke={AMBER} strokeWidth={9} strokeLinecap="round" />
          </svg>
        </div>
        <div style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 30, color: '#0A0E0B', background: AMBER, borderRadius: 12, padding: '10px 22px', marginTop: 8}}>KUNCI ENKRIPSI</div>
        <div style={{display: 'flex', gap: 22, marginTop: 40}}>
          <div style={{fontFamily: 'Mono', fontSize: 27, color: MUT, border: `2px solid ${LINE}`, borderRadius: 14, padding: '14px 22px', background: PANEL2}}>LO: <span style={{color: RED}}>nggak pegang</span></div>
          <div style={{fontFamily: 'Mono', fontSize: 27, color: TXT, border: `2px solid ${RED}`, borderRadius: 14, padding: '14px 22px', background: '#2B1010'}}>PENYERANG: <span style={{color: RED}}>pegang</span></div>
        </div>
      </div>
      {frame >= qAt && (
        <div style={{position: 'absolute', top: 1010, left: 110, right: 110, background: PANEL, border: `2px solid ${LINE}`, borderRadius: 24, padding: '30px 34px', transform: `scale(${0.7 + 0.3 * qP}) translateX(${shake(frame - qAt, 10)}px)`, opacity: qP}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
            <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 110, color: RED, transform: 'rotate(-8deg)'}}>?</div>
            <div>
              <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 46, color: TXT}}>BAYAR TEBUHAN?</div>
              <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 33, color: MUT, marginTop: 6}}>nggak ada jaminan file lo balik.</div>
            </div>
          </div>
        </div>
      )}
      {frame >= intiAt && (
        <div style={{position: 'absolute', top: 1300, left: 60, right: 60}}>
          <KineticWords text="YANG NGUNCI FILE LO" frame={frame} delay={intiAt} size={56} color={TXT} />
          <KineticWords text="ITU MATEMATIKA" frame={frame} delay={intiAt + 8} size={56} color={GREEN} />
        </div>
      )}
    </Cam>
  );
};

/* ---------------- SCENE 5 — CTA ---------------- */
const Scene5: React.FC = () => {
  const frame = useCurrentFrame();
  const p = spr(frame, 4, 10, 170);
  const btnP = spr(frame, 62, 9, 200);
  return (
    <Cam frame={frame} dur={fr(cues.dur - cues.bounds[3])} depth={0.2}>
      <div style={{position: 'absolute', top: 520, left: 0, right: 0, textAlign: 'center', transform: `scale(${0.85 + 0.15 * p})`, opacity: p}}>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 138, color: TXT}}>DIBEDAH</span>
        <span style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 138, color: GREEN}}>_</span>
        <span style={{fontFamily: 'Mono', fontWeight: 700, fontSize: 90, color: GREEN, opacity: Math.floor(frame / 16) % 2 === 0 ? 1 : 0.1}}>▊</span>
      </div>
      <div style={{position: 'absolute', top: 800, left: 110, right: 110, background: PANEL, border: `2px solid ${LINE}`, borderRadius: 26, padding: '36px 40px', textAlign: 'center', opacity: lin(frame, 26, 40)}}>
        <div style={{fontFamily: 'Mono', fontSize: 27, color: AMBER}}>EPISODE BERIKUTNYA</div>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 58, color: TXT, marginTop: 14, lineHeight: 1.15}}>BEDAH ISI FILE APK</div>
      </div>
      <div style={{position: 'absolute', top: 1130, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: GREEN, color: '#0A0E0B', fontFamily: 'Pop', fontWeight: 900, fontSize: 38, borderRadius: 999, padding: '20px 44px', transform: `scale(${btnP})`}}>FOLLOW BIAR NGGAK KETINGGALAN</div>
      </div>
      <div style={{position: 'absolute', top: 1280, left: 0, right: 0, textAlign: 'center', fontFamily: 'Mono', fontSize: 25, color: MUT}}>seri bedah teknologi · 60 detik · tiap minggu</div>
    </Cam>
  );
};

/* ---------------- ROOT COMP ---------------- */
export const Wipes: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = [[RED, BG], ['#14532D', RED], [BG, '#14532D'], [AMBER, BG]];
  return (
    <>
      {cues.bounds.map((bt, i) => {
        const b = fr(bt);
        const panel = (lag: number, color: string, z: number) => {
          const f = frame - lag;
          if (f < b - 9 || f > b + 9) return null;
          const y = f < b ? interpolate(f, [b - 9, b], [H, 0], {...clampO, easing: Easing.out(Easing.cubic)})
                          : interpolate(f, [b, b + 9], [0, -H], {...clampO, easing: Easing.in(Easing.cubic)});
          return <div key={`${i}-${z}`} style={{position: 'absolute', left: 0, top: 0, width: W, height: H, background: color, transform: `translateY(${y}px)`, zIndex: z}} />;
        };
        const c = palette[i % palette.length];
        return <React.Fragment key={i}>{panel(3, c[1], 5)}{panel(0, c[0], 6)}</React.Fragment>;
      })}
    </>
  );
};

export const Main: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const bs = cues.bounds.map(fr), total = fr(cues.dur);
  const scenes = [Scene1, Scene2, Scene3, Scene4, Scene5] as React.FC[];
  const starts = [0, ...bs], ends = [...bs, total];
  return (
    <AbsoluteFill style={{background: BG}}>
      <Audio src={staticFile('mix.wav')} />
      <Bg frame={frame} />
      {scenes.map((S, i) => <Sequence key={i} from={starts[i]} durationInFrames={ends[i] - starts[i]}><S /></Sequence>)}
      <Header frame={frame} />
      <Captions frame={frame} />
      <Wipes />
      <AbsoluteFill style={{background: BG, opacity: lin(frame, total - 14, total), zIndex: 20, pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
