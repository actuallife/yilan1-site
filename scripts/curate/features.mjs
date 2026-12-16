// 計算照片特徵：感知雜湊（找重複、相似照片）與畫質分數（清晰度、曝光、對比、色彩）
// 只下載 Google Drive 產生的小縮圖，不下載原檔
import sharp from 'sharp';
import ort from 'onnxruntime-node';

export const FEATURE_VERSION = 2;

// 人臉偵測：Ultra-Light-Fast-Generic-Face-Detector-1MB（MIT 授權，github.com/Linzaer/Ultra-Light-Fast-Generic-Face-Detector-1MB）
let session;
async function faces(img, angle = 0) {
  session ||= ort.InferenceSession.create(new URL('./face-rfb320.onnx', import.meta.url).pathname, { logSeverityLevel: 3 });
  const model = await session;
  const { data } = await img.clone().rotate(angle).removeAlpha().resize(320, 240, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  const plane = 320 * 240;
  const input = new Float32Array(3 * plane);
  for (let i = 0; i < plane; i++) for (let c = 0; c < 3; c++) input[c * plane + i] = (data[i * 3 + c] - 127) / 128;
  const out = await model.run({ [model.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, 240, 320]) });
  const [scores, boxes] = model.outputNames.map((n) => out[n].data);
  const cand = [];
  for (let i = 0; i < scores.length / 2; i++) {
    const s = scores[i * 2 + 1];
    if (s > 0.8) cand.push({ s, b: boxes.slice(i * 4, i * 4 + 4) });
  }
  cand.sort((a, b) => b.s - a.s);
  const iou = (a, b) => {
    const w = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]));
    const h = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
    const inter = w * h;
    return inter / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter);
  };
  const kept = [];
  for (const c of cand) if (kept.every((k) => iou(k.b, c.b) < 0.3)) kept.push(c);
  // 回傳人臉數與最大人臉佔畫面的比例（千分比）
  const area = kept.reduce((m, k) => Math.max(m, (k.b[2] - k.b[0]) * (k.b[3] - k.b[1])), 0);
  // 最有把握的人臉信心值，換成 log-odds 方便比較不同角度
  const top = kept.length ? Math.min(kept[0].s, 0.999999) : 0;
  return { n: kept.length, a: Math.round(area * 1000), z: top ? Math.log(top / (1 - top)) : -Infinity };
}
// 用 600px：Drive 約 480px 以下的縮圖不套用手機的旋轉資訊，512px 以上才會，網站顯示也用 600px 以上
const SIZE = 600;

async function fetchThumb(id) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const res = await fetch(`https://drive.google.com/thumbnail?id=${id}&sz=w${SIZE}`, { signal: AbortSignal.timeout(30000) });
      if (res.ok && (res.headers.get('content-type') || '').startsWith('image/')) return Buffer.from(await res.arrayBuffer());
      if (res.status === 404 || res.status === 403) return null;
    } catch {}
    await new Promise((r) => setTimeout(r, 1500 * 2 ** attempt));
  }
  return null;
}

// 差異雜湊：縮成 17×16 灰階，比較左右相鄰像素，得到 256 位元
async function dhash(img) {
  const { data } = await img.clone().greyscale().resize(17, 16, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  let hex = '';
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x += 4) {
      let nib = 0;
      for (let k = 0; k < 4; k++) nib = (nib << 1) | (data[y * 17 + x + k] > data[y * 17 + x + k + 1] ? 1 : 0);
      hex += nib.toString(16);
    }
  }
  return hex;
}

// 4×4 平均色，補足雜湊看不出的顏色差異
async function colors(img) {
  const { data } = await img.clone().removeAlpha().resize(4, 4, { fit: 'fill' }).raw().toBuffer({ resolveWithObject: true });
  return Buffer.from(data).toString('hex');
}

async function quality(img) {
  const { data, info } = await img.clone().greyscale().resize(256, 256, { fit: 'inside' }).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  let sum = 0, sq = 0, lap = 0, lapSq = 0, dark = 0, bright = 0, n = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const v = data[i];
      const l = 4 * v - data[i - 1] - data[i + 1] - data[i - w] - data[i + w];
      sum += v; sq += v * v; lap += l; lapSq += l * l; n++;
      if (v < 16) dark++;
      if (v > 245) bright++;
    }
  }
  const mean = sum / n;
  const rgb = await img.clone().removeAlpha().resize(96, 96, { fit: 'inside' }).raw().toBuffer();
  // Hasler–Süsstrunk 色彩豐富度
  let rgS = 0, rgQ = 0, ybS = 0, ybQ = 0, m = 0;
  for (let i = 0; i < rgb.length; i += 3) {
    const rg = rgb[i] - rgb[i + 1];
    const yb = (rgb[i] + rgb[i + 1]) / 2 - rgb[i + 2];
    rgS += rg; rgQ += rg * rg; ybS += yb; ybQ += yb * yb; m++;
  }
  const sd = (s, q) => Math.sqrt(Math.max(0, q / m - (s / m) ** 2));
  const colorful = Math.hypot(sd(rgS, rgQ), sd(ybS, ybQ)) + 0.3 * Math.hypot(rgS / m, ybS / m);
  return {
    sharp: Math.round(lapSq / n - (lap / n) ** 2),
    mean: Math.round(mean),
    contrast: Math.round(Math.sqrt(sq / n - mean * mean)),
    clip: Math.round(((dark + bright) / n) * 1000) / 1000,
    color: Math.round(colorful),
  };
}

export async function features(id) {
  const buf = await fetchThumb(id);
  if (!buf) return null;
  try {
    const img = sharp(buf).rotate();
    const [h, c, q, f0, f90, f270] = await Promise.all([dhash(img), colors(img), quality(img), faces(img), faces(img, 90), faces(img, 270)]);
    // 有些照片本身是躺著的（相機沒有記錄方向）。人臉偵測無法可靠判斷正確方向，
    // 所以只標記「轉 90° 後也像有人臉」的照片，精華不選它們，避免網站出現躺著的照片
    const side = Math.max(f90.z, f270.z);
    const unsure = side >= 3.5 && side >= f0.z - 0.5;
    return { h, c, ...q, faces: f0.n, face: f0.a, ...(unsure ? { u: 1 } : {}) };
  } catch {
    return null;
  }
}

export function hamming(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) { d += x & 1; x >>= 1; }
  }
  return d;
}

export function colorDist(a, b) {
  const x = Buffer.from(a, 'hex');
  const y = Buffer.from(b, 'hex');
  let s = 0;
  for (let i = 0; i < x.length; i++) s += (x[i] - y[i]) ** 2;
  return Math.sqrt(s / x.length);
}
