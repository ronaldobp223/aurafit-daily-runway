export const WIDTH = 160;
export const HEIGHT = 200;

export type AvatarMotionMode =
  | 'idle'
  | 'mirror'
  | 'walk'
  | 'catwalk_strut'
  | 'catwalk_pose'
  | 'runway'
  | 'aura_farming'
  | 'shuffle'
  | 'pop_lock'
  | 'duo_wave'
  | 'aerial_finish'
  | 'cross_clap'
  | 'heel_toe'
  | 'arm_roll'
  | 'side_point'
  | 'knee_drive'
  | 'overhead'
  | 'shoulder_hit'
  | 'scoop_step';

type Pose = {
  lean: number;
  dip: number;
  leftArm: number;
  rightArm: number;
  leftStep: number;
  rightStep: number;
};

const neutral: Pose = {
  lean: 0,
  dip: 0,
  leftArm: 0,
  rightArm: 0,
  leftStep: 0,
  rightStep: 0,
};
const cycle = (time: number, duration: number) =>
  Math.sin((time / duration) * Math.PI * 2);

export const getAvatarPose = (mode: AvatarMotionMode, time: number): Pose => {
  const sway = cycle(time, 1.25);
  const beat = cycle(time, 0.62);
  switch (mode) {
    case 'walk':
    case 'catwalk_strut': {
      const stride = cycle(time, 0.78);
      return {
        lean: 3 * stride,
        dip: -2 * stride ** 2,
        leftArm: 3 * stride,
        rightArm: -3 * stride,
        leftStep: 8 * stride,
        rightStep: -8 * stride,
      };
    }
    case 'aura_farming':
      return {
        lean: 7 * sway,
        dip: 3 * beat,
        leftArm: 28 * (0.5 + 0.5 * sway),
        rightArm: 28 * (0.5 - 0.5 * sway),
        leftStep: 2 * beat,
        rightStep: -2 * beat,
      };
    case 'shuffle':
      return {
        lean: 5 * sway,
        dip: -3 * beat ** 2,
        leftArm: 8 + 5 * beat,
        rightArm: 8 - 5 * beat,
        leftStep: 16 * beat,
        rightStep: -16 * beat,
      };
    case 'pop_lock': {
      const hit = Math.sign(sway) * Math.abs(sway) ** 0.36;
      return {
        lean: 7 * hit,
        dip: 4 * Math.abs(hit),
        leftArm: 10 + 15 * Math.max(0, hit),
        rightArm: 10 + 15 * Math.max(0, -hit),
        leftStep: 4 * hit,
        rightStep: -4 * hit,
      };
    }
    case 'catwalk_pose':
    case 'runway':
      return {
        ...neutral,
        lean: 3 * cycle(time, 3.4),
        dip: -1.2,
        leftArm: 4,
        rightArm: 3,
        leftStep: 3,
        rightStep: -2,
      };
    default:
      return {
        ...neutral,
        lean: 0.8 * cycle(time, 4),
        dip: -1.25 * (1 + cycle(time, 3.2)),
      };
  }
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const columns = [
  0,
  16,
  28,
  36,
  46,
  56,
  66,
  80,
  94,
  104,
  114,
  124,
  132,
  144,
  WIDTH,
];
const rows = [0, 18, 42, 60, 73, 88, 102, 120, 137, 150, 167, 184, HEIGHT];
const vertices = rows.flatMap((y) =>
  columns.map((x) => ({
    x,
    y,
    lean: Math.min(1.12, Math.max(0, (187 - y) / 145)),
    dip: clamp((195 - y) / 106),
    // Anchor the shoulder and give the elbow and wrist progressively more range.
    arm:
      clamp((Math.abs(x - 80) - 23) / 15) *
      clamp((y - 71) / 58) *
      clamp((181 - y) / 32),
    foot: clamp((y - 119) / 65) * clamp(Math.abs(x - 80) / 14),
  }))
);
const triangles: [number, number, number][] = [];
for (let row = 0; row < rows.length - 1; row++) {
  for (let col = 0; col < columns.length - 1; col++) {
    const a = row * columns.length + col;
    const b = a + 1;
    const c = a + columns.length;
    triangles.push([a, b, c], [b, c + 1, c]);
  }
}

export const blendPose = (a: Pose, b: Pose, weight: number): Pose => ({
  lean: a.lean + (b.lean - a.lean) * weight,
  dip: a.dip + (b.dip - a.dip) * weight,
  leftArm: a.leftArm + (b.leftArm - a.leftArm) * weight,
  rightArm: a.rightArm + (b.rightArm - a.rightArm) * weight,
  leftStep: a.leftStep + (b.leftStep - a.leftStep) * weight,
  rightStep: a.rightStep + (b.rightStep - a.rightStep) * weight,
});

// Inverse-map a continuous mesh onto the native pixel grid. Shared vertices
// keep seams closed when the legs, torso and arms move in different directions.
export const deformSprite = (
  source: Uint32Array,
  output: Uint32Array,
  pose: Pose
) => {
  output.fill(0);
  const points = vertices.map((v) => {
    const isLeft = v.x < 80;
    const arm = v.arm * (isLeft ? pose.leftArm : pose.rightArm);
    const step = v.foot * (isLeft ? pose.leftStep : pose.rightStep);
    const side = isLeft ? -1 : 1;
    return {
      x: v.x + v.lean * pose.lean + side * (arm * 0.63 + step * 0.53),
      y: v.y + v.dip * pose.dip - arm - Math.max(0, step) * 0.63,
    };
  });

  for (const [ia, ib, ic] of triangles) {
    const a = points[ia]!;
    const b = points[ib]!;
    const c = points[ic]!;
    const ax = b.x - a.x;
    const ay = b.y - a.y;
    const bx = c.x - a.x;
    const by = c.y - a.y;
    const area = ax * by - bx * ay;
    if (area <= 0) continue;

    const fromX = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
    const fromY = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)));
    const toX = Math.min(WIDTH, Math.ceil(Math.max(a.x, b.x, c.x)));
    const toY = Math.min(HEIGHT, Math.ceil(Math.max(a.y, b.y, c.y)));
    const origin = vertices[ia]!;
    const x1 = vertices[ib]!.x - origin.x;
    const x2 = vertices[ic]!.x - origin.x;
    const y1 = vertices[ib]!.y - origin.y;
    const y2 = vertices[ic]!.y - origin.y;

    for (let y = fromY; y < toY; y++) {
      const dy = y + 0.5 - a.y;
      for (let x = fromX; x < toX; x++) {
        const dx = x + 0.5 - a.x;
        const u = (dx * by - dy * bx) / area;
        const v = (ax * dy - ay * dx) / area;
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
        const sx = Math.floor(origin.x + u * x1 + v * x2);
        const sy = Math.floor(origin.y + u * y1 + v * y2);
        output[y * WIDTH + x] = source[sy * WIDTH + sx] ?? 0;
      }
    }
  }
};
