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
  | 'calf-machine';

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
