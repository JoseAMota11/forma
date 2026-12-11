// Joint positions for every movement, on a 340x250 stage with the floor at y=228.
// Shared by the animated visualizer and every static figure in the app.
import type { EquipmentType, Exercise } from '../data/exercises';

export type SupportApparatus =
  | 'none'
  | 'flat-bench'
  | 'incline-bench'
  | 'upright-bench'
  | 'rear-bench'
  | 'pullbar'
  | 'dip-bars'
  | 'cable-top-seat'
  | 'cable-row-bench'
  | 'cable-mid'
  | 'calf-machine'
  | 'low-bar'
  | 'leg-press'
  | 'leg-extension-machine'
  | 'leg-curl-machine'
  | 'hyper-bench'
  | 'seated-calf-machine';

export type LoadApparatus =
  | 'none'
  | 'barbell'
  | 'dumbbell'
  | 'kettlebell'
  | 'cable-handle'
  | 'ab-wheel'
  | 'dip-belt-plate';

export interface JointPose {
  ankle: [number, number];
  knee: [number, number];
  hip: [number, number];
  shoulder: [number, number];
  elbow: [number, number];
  wrist: [number, number];
  head: [number, number];
  jointAngleDeg: number;
  jointLabel: string;
  barPos: [number, number];
  support: SupportApparatus;
  load: LoadApparatus;
  cableOrigin?: [number, number];
  beltPos?: [number, number];
  rearKnee?: [number, number];
  rearFoot?: [number, number];
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function computeDepthFactor(progress: number): number {
  // 0.0–0.16 setup, 0.16–0.54 eccentric to 1, 0.54–0.68 hold at 1, 0.68–1.0 concentric back to 0
  if (progress <= 0.16) return 0;
  if (progress <= 0.54) return easeInOut((progress - 0.16) / 0.38);
  if (progress <= 0.68) return 1;
  return 1 - easeInOut((progress - 0.68) / 0.32);
}

function loadFromEquipment(equipment: EquipmentType): LoadApparatus {
  switch (equipment) {
    case 'Barbell':
      return 'barbell';
    case 'Dumbbell':
      return 'dumbbell';
    case 'Kettlebell':
      return 'kettlebell';
    case 'Cable':
      return 'cable-handle';
    case 'Bodyweight':
    case 'Machine':
    default:
      return 'none';
  }
}

export function getPose(exercise: Exercise, progress: number): JointPose {
  const d = computeDepthFactor(progress);

  switch (exercise.slug) {
    case 'push-up': {
      const ankle: [number, number] = [74, 224];
      const knee: [number, number] = [lerp(116, 118, d), lerp(206, 216, d)];
      const hip: [number, number] = [lerp(160, 162, d), lerp(186, 206, d)];
      const shoulder: [number, number] = [lerp(228, 230, d), lerp(158, 194, d)];
      const elbow: [number, number] = [lerp(230, 204, d), lerp(191, 204, d)];
      const wrist: [number, number] = [232, 224];
      const head: [number, number] = [lerp(250, 254, d), lerp(148, 190, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 88, d)),
        jointLabel: 'Elbow flexion',
        barPos: shoulder,
        support: 'none',
        load: 'none',
      };
    }

    case 'weighted-dip': {
      const wrist: [number, number] = [176, 132];
      const shoulder: [number, number] = [lerp(182, 192, d), lerp(68, 114, d)];
      const elbow: [number, number] = [lerp(178, 162, d), lerp(100, 104, d)];
      const head: [number, number] = [lerp(192, 208, d), lerp(48, 98, d)];
      const hip: [number, number] = [lerp(168, 162, d), lerp(126, 166, d)];
      const knee: [number, number] = [lerp(176, 172, d), lerp(170, 206, d)];
      const ankle: [number, number] = [lerp(152, 148, d), lerp(202, 220, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 86, d)),
        jointLabel: 'Elbow flexion',
        barPos: wrist,
        beltPos: [hip[0] - 2, hip[1] + 22],
        support: 'dip-bars',
        load: 'dip-belt-plate',
      };
    }

    case 'goblet-squat': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(178, 214, d), lerp(168, 174, d)];
      const hip: [number, number] = [lerp(172, 146, d), lerp(116, 176, d)];
      const shoulder: [number, number] = [lerp(176, 180, d), lerp(56, 118, d)];
      const elbow: [number, number] = [lerp(184, 188, d), lerp(90, 152, d)];
      const wrist: [number, number] = [lerp(202, 206, d), lerp(74, 136, d)];
      const head: [number, number] = [lerp(180, 186, d), lerp(36, 98, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(176, 62, d)),
        jointLabel: 'Knee angle',
        barPos: [wrist[0] + 4, wrist[1] + 4],
        support: 'none',
        load: 'kettlebell',
      };
    }

    case 'bulgarian-split-squat': {
      const ankle: [number, number] = [212, 224];
      const knee: [number, number] = [lerp(210, 224, d), lerp(168, 174, d)];
      const hip: [number, number] = [lerp(182, 172, d), lerp(118, 172, d)];
      const shoulder: [number, number] = [lerp(188, 190, d), lerp(58, 114, d)];
      const elbow: [number, number] = [lerp(188, 189, d), lerp(96, 152, d)];
      const wrist: [number, number] = [lerp(188, 190, d), lerp(132, 188, d)];
      const head: [number, number] = [lerp(192, 198, d), lerp(38, 94, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(170, 88, d)),
        jointLabel: 'Front knee',
        barPos: wrist,
        support: 'rear-bench',
        load: 'dumbbell',
        rearKnee: [lerp(154, 148, d), lerp(168, 208, d)],
        rearFoot: [122, 174],
      };
    }

    case 'kettlebell-hinge-rdl': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(179, 177, d), lerp(168, 171, d)];
      const hip: [number, number] = [lerp(172, 126, d), lerp(116, 128, d)];
      const shoulder: [number, number] = [lerp(176, 198, d), lerp(56, 108, d)];
      const elbow: [number, number] = [lerp(178, 194, d), lerp(94, 146, d)];
      const wrist: [number, number] = [lerp(182, 190, d), lerp(128, 182, d)];
      const head: [number, number] = [lerp(180, 218, d), lerp(36, 98, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 74, d)),
        jointLabel: 'Hip hinge',
        barPos: [wrist[0], wrist[1] + 6],
        support: 'none',
        load: 'kettlebell',
      };
    }

    case 'conventional-deadlift': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(179, 192, d), lerp(168, 174, d)];
      const hip: [number, number] = [lerp(172, 126, d), lerp(116, 142, d)];
      const shoulder: [number, number] = [lerp(176, 194, d), lerp(56, 118, d)];
      const elbow: [number, number] = [lerp(178, 192, d), lerp(94, 162, d)];
      const wrist: [number, number] = [lerp(182, 190, d), lerp(128, 210, d)];
      const head: [number, number] = [lerp(180, 214, d), lerp(36, 104, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 70, d)),
        jointLabel: 'Hip hinge',
        barPos: wrist,
        support: 'none',
        load: 'barbell',
      };
    }

    case 'lat-pulldown': {
      const ankle: [number, number] = [204, 224];
      const knee: [number, number] = [202, 178];
      const hip: [number, number] = [164, 176];
      const shoulder: [number, number] = [lerp(168, 158, d), lerp(114, 118, d)];
      const head: [number, number] = [lerp(170, 156, d), lerp(94, 98, d)];
      const wrist: [number, number] = [lerp(184, 180, d), lerp(44, 116, d)];
      const elbow: [number, number] = [lerp(178, 160, d), lerp(78, 146, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 54, d)),
        jointLabel: 'Lat pull angle',
        barPos: wrist,
        cableOrigin: [184, 24],
        support: 'cable-top-seat',
        load: 'cable-handle',
      };
    }

    case 'weighted-pull-up': {
      const wrist: [number, number] = [175, 32];
      const shiftY = lerp(0, -48, d);
      const shoulder: [number, number] = [175, 96 + shiftY];
      const elbow: [number, number] = [lerp(175, 198, d), lerp(64, 82, d)];
      const head: [number, number] = [180, 76 + shiftY];
      const hip: [number, number] = [172, 154 + shiftY];
      const knee: [number, number] = [176, 196 + shiftY];
      const ankle: [number, number] = [166, 224 + shiftY];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(175, 58, d)),
        jointLabel: 'Lat pull angle',
        barPos: wrist,
        beltPos: [hip[0] - 2, hip[1] + 22],
        support: 'pullbar',
        load: 'dip-belt-plate',
      };
    }

    case 'seated-cable-row': {
      const hip: [number, number] = [134, 174];
      const knee: [number, number] = [192, 172];
      const ankle: [number, number] = [246, 176];
      const shoulder: [number, number] = [lerp(144, 130, d), 114];
      const head: [number, number] = [lerp(146, 132, d), 94];
      const elbow: [number, number] = [lerp(182, 108, d), lerp(136, 150, d)];
      const wrist: [number, number] = [lerp(220, 150, d), lerp(150, 154, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(172, 82, d)),
        jointLabel: 'Row retraction',
        barPos: wrist,
        cableOrigin: [294, 152],
        support: 'cable-row-bench',
        load: 'cable-handle',
      };
    }

    case 'chest-supported-row': {
      const head: [number, number] = [104, 102];
      const shoulder: [number, number] = [122, 120];
      const hip: [number, number] = [168, 170];
      const knee: [number, number] = [204, 198];
      const ankle: [number, number] = [242, 224];
      const elbow: [number, number] = [lerp(124, 154, d), lerp(156, 116, d)];
      const wrist: [number, number] = [lerp(126, 146, d), lerp(192, 150, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(172, 84, d)),
        jointLabel: 'Row retraction',
        barPos: wrist,
        support: 'incline-bench',
        load: 'dumbbell',
      };
    }

    case 'seated-dumbbell-press': {
      const ankle: [number, number] = [212, 224];
      const knee: [number, number] = [208, 174];
      const hip: [number, number] = [162, 172];
      const shoulder: [number, number] = [158, 110];
      const head: [number, number] = [162, 88];
      const wrist: [number, number] = [lerp(168, 162, d), lerp(108, 46, d)];
      const elbow: [number, number] = [lerp(172, 160, d), lerp(140, 78, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(82, 178, d)),
        jointLabel: 'Shoulder flexion',
        barPos: wrist,
        support: 'upright-bench',
        load: 'dumbbell',
      };
    }

    case 'cable-lateral-raise': {
      const ankle: [number, number] = [174, 224];
      const knee: [number, number] = [176, 168];
      const hip: [number, number] = [174, 118];
      const shoulder: [number, number] = [174, 64];
      const head: [number, number] = [176, 42];
      const elbow: [number, number] = [lerp(172, 212, d), lerp(98, 66, d)];
      const wrist: [number, number] = [lerp(166, 248, d), lerp(132, 62, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(14, 92, d)),
        jointLabel: 'Shoulder abduction',
        barPos: wrist,
        cableOrigin: [52, 134],
        support: 'cable-mid',
        load: 'cable-handle',
      };
    }

    case 'ab-wheel-rollout': {
      const ankle: [number, number] = [78, 214];
      const knee: [number, number] = [110, 222];
      const hip: [number, number] = [lerp(118, 162, d), lerp(162, 196, d)];
      const shoulder: [number, number] = [lerp(158, 218, d), lerp(122, 176, d)];
      const elbow: [number, number] = [lerp(166, 252, d), lerp(166, 196, d)];
      const wrist: [number, number] = [lerp(174, 286, d), lerp(212, 214, d)];
      const head: [number, number] = [lerp(174, 238, d), lerp(108, 166, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(94, 170, d)),
        jointLabel: 'Lever extension',
        barPos: wrist,
        support: 'none',
        load: 'ab-wheel',
      };
    }

    case 'hanging-leg-raise': {
      const wrist: [number, number] = [174, 30];
      const elbow: [number, number] = [174, 60];
      const shoulder: [number, number] = [174, 90];
      const head: [number, number] = [178, 72];
      const hip: [number, number] = [lerp(172, 166, d), lerp(146, 140, d)];
      const knee: [number, number] = [lerp(174, 204, d), lerp(188, 122, d)];
      const ankle: [number, number] = [lerp(172, 238, d), lerp(224, 106, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(176, 56, d)),
        jointLabel: 'Hip flexion',
        barPos: wrist,
        support: 'pullbar',
        load: 'none',
      };
    }

    case 'cable-fly': {
      const ankle: [number, number] = [194, 224];
      const knee: [number, number] = [192, 170];
      const hip: [number, number] = [170, 120];
      const shoulder: [number, number] = [180, 66];
      const elbow: [number, number] = [lerp(146, 210, d), lerp(84, 92, d)];
      const wrist: [number, number] = [lerp(140, 242, d), lerp(62, 98, d)];
      const head: [number, number] = [188, 45];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(100, 80, d)),
        jointLabel: 'Shoulder flexion',
        barPos: wrist,
        rearKnee: [154, 174],
        rearFoot: [128, 224],
        cableOrigin: [52, 70],
        support: 'cable-mid',
        load: 'cable-handle',
      };
    }

    case 'one-arm-dumbbell-row': {
      const ankle: [number, number] = [88, 170];
      const knee: [number, number] = [130, 168];
      const hip: [number, number] = [134, 124];
      const shoulder: [number, number] = [194, 118];
      const elbow: [number, number] = [lerp(198, 162, d), lerp(152, 100, d)];
      const wrist: [number, number] = [lerp(200, 178, d), lerp(184, 134, d)];
      const head: [number, number] = [216, 112];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 78, d)),
        jointLabel: 'Row retraction',
        barPos: wrist,
        rearKnee: [162, 176],
        rearFoot: [158, 224],
        support: 'flat-bench',
        load: 'dumbbell',
      };
    }

    case 'inverted-row': {
      const ankle: [number, number] = [76, 222];
      const knee: [number, number] = [lerp(119, 118, d), lerp(208, 200, d)];
      const hip: [number, number] = [lerp(162, 159, d), lerp(195, 178, d)];
      const shoulder: [number, number] = [lerp(210, 202, d), lerp(180, 150, d)];
      const elbow: [number, number] = [lerp(211, 180, d), lerp(150, 160, d)];
      const wrist: [number, number] = [212, 120];
      const head: [number, number] = [lerp(232, 224, d), lerp(175, 142, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 70, d)),
        jointLabel: 'Row retraction',
        barPos: wrist,
        support: 'low-bar',
        load: 'none',
      };
    }

    case 'straight-arm-pulldown': {
      const ankle: [number, number] = [196, 224];
      const knee: [number, number] = [200, 170];
      const hip: [number, number] = [204, 120];
      const shoulder: [number, number] = [180, 70];
      const elbow: [number, number] = [lerp(150, 176, d), lerp(52, 104, d)];
      const wrist: [number, number] = [lerp(122, 178, d), lerp(38, 138, d)];
      const head: [number, number] = [168, 50];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(150, 14, d)),
        jointLabel: 'Shoulder flexion',
        barPos: wrist,
        cableOrigin: [52, 30],
        support: 'cable-mid',
        load: 'cable-handle',
      };
    }

    case 'face-pull': {
      const ankle: [number, number] = [188, 224];
      const knee: [number, number] = [186, 170];
      const hip: [number, number] = [184, 118];
      const shoulder: [number, number] = [188, 66];
      const elbow: [number, number] = [lerp(152, 216, d), lerp(68, 60, d)];
      const wrist: [number, number] = [lerp(118, 186, d), lerp(66, 46, d)];
      const head: [number, number] = [184, 44];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(172, 62, d)),
        jointLabel: 'Row retraction',
        barPos: wrist,
        cableOrigin: [52, 62],
        support: 'cable-mid',
        load: 'cable-handle',
      };
    }

    case 'barbell-shrug': {
      const ankle: [number, number] = [174, 224];
      const knee: [number, number] = [176, 168];
      const hip: [number, number] = [174, 116];
      const shoulder: [number, number] = [174, lerp(66, 52, d)];
      const elbow: [number, number] = [176, lerp(100, 86, d)];
      const wrist: [number, number] = [178, lerp(134, 120, d)];
      const head: [number, number] = [176, lerp(44, 34, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(4, 22, d)),
        jointLabel: 'Shoulder elevation',
        barPos: wrist,
        support: 'none',
        load: 'barbell',
      };
    }

    case 'dumbbell-lateral-raise': {
      const ankle: [number, number] = [174, 224];
      const knee: [number, number] = [176, 168];
      const hip: [number, number] = [174, 116];
      const shoulder: [number, number] = [174, 62];
      const elbow: [number, number] = [lerp(178, 212, d), lerp(98, 70, d)];
      const wrist: [number, number] = [lerp(182, 248, d), lerp(132, 68, d)];
      const head: [number, number] = [176, 40];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(10, 92, d)),
        jointLabel: 'Shoulder abduction',
        barPos: wrist,
        support: 'none',
        load: 'dumbbell',
      };
    }

    case 'reverse-dumbbell-fly': {
      const ankle: [number, number] = [160, 224];
      const knee: [number, number] = [170, 172];
      const hip: [number, number] = [138, 132];
      const shoulder: [number, number] = [196, 108];
      const elbow: [number, number] = [lerp(200, 170, d), lerp(142, 92, d)];
      const wrist: [number, number] = [lerp(204, 146, d), lerp(176, 82, d)];
      const head: [number, number] = [218, 100];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(80, 165, d)),
        jointLabel: 'Shoulder abduction',
        barPos: wrist,
        support: 'none',
        load: 'dumbbell',
      };
    }

    case 'barbell-curl': {
      const ankle: [number, number] = [174, 224];
      const knee: [number, number] = [176, 168];
      const hip: [number, number] = [174, 116];
      const shoulder: [number, number] = [174, 62];
      const elbow: [number, number] = [176, 100];
      const wrist: [number, number] = [lerp(182, 202, d), lerp(134, 78, d)];
      const head: [number, number] = [176, 40];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(172, 42, d)),
        jointLabel: 'Elbow curl',
        barPos: wrist,
        support: 'none',
        load: 'barbell',
      };
    }

    case 'hammer-curl': {
      const ankle: [number, number] = [174, 224];
      const knee: [number, number] = [176, 168];
      const hip: [number, number] = [174, 116];
      const shoulder: [number, number] = [174, 62];
      const elbow: [number, number] = [175, 100];
      const wrist: [number, number] = [lerp(178, 198, d), lerp(134, 76, d)];
      const head: [number, number] = [176, 40];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(172, 42, d)),
        jointLabel: 'Elbow curl',
        barPos: wrist,
        support: 'none',
        load: 'dumbbell',
      };
    }

    case 'cable-triceps-pushdown': {
      const ankle: [number, number] = [188, 224];
      const knee: [number, number] = [186, 170];
      const hip: [number, number] = [184, 118];
      const shoulder: [number, number] = [176, 66];
      const elbow: [number, number] = [172, 100];
      const wrist: [number, number] = [lerp(146, 162, d), lerp(84, 132, d)];
      const head: [number, number] = [170, 45];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(62, 176, d)),
        jointLabel: 'Triceps extension',
        barPos: wrist,
        cableOrigin: [52, 30],
        support: 'cable-mid',
        load: 'cable-handle',
      };
    }

    case 'skull-crusher': {
      const ankle: [number, number] = [242, 224];
      const knee: [number, number] = [232, 170];
      const hip: [number, number] = [182, 166];
      const shoulder: [number, number] = [118, 162];
      const elbow: [number, number] = [108, 128];
      const wrist: [number, number] = [lerp(100, 76, d), lerp(94, 138, d)];
      const head: [number, number] = [92, 158];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 58, d)),
        jointLabel: 'Elbow flexion',
        barPos: wrist,
        support: 'flat-bench',
        load: 'barbell',
      };
    }

    case 'front-squat': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(178, 214, d), lerp(168, 174, d)];
      const hip: [number, number] = [lerp(172, 148, d), lerp(116, 178, d)];
      const shoulder: [number, number] = [lerp(176, 172, d), lerp(56, 118, d)];
      const elbow: [number, number] = [lerp(208, 204, d), lerp(66, 128, d)];
      const wrist: [number, number] = [lerp(188, 184, d), lerp(52, 114, d)];
      const head: [number, number] = [lerp(178, 176, d), lerp(34, 96, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(176, 58, d)),
        jointLabel: 'Knee angle',
        barPos: [shoulder[0] + 12, shoulder[1] + 1],
        support: 'none',
        load: 'barbell',
      };
    }

    case 'leg-press': {
      const ankle: [number, number] = [lerp(246, 206, d), lerp(118, 146, d)];
      const knee: [number, number] = [lerp(204, 166, d), lerp(148, 130, d)];
      const hip: [number, number] = [146, 188];
      const shoulder: [number, number] = [100, 144];
      const elbow: [number, number] = [116, 176];
      const wrist: [number, number] = [144, 182];
      const head: [number, number] = [84, 126];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(166, 80, d)),
        jointLabel: 'Knee angle',
        barPos: wrist,
        support: 'leg-press',
        load: 'none',
      };
    }

    case 'leg-extension': {
      const ankle: [number, number] = [lerp(206, 256, d), lerp(212, 160, d)];
      const knee: [number, number] = [204, 164];
      const hip: [number, number] = [154, 166];
      const shoulder: [number, number] = [144, 108];
      const elbow: [number, number] = [150, 140];
      const wrist: [number, number] = [166, 168];
      const head: [number, number] = [146, 86];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(88, 174, d)),
        jointLabel: 'Knee angle',
        barPos: wrist,
        support: 'leg-extension-machine',
        load: 'none',
      };
    }

    case 'walking-lunge': {
      const ankle: [number, number] = [212, 224];
      const knee: [number, number] = [lerp(204, 218, d), lerp(170, 176, d)];
      const hip: [number, number] = [lerp(174, 168, d), lerp(118, 170, d)];
      const shoulder: [number, number] = [lerp(178, 180, d), lerp(60, 112, d)];
      const elbow: [number, number] = [lerp(178, 180, d), lerp(96, 148, d)];
      const wrist: [number, number] = [lerp(178, 180, d), lerp(130, 182, d)];
      const head: [number, number] = [lerp(182, 186, d), lerp(39, 91, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(168, 90, d)),
        jointLabel: 'Front knee',
        barPos: wrist,
        rearKnee: [lerp(152, 138, d), lerp(170, 214, d)],
        rearFoot: [lerp(130, 96, d), 224],
        support: 'none',
        load: 'dumbbell',
      };
    }

    case 'barbell-hip-thrust': {
      const ankle: [number, number] = [224, 224];
      const knee: [number, number] = [lerp(208, 222, d), 170];
      const hip: [number, number] = [lerp(166, 176, d), lerp(208, 170, d)];
      const shoulder: [number, number] = [lerp(126, 122, d), lerp(172, 170, d)];
      const elbow: [number, number] = [150, lerp(190, 180, d)];
      const wrist: [number, number] = [lerp(166, 174, d), lerp(196, 162, d)];
      const head: [number, number] = [lerp(106, 100, d), lerp(154, 166, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(112, 178, d)),
        jointLabel: 'Hip hinge',
        barPos: [hip[0], hip[1] - 10],
        support: 'rear-bench',
        load: 'barbell',
      };
    }

    case 'lying-leg-curl': {
      const ankle: [number, number] = [lerp(260, 196, d), lerp(164, 118, d)];
      const knee: [number, number] = [214, 162];
      const hip: [number, number] = [166, 160];
      const shoulder: [number, number] = [110, 158];
      const elbow: [number, number] = [104, 188];
      const wrist: [number, number] = [120, 190];
      const head: [number, number] = [86, 150];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 55, d)),
        jointLabel: 'Knee flexion',
        barPos: wrist,
        support: 'leg-curl-machine',
        load: 'none',
      };
    }

    case 'sumo-deadlift': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(178, 206, d), lerp(168, 178, d)];
      const hip: [number, number] = [lerp(172, 148, d), lerp(116, 162, d)];
      const shoulder: [number, number] = [lerp(176, 194, d), lerp(56, 112, d)];
      const elbow: [number, number] = [lerp(178, 192, d), lerp(94, 156, d)];
      const wrist: [number, number] = [lerp(182, 190, d), lerp(128, 206, d)];
      const head: [number, number] = [lerp(180, 210, d), lerp(36, 96, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 82, d)),
        jointLabel: 'Hip hinge',
        barPos: wrist,
        support: 'none',
        load: 'barbell',
      };
    }

    case 'kettlebell-swing': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(178, 186, d), lerp(168, 172, d)];
      const hip: [number, number] = [lerp(172, 134, d), lerp(118, 134, d)];
      const shoulder: [number, number] = [lerp(170, 200, d), lerp(62, 110, d)];
      const elbow: [number, number] = [lerp(204, 178, d), lerp(70, 138, d)];
      const wrist: [number, number] = [lerp(238, 148, d), lerp(74, 162, d)];
      const head: [number, number] = [lerp(172, 220, d), lerp(40, 100, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(176, 78, d)),
        jointLabel: 'Hip hinge',
        barPos: wrist,
        support: 'none',
        load: 'kettlebell',
      };
    }

    case 'back-extension': {
      const ankle: [number, number] = [100, 214];
      const knee: [number, number] = [132, 186];
      const hip: [number, number] = [168, 154];
      const shoulder: [number, number] = [lerp(210, 202, d), lerp(116, 200, d)];
      const elbow: [number, number] = [lerp(200, 178, d), lerp(142, 192, d)];
      const wrist: [number, number] = [lerp(220, 200, d), lerp(134, 178, d)];
      const head: [number, number] = [lerp(226, 214, d), lerp(100, 218, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(176, 90, d)),
        jointLabel: 'Hip hinge',
        barPos: wrist,
        support: 'hyper-bench',
        load: 'none',
      };
    }

    case 'seated-calf-raise': {
      const ankle: [number, number] = [212, lerp(214, 198, d)];
      const knee: [number, number] = [208, lerp(172, 158, d)];
      const hip: [number, number] = [160, 172];
      const shoulder: [number, number] = [156, 112];
      const elbow: [number, number] = [174, lerp(142, 136, d)];
      const wrist: [number, number] = [196, lerp(160, 148, d)];
      const head: [number, number] = [158, 90];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(72, 132, d)),
        jointLabel: 'Plantarflexion',
        barPos: wrist,
        support: 'seated-calf-machine',
        load: 'none',
      };
    }

    case 'front-plank': {
      const ankle: [number, number] = [78, 220];
      const knee: [number, number] = [122, lerp(208, 206, d)];
      const hip: [number, number] = [166, lerp(199, 194, d)];
      const shoulder: [number, number] = [222, lerp(186, 183, d)];
      const elbow: [number, number] = [224, 220];
      const wrist: [number, number] = [256, 220];
      const head: [number, number] = [246, lerp(178, 175, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(172, 178, d)),
        jointLabel: 'Hip hinge',
        barPos: wrist,
        support: 'none',
        load: 'none',
      };
    }

    case 'side-plank': {
      const ankle: [number, number] = [80, 222];
      const knee: [number, number] = [122, lerp(207, 200, d)];
      const hip: [number, number] = [164, lerp(198, 184, d)];
      const shoulder: [number, number] = [216, lerp(168, 164, d)];
      const elbow: [number, number] = [222, 218];
      const wrist: [number, number] = [252, 220];
      const head: [number, number] = [236, lerp(154, 150, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(166, 180, d)),
        jointLabel: 'Hip hinge',
        barPos: wrist,
        support: 'none',
        load: 'none',
      };
    }

    case 'cable-crunch': {
      const ankle: [number, number] = [226, 218];
      const knee: [number, number] = [184, 222];
      const hip: [number, number] = [194, 170];
      const shoulder: [number, number] = [lerp(178, 146, d), lerp(116, 170, d)];
      const elbow: [number, number] = [lerp(154, 130, d), lerp(128, 200, d)];
      const wrist: [number, number] = [lerp(158, 118, d), lerp(100, 176, d)];
      const head: [number, number] = [lerp(172, 126, d), lerp(94, 164, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(150, 62, d)),
        jointLabel: 'Hip flexion',
        barPos: wrist,
        cableOrigin: [52, 40],
        support: 'cable-mid',
        load: 'cable-handle',
      };
    }

    default:
      break;
  }

  const equipmentLoad = loadFromEquipment(exercise.equipment);

  switch (exercise.movementPattern) {
    case 'squat': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(178, 212, d), lerp(168, 174, d)];
      const hip: [number, number] = [lerp(172, 144, d), lerp(116, 176, d)];
      const shoulder: [number, number] = [lerp(176, 174, d), lerp(56, 118, d)];
      const elbow: [number, number] = [lerp(168, 162, d), lerp(84, 144, d)];
      const wrist: [number, number] = [lerp(173, 171, d), lerp(58, 120, d)];
      const head: [number, number] = [lerp(180, 184, d), lerp(36, 98, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(176, 62, d)),
        jointLabel: 'Knee angle',
        barPos: [shoulder[0] - 4, shoulder[1] - 4],
        support: 'none',
        load: equipmentLoad,
      };
    }

    case 'lunge': {
      const ankle: [number, number] = [202, 224];
      const knee: [number, number] = [lerp(200, 214, d), lerp(168, 174, d)];
      const hip: [number, number] = [lerp(172, 162, d), lerp(118, 172, d)];
      const shoulder: [number, number] = [lerp(178, 180, d), lerp(58, 114, d)];
      const elbow: [number, number] = [lerp(178, 179, d), lerp(96, 152, d)];
      const wrist: [number, number] = [lerp(178, 180, d), lerp(132, 188, d)];
      const head: [number, number] = [lerp(182, 188, d), lerp(38, 94, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(170, 88, d)),
        jointLabel: 'Front knee',
        barPos: wrist,
        support: 'none',
        load: equipmentLoad,
      };
    }

    case 'hinge': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [lerp(179, 177, d), lerp(168, 171, d)];
      const hip: [number, number] = [lerp(172, 126, d), lerp(116, 128, d)];
      const shoulder: [number, number] = [lerp(176, 198, d), lerp(56, 108, d)];
      const elbow: [number, number] = [lerp(178, 194, d), lerp(94, 146, d)];
      const wrist: [number, number] = [lerp(182, 190, d), lerp(128, 182, d)];
      const head: [number, number] = [lerp(180, 218, d), lerp(36, 98, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 74, d)),
        jointLabel: 'Hip hinge',
        barPos: wrist,
        support: 'none',
        load: equipmentLoad,
      };
    }

    case 'horizontal-push': {
      const ankle: [number, number] = [242, 224];
      const knee: [number, number] = [232, 170];
      const hip: [number, number] = [182, 166];
      const shoulder: [number, number] = [118, 162];
      const wrist: [number, number] = [lerp(122, 134, d), lerp(82, 144, d)];
      const elbow: [number, number] = [lerp(120, 128, d), lerp(122, 180, d)];
      const head: [number, number] = [92, 158];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(175, 86, d)),
        jointLabel: 'Elbow flexion',
        barPos: wrist,
        support: 'flat-bench',
        load: equipmentLoad,
      };
    }

    case 'incline-push': {
      const ankle: [number, number] = [240, 224];
      const knee: [number, number] = [224, 178];
      const hip: [number, number] = [174, 176];
      const shoulder: [number, number] = [128, 134];
      const wrist: [number, number] = [lerp(132, 142, d), lerp(64, 118, d)];
      const elbow: [number, number] = [lerp(130, 120, d), lerp(98, 152, d)];
      const head: [number, number] = [110, 118];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 88, d)),
        jointLabel: 'Press angle',
        barPos: wrist,
        support: 'incline-bench',
        load: equipmentLoad,
      };
    }

    case 'vertical-push': {
      const ankle: [number, number] = [175, 224];
      const knee: [number, number] = [176, 168];
      const hip: [number, number] = [174, 116];
      const shoulder: [number, number] = [174, 62];
      const wrist: [number, number] = [lerp(182, 176, d), lerp(64, 16, d)];
      const elbow: [number, number] = [lerp(188, 176, d), lerp(94, 40, d)];
      const head: [number, number] = [lerp(176, 180, d), 42];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(82, 178, d)),
        jointLabel: 'Shoulder flexion',
        barPos: wrist,
        support: 'none',
        load: equipmentLoad,
      };
    }

    case 'vertical-pull': {
      const wrist: [number, number] = [175, 32];
      const shiftY = lerp(0, -48, d);
      const shoulder: [number, number] = [175, 96 + shiftY];
      const elbow: [number, number] = [lerp(175, 198, d), lerp(64, 82, d)];
      const head: [number, number] = [180, 76 + shiftY];
      const hip: [number, number] = [172, 154 + shiftY];
      const knee: [number, number] = [176, 196 + shiftY];
      const ankle: [number, number] = [166, 224 + shiftY];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(175, 58, d)),
        jointLabel: 'Lat pull angle',
        barPos: wrist,
        support: 'pullbar',
        load: 'none',
      };
    }

    case 'horizontal-pull': {
      const ankle: [number, number] = [160, 224];
      const knee: [number, number] = [166, 170];
      const hip: [number, number] = [146, 122];
      const shoulder: [number, number] = [198, 92];
      const elbow: [number, number] = [lerp(202, 164, d), lerp(130, 88, d)];
      const wrist: [number, number] = [lerp(206, 182, d), lerp(168, 120, d)];
      const head: [number, number] = [218, 78];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(174, 84, d)),
        jointLabel: 'Row retraction',
        barPos: wrist,
        support: 'none',
        load: equipmentLoad,
      };
    }

    case 'curl': {
      const ankle: [number, number] = [194, 224];
      const knee: [number, number] = [192, 174];
      const hip: [number, number] = [160, 172];
      const shoulder: [number, number] = [132, 118];
      const elbow: [number, number] = [132, 158];
      const wrist: [number, number] = [lerp(136, 166, d), lerp(196, 134, d)];
      const head: [number, number] = [120, 96];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(172, 46, d)),
        jointLabel: 'Elbow curl',
        barPos: wrist,
        support: 'incline-bench',
        load: equipmentLoad,
      };
    }

    case 'extension': {
      const ankle: [number, number] = [168, 224];
      const knee: [number, number] = [174, 170];
      const hip: [number, number] = [168, 118];
      const shoulder: [number, number] = [180, 64];
      const elbow: [number, number] = [188, 36];
      const wrist: [number, number] = [lerp(160, 222, d), lerp(52, 22, d)];
      const head: [number, number] = [190, 48];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(54, 176, d)),
        jointLabel: 'Triceps extension',
        barPos: wrist,
        cableOrigin: [52, 146],
        support: 'cable-mid',
        load: equipmentLoad,
      };
    }

    case 'calf': {
      const lift = lerp(0, -18, d);
      const ankle: [number, number] = [175, 214 + lift];
      const knee: [number, number] = [175, 160 + lift];
      const hip: [number, number] = [174, 108 + lift];
      const shoulder: [number, number] = [174, 52 + lift];
      const elbow: [number, number] = [174, 88 + lift];
      const wrist: [number, number] = [174, 122 + lift];
      const head: [number, number] = [176, 30 + lift];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(72, 134, d)),
        jointLabel: 'Plantarflexion',
        barPos: [shoulder[0], shoulder[1] - 6],
        support: exercise.equipment === 'Machine' ? 'calf-machine' : 'none',
        load: exercise.equipment === 'Machine' ? 'none' : equipmentLoad,
      };
    }

    case 'core':
    default: {
      const shoulder: [number, number] = [118, 206];
      const hip: [number, number] = [178, 206];
      const head: [number, number] = [94, 202];
      const knee: [number, number] = [lerp(184, 222, d), lerp(164, 198, d)];
      const ankle: [number, number] = [lerp(222, 260, d), lerp(162, 200, d)];
      const elbow: [number, number] = [lerp(118, 86, d), lerp(168, 190, d)];
      const wrist: [number, number] = [lerp(118, 56, d), lerp(136, 186, d)];
      return {
        ankle,
        knee,
        hip,
        shoulder,
        elbow,
        wrist,
        head,
        jointAngleDeg: Math.round(lerp(92, 168, d)),
        jointLabel: 'Lever extension',
        barPos: wrist,
        support: 'none',
        load: equipmentLoad,
      };
    }
  }
}
