import { choreography } from './danceChoreography';

export const dances = choreography;

const W = 160,
  H = 200;
// Fit the female sprite at the original height. The same profile is used for
// skin, clothing and joint pivots so the slimmer silhouette also dances.
const femaleFit = [
  [0, 1],
  [49, 1],
  [63, 0.91],
  [76, 0.79],
  [91, 0.76],
  [108, 0.72],
  [124, 0.84],
  [138, 0.76],
  [157, 0.69],
  [175, 0.66],
  [193, 0.76],
  [H, 0.76],
] as const;

function femaleScale(y: number): number {
  const index = femaleFit.findIndex(([row]) => row >= y);
  if (index <= 0) return 1;
  const [fromY, fromScale] = femaleFit[index - 1]!;
  const [toY, toScale] = femaleFit[index]!;
  return fromScale + (toScale - fromScale) * ((y - fromY) / (toY - fromY));
}

const centerX = W / 2;

function surface() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return c;
}

export function buildRig(
  layers: (HTMLImageElement | null)[],
  female: boolean,
  held: boolean,
  rear: boolean
) {
  const parts = Array.from({ length: 10 }, surface);
  const buffers = parts.map((c) => c.getContext('2d')!.createImageData(W, H));
  const temp = surface().getContext('2d')!;
  temp.imageSmoothingEnabled = false;
  function paint(layer: number) {
    const img = layers[layer];
    if (!img) return;
    temp.clearRect(0, 0, W, H);
    temp.drawImage(img, 0, 0, W, H);
    const data = temp.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y++) {
      const width = female && layer < 4 ? femaleScale(y) : 1;
      // Translate handheld items with the grip, keeping their native dimensions.
      const rightOffset =
        female && layer === 5 && held
          ? Math.round(43 * (1 - femaleScale(132)))
          : 0;
      for (let destX = 0; destX < W; destX++) {
        let x = Math.round(centerX + (destX - centerX) / width);
        if (rightOffset) {
          const sampleRight = destX >= centerX;
          x = destX + (sampleRight ? rightOffset : -rightOffset);
        }
        if (x < 0 || x >= W) continue;
        const i = (y * W + x) * 4;
        if (!data[i + 3]) continue;
        const side = x < 80 ? 0 : 1,
          dist = Math.abs(x - 80);
        let part = 0;
        if (layer === 4 || (layer === 5 && !held)) part = 9;
        else if (layer === 5) part = 4 + side;
        else if (
          (layer === 0 || layer === 3) &&
          y >= 70 &&
          y < 141 &&
          dist > (y < 94 ? 21 : y < 118 ? 23 : 27)
        )
          part = (y < 102 ? 2 : 4) + side;
        else if (y >= 134 && (layer === 0 || layer === 1 || layer === 2))
          part = (y < 162 ? 6 : 8) + side;
        // Use index 1 for right shin; index 9 is reserved for hair and glasses.
        if (part === 9 && layer !== 4 && layer !== 5) part = 1;
        const target = buffers[part]!.data;
        const j = (y * W + destX) * 4;
        target.set(data.subarray(i, i + 4), j);
      }
    }
  }
  [0, 1, 2, 3, 4, 5].forEach(paint);
  parts.forEach((p, i) => p.getContext('2d')!.putImageData(buffers[i]!, 0, 0));
  function render(
    ctx: CanvasRenderingContext2D,
    mode: string,
    time: number,
    still = false
  ) {
    const sequence = dances[mode];
    const duration = sequence?.at(-1)?.[0] ?? 0;
    const t = duration && !still ? time % (duration + 0.6) : 0;
    const upper = sequence?.findIndex(([stamp]) => stamp > t) ?? -1;
    const next = upper > 0 ? sequence?.[upper] : sequence?.at(-1);
    const prev = upper > 0 ? sequence?.[upper - 1] : next;
    const fraction =
      prev && next && prev !== next ? (t - prev[0]) / (next[0] - prev[0]) : 0;
    const ease =
      mode === 'aerial_finish' && t > 0.65 && t < 1.72
        ? fraction
        : fraction * fraction * (3 - 2 * fraction);
    const sample = (index: number, fallback = 0) =>
      prev && next && !still
        ? prev[index]! + (next[index]! - prev[index]!) * ease
        : fallback;

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    // A ground anchor keeps the feet near the same line during the landing.
    ctx.translate(centerX + sample(1), 180 + sample(2));
    ctx.scale(sample(4, 1), sample(4, 1));
    ctx.translate(0, -79);
    ctx.rotate((sample(3) * Math.PI) / 180);
    ctx.translate(-centerX, -101);
    const draw = (i: number) => ctx.drawImage(parts[i]!, 0, 0);
    const rotate = (x: number, y: number, a: number) => {
      ctx.translate(x, y);
      ctx.rotate((a * Math.PI) / 180);
      ctx.translate(-x, -y);
    };
    const limb = (side: number, arm: boolean) => {
      const sign = side === 0 ? -1 : 1,
        k = (arm ? 0 : 4) + side * 2;
      ctx.save();
      const upperY = arm ? 73 : 134;
      const lowerY = arm ? 102 : 162;
      const jointX = (offset: number, y: number) =>
        centerX + sign * offset * (female ? femaleScale(y) : 1);
      rotate(jointX(arm ? 25 : 13, upperY), upperY, sample(5 + k));
      draw((arm ? 2 : 6) + side);
      rotate(jointX(arm ? 36 : 16, lowerY), lowerY, sample(6 + k));
      draw(arm ? 4 + side : side === 0 ? 8 : 1);
      ctx.restore();
    };
    function hair() {
      ctx.fillStyle = '#432b27';
      ctx.beginPath();
      ctx.moveTo(55, 35);
      ctx.quadraticCurveTo(47, 64, 49, 92);
      ctx.lineTo(47, 110);
      ctx.quadraticCurveTo(60, 105, 64, 93);
      ctx.quadraticCurveTo(78, 112, 94, 96);
      ctx.lineTo(110, 106);
      ctx.quadraticCurveTo(105, 72, 106, 43);
      ctx.quadraticCurveTo(82, -8, 55, 35);
      ctx.fill();
      ctx.strokeStyle = '#765044';
      ctx.lineWidth = 2;
      for (const x of [54, 60, 97, 102]) {
        ctx.beginPath();
        ctx.moveTo(x, 49);
        ctx.quadraticCurveTo(x - 5, 70, x - 2, 96);
        ctx.stroke();
      }
    }
    const dancingWings = sequence && !still ? layers[6] : null;
    if (dancingWings && !rear) ctx.drawImage(dancingWings, 0, 0, W, H);
    if (female && !rear) hair();
    limb(0, false);
    limb(1, false);
    draw(0);
    limb(0, true);
    limb(1, true);
    if (female && rear) hair();
    if (female && !rear) {
      ctx.fillStyle = '#50342d';
      ctx.beginPath();
      ctx.moveTo(55, 41);
      ctx.quadraticCurveTo(48, 8, 78, 7);
      ctx.quadraticCurveTo(105, 6, 105, 40);
      ctx.quadraticCurveTo(95, 35, 87, 21);
      ctx.quadraticCurveTo(74, 35, 58, 36);
      ctx.lineTo(55, 52);
      ctx.fill();
    }
    if (dancingWings && rear) ctx.drawImage(dancingWings, 0, 0, W, H);
    draw(9);
    ctx.restore();
  }
  return render;
}
