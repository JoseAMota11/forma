import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import type { EquipmentType, Exercise } from '../data/exercises';
import { UI_COPY } from '../i18n/translations';
import { useTrainingStore } from '../store/useTrainingStore';

interface BiomechanicsVisualizerProps {
  exercise: Exercise;
}

type SupportApparatus =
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

type LoadApparatus =
  | 'none'
  | 'barbell'
  | 'dumbbell'
  | 'kettlebell'
  | 'cable-handle'
  | 'ab-wheel'
  | 'dip-belt-plate';

interface JointPose {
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

function computeDepthFactor(progress: number): number {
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

function getPose(exercise: Exercise, progress: number): JointPose {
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

export const BiomechanicsVisualizer: React.FC<BiomechanicsVisualizerProps> = ({ exercise }) => {
  const language = useTrainingStore((s) => s.language);
  const t = UI_COPY[language].visualizer;

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const [isPlaying, setIsPlaying] = useState(!prefersReducedMotion);
  const [speed, setSpeed] = useState<number>(1);
  const [progress, setProgress] = useState<number>(prefersReducedMotion ? 0.56 : 0);
  const [perspective3D, setPerspective3D] = useState<boolean>(true);
  const lastFrameRef = useRef<number | null>(null);

  useEffect(() => {
    setProgress(prefersReducedMotion ? 0.56 : 0);
    setIsPlaying(!prefersReducedMotion);
  }, [exercise.slug, prefersReducedMotion]);

  useEffect(() => {
    if (!isPlaying) {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const cycleMs = 3800;

    const tick = (now: number) => {
      if (lastFrameRef.current !== null) {
        const dt = now - lastFrameRef.current;
        setProgress((prev) => (prev + (dt * speed) / cycleMs) % 1);
      }
      lastFrameRef.current = now;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, speed]);

  const pose = getPose(exercise, progress);
  const activePhase =
    exercise.phases.find((p) => progress >= p.range[0] && progress <= p.range[1]) ??
    exercise.phases[0];

  // Depth offset for 3/4 Isometric 3D view
  const dx = perspective3D ? -14 : 0;
  const dy = perspective3D ? -7 : 0;
  const tensionAlpha = 0.35 + computeDepthFactor(progress) * 0.6;

  return (
    <div className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] bg-[#0D1117] text-[#F2F4F7] overflow-hidden">
      {/* Stage Top Bar — Fixed Single-Line Height */}
      <div className="h-11 flex items-center justify-between gap-3 border-b border-white/[0.07] px-4 text-xs">
        <div className="min-w-0 flex-1 flex items-center gap-2 overflow-hidden">
          <span className="font-medium text-white truncate">{activePhase.name}</span>
          <span className="text-slate-600 shrink-0" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-[#F95738] truncate">
            {activePhase.angleNote}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPerspective3D((v) => !v)}
          className={`inline-flex items-center justify-center gap-1.5 min-w-[114px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            perspective3D
              ? 'bg-[#F95738]/20 text-[#FF866B]'
              : 'bg-white/[0.06] text-slate-300 hover:text-white'
          }`}
        >
          <Box className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {perspective3D ? t.view3D : t.view2D}
        </button>
      </div>

      {/* Kinematic Stage Canvas */}
      <div className="relative px-3 py-2">
        <svg
          viewBox="0 0 340 250"
          className="w-full h-[220px] sm:h-[250px] select-none"
          role="img"
          aria-label={`${t.stageAriaPrefix} ${exercise.name}`}
        >
          {/* Perspective Floor Grid */}
          {perspective3D ? (
            <g className="stroke-white/[0.07]" strokeWidth="1">
              <polygon points="48,228 298,228 326,246 20,246" fill="rgba(255,255,255,0.02)" />
              <line x1="90" y1="228" x2="72" y2="246" />
              <line x1="145" y1="228" x2="140" y2="246" />
              <line x1="200" y1="228" x2="208" y2="246" />
              <line x1="255" y1="228" x2="274" y2="246" />
              <line x1="34" y1="237" x2="312" y2="237" />
            </g>
          ) : (
            <line x1="24" y1="228" x2="316" y2="228" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
          )}

          {/* Reference Vertical Load Line */}
          <line
            x1={pose.barPos[0]}
            y1="16"
            x2={pose.barPos[0]}
            y2="228"
            stroke="#F95738"
            strokeOpacity="0.22"
            strokeDasharray="3 4"
            strokeWidth="1"
          />

          {/* Support / Station Rendering */}
          {pose.support === 'flat-bench' && (
            <g stroke="#475569" strokeWidth="5" strokeLinecap="round">
              <line x1="96" y1="172" x2="204" y2="172" />
              <line x1="112" y1="174" x2="112" y2="226" strokeWidth="4" />
              <line x1="190" y1="174" x2="190" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.support === 'incline-bench' && (
            <g stroke="#475569" strokeWidth="5" strokeLinecap="round">
              <line x1="116" y1="126" x2="168" y2="184" />
              <line x1="168" y1="184" x2="206" y2="184" />
              <line x1="142" y1="158" x2="142" y2="226" strokeWidth="4" />
              <line x1="194" y1="186" x2="194" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.support === 'upright-bench' && (
            <g stroke="#475569" strokeWidth="5" strokeLinecap="round">
              <line x1="146" y1="100" x2="152" y2="180" />
              <line x1="152" y1="180" x2="198" y2="180" />
              <line x1="156" y1="182" x2="156" y2="226" strokeWidth="4" />
              <line x1="192" y1="182" x2="192" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.support === 'rear-bench' && (
            <g stroke="#475569" strokeWidth="5" strokeLinecap="round">
              <line x1="94" y1="180" x2="136" y2="180" />
              <line x1="102" y1="182" x2="102" y2="226" strokeWidth="4" />
              <line x1="128" y1="182" x2="128" y2="226" strokeWidth="4" />
            </g>
          )}
          {pose.support === 'pullbar' && (
            <g stroke="#64748B" strokeWidth="3.5" strokeLinecap="round">
              <line x1="118" y1="28" x2="232" y2="28" />
              <line x1="126" y1="28" x2="126" y2="226" strokeWidth="2" strokeOpacity="0.35" />
              <line x1="224" y1="28" x2="224" y2="226" strokeWidth="2" strokeOpacity="0.35" />
            </g>
          )}
          {pose.support === 'dip-bars' && (
            <g stroke="#64748B" strokeWidth="4" strokeLinecap="round">
              {perspective3D && (
                <line
                  x1={142 + dx}
                  y1={132 + dy}
                  x2={212 + dx}
                  y2={132 + dy}
                  strokeOpacity="0.55"
                />
              )}
              <line x1="142" y1="132" x2="212" y2="132" />
              <line x1="150" y1="134" x2="150" y2="226" strokeWidth="3" strokeOpacity="0.55" />
              <line x1="204" y1="134" x2="204" y2="226" strokeWidth="3" strokeOpacity="0.55" />
            </g>
          )}
          {pose.support === 'cable-top-seat' && (
            <g>
              {/* Overhead Pulley Frame & Stack */}
              <g stroke="#475569" strokeWidth="3.5" strokeLinecap="round">
                <line x1="148" y1="22" x2="246" y2="22" />
                <line x1="246" y1="22" x2="246" y2="226" strokeOpacity="0.65" />
                {/* Seat & Knee Pad */}
                <line x1="146" y1="184" x2="196" y2="184" strokeWidth="5" />
                <line x1="170" y1="186" x2="170" y2="226" strokeWidth="4" />
                <line x1="194" y1="168" x2="214" y2="168" stroke="#64748B" strokeWidth="4.5" />
              </g>
              <circle cx="184" cy="24" r="5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
              <line
                x1={pose.cableOrigin?.[0] ?? 184}
                y1={pose.cableOrigin?.[1] ?? 24}
                x2={pose.wrist[0]}
                y2={pose.wrist[1]}
                stroke="#94A3B8"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            </g>
          )}
          {pose.support === 'cable-row-bench' && (
            <g>
              {/* Low-Row Bench, Footplate & Cable Column */}
              <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
                <line x1="108" y1="182" x2="200" y2="182" strokeWidth="5" />
                <line x1="126" y1="184" x2="126" y2="226" />
                <line x1="188" y1="184" x2="188" y2="226" />
                <line x1="248" y1="164" x2="256" y2="202" stroke="#64748B" strokeWidth="4.5" />
                <line x1="296" y1="92" x2="296" y2="226" strokeOpacity="0.7" />
              </g>
              <circle cx="294" cy="152" r="5" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.8" />
              <line
                x1={pose.cableOrigin?.[0] ?? 294}
                y1={pose.cableOrigin?.[1] ?? 152}
                x2={pose.wrist[0]}
                y2={pose.wrist[1]}
                stroke="#94A3B8"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            </g>
          )}
          {pose.support === 'cable-mid' && (
            <g>
              <line
                x1="46"
                y1="52"
                x2="46"
                y2="226"
                stroke="#475569"
                strokeWidth="4"
                strokeLinecap="round"
                strokeOpacity="0.7"
              />
              <circle
                cx={pose.cableOrigin?.[0] ?? 52}
                cy={pose.cableOrigin?.[1] ?? 146}
                r="5"
                fill="#1E293B"
                stroke="#94A3B8"
                strokeWidth="1.8"
              />
              <line
                x1={pose.cableOrigin?.[0] ?? 52}
                y1={pose.cableOrigin?.[1] ?? 146}
                x2={pose.wrist[0]}
                y2={pose.wrist[1]}
                stroke="#94A3B8"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            </g>
          )}
          {pose.support === 'calf-machine' && (
            <g>
              {/* Elevated Calf Block */}
              <rect
                x="162"
                y="214"
                width="28"
                height="13"
                rx="2"
                fill="#1E293B"
                stroke="#64748B"
                strokeWidth="1.8"
              />
              {/* Standing Calf Machine Frame & Pivoting Shoulder Yoke */}
              <g stroke="#475569" strokeWidth="4" strokeLinecap="round">
                <line x1="126" y1="38" x2="126" y2="226" />
                <line x1="126" y1={pose.shoulder[1] - 8} x2={pose.shoulder[0] + 8} y2={pose.shoulder[1] - 8} />
              </g>
              <rect
                x={pose.shoulder[0] - 11}
                y={pose.shoulder[1] - 13}
                width="22"
                height="9"
                rx="3"
                fill="#161C24"
                stroke="#F95738"
                strokeWidth="1.8"
              />
            </g>
          )}

          {/* Far-Side Limb Pair (3D Isometric Depth Layer) */}
          {(perspective3D || (pose.rearKnee && pose.rearFoot)) && (
            <g
              stroke="#334155"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.72"
            >
              {pose.rearKnee && pose.rearFoot ? (
                <polyline
                  points={`${pose.rearFoot[0]},${pose.rearFoot[1]} ${pose.rearKnee[0]},${pose.rearKnee[1]} ${pose.hip[0] + dx * 0.4},${pose.hip[1] + dy * 0.4}`}
                />
              ) : (
                <polyline
                  points={`${pose.ankle[0] + dx},${pose.ankle[1] + dy} ${pose.knee[0] + dx},${pose.knee[1] + dy} ${pose.hip[0] + dx},${pose.hip[1] + dy}`}
                />
              )}
              {perspective3D && (
                <polyline
                  points={`${pose.shoulder[0] + dx},${pose.shoulder[1] + dy} ${pose.elbow[0] + dx},${pose.elbow[1] + dy} ${pose.wrist[0] + dx},${pose.wrist[1] + dy}`}
                />
              )}
            </g>
          )}

          {/* Primary Articulated Skeleton */}
          <g stroke="#CBD5E1" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none">
            {/* Leg */}
            <polyline
              points={`${pose.ankle[0]},${pose.ankle[1]} ${pose.knee[0]},${pose.knee[1]} ${pose.hip[0]},${pose.hip[1]}`}
            />
            {/* Spine / Torso */}
            <line
              x1={pose.hip[0]}
              y1={pose.hip[1]}
              x2={pose.shoulder[0]}
              y2={pose.shoulder[1]}
              strokeWidth="11"
              stroke="#E2E8F0"
            />
            {/* Arm */}
            <polyline
              points={`${pose.shoulder[0]},${pose.shoulder[1]} ${pose.elbow[0]},${pose.elbow[1]} ${pose.wrist[0]},${pose.wrist[1]}`}
            />
          </g>

          {/* Active Biomechanical Tension Overlay */}
          <g
            stroke="#F95738"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeOpacity={tensionAlpha}
            fill="none"
          >
            {(exercise.movementPattern === 'squat' || exercise.movementPattern === 'lunge') && (
              <line x1={pose.hip[0] + 3} y1={pose.hip[1]} x2={pose.knee[0] + 3} y2={pose.knee[1]} />
            )}
            {exercise.movementPattern === 'hinge' && (
              <polyline
                points={`${pose.shoulder[0] - 4},${pose.shoulder[1]} ${pose.hip[0] - 4},${pose.hip[1]} ${pose.knee[0] - 4},${pose.knee[1]}`}
              />
            )}
            {(exercise.movementPattern === 'horizontal-push' ||
              exercise.movementPattern === 'incline-push' ||
              exercise.movementPattern === 'vertical-push') && (
              <polyline
                points={`${pose.shoulder[0]},${pose.shoulder[1] - 4} ${pose.elbow[0]},${pose.elbow[1] - 3}`}
              />
            )}
            {(exercise.movementPattern === 'vertical-pull' ||
              exercise.movementPattern === 'horizontal-pull') && (
              <line x1={pose.shoulder[0] - 4} y1={pose.shoulder[1]} x2={pose.hip[0] - 4} y2={pose.hip[1]} />
            )}
            {(exercise.movementPattern === 'curl' || exercise.movementPattern === 'extension') && (
              <line x1={pose.shoulder[0] + 3} y1={pose.shoulder[1]} x2={pose.elbow[0] + 3} y2={pose.elbow[1]} />
            )}
            {exercise.movementPattern === 'core' && (
              <line x1={pose.shoulder[0]} y1={pose.shoulder[1] - 5} x2={pose.hip[0]} y2={pose.hip[1] - 5} />
            )}
            {exercise.movementPattern === 'calf' && (
              <line x1={pose.knee[0] - 4} y1={pose.knee[1]} x2={pose.ankle[0] - 4} y2={pose.ankle[1]} />
            )}
          </g>

          {/* Head */}
          <circle cx={pose.head[0]} cy={pose.head[1]} r="11" fill="#E2E8F0" />

          {/* Joint Pivot Markers */}
          {[pose.ankle, pose.knee, pose.hip, pose.shoulder, pose.elbow, pose.wrist].map(
            ([x, y], idx) => (
              <circle
                key={idx}
                cx={x}
                cy={y}
                r="3.2"
                fill="#0D1117"
                stroke="#F95738"
                strokeWidth="1.8"
              />
            )
          )}

          {/* Load Rendering */}
          {pose.load === 'barbell' && (
            <g>
              {perspective3D && (
                <line
                  x1={pose.barPos[0] + dx * 1.4}
                  y1={pose.barPos[1] + dy * 1.4}
                  x2={pose.barPos[0] - dx * 0.4}
                  y2={pose.barPos[1] - dy * 0.4}
                  stroke="#94A3B8"
                  strokeWidth="3"
                />
              )}
              <circle
                cx={pose.barPos[0]}
                cy={pose.barPos[1]}
                r="13"
                fill="#161C24"
                stroke="#F95738"
                strokeWidth="2.2"
              />
              <circle cx={pose.barPos[0]} cy={pose.barPos[1]} r="3" fill="#CBD5E1" />
            </g>
          )}

          {pose.load === 'dumbbell' && (
            <g>
              <rect
                x={pose.barPos[0] - 9}
                y={pose.barPos[1] - 5}
                width="18"
                height="10"
                rx="2"
                fill="#1E293B"
                stroke="#F95738"
                strokeWidth="1.8"
              />
            </g>
          )}

          {pose.load === 'kettlebell' && (
            <g>
              {/* Kettlebell Handle */}
              <path
                d={`M ${pose.barPos[0] - 5} ${pose.barPos[1] + 2} A 5 5 0 0 1 ${pose.barPos[0] + 5} ${pose.barPos[1] + 2}`}
                fill="none"
                stroke="#CBD5E1"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Kettlebell Bell Body */}
              <circle
                cx={pose.barPos[0]}
                cy={pose.barPos[1] + 10}
                r="8.5"
                fill="#161C24"
                stroke="#F95738"
                strokeWidth="2"
              />
            </g>
          )}

          {pose.load === 'cable-handle' && (
            <g>
              <rect
                x={pose.wrist[0] - 5}
                y={pose.wrist[1] - 3}
                width="10"
                height="6"
                rx="1.5"
                fill="#1E293B"
                stroke="#F95738"
                strokeWidth="1.8"
              />
            </g>
          )}

          {pose.load === 'ab-wheel' && (
            <g>
              <circle
                cx={pose.barPos[0]}
                cy={pose.barPos[1]}
                r="12"
                fill="#161C24"
                stroke="#F95738"
                strokeWidth="2.2"
              />
              <line
                x1={pose.barPos[0] - 7}
                y1={pose.barPos[1]}
                x2={pose.barPos[0] + 7}
                y2={pose.barPos[1]}
                stroke="#CBD5E1"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </g>
          )}

          {pose.load === 'dip-belt-plate' && pose.beltPos && (
            <g>
              <line
                x1={pose.hip[0]}
                y1={pose.hip[1] + 4}
                x2={pose.beltPos[0]}
                y2={pose.beltPos[1] - 7}
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="2 2"
              />
              <circle
                cx={pose.beltPos[0]}
                cy={pose.beltPos[1]}
                r="9"
                fill="#161C24"
                stroke="#F95738"
                strokeWidth="2"
              />
              <circle cx={pose.beltPos[0]} cy={pose.beltPos[1]} r="2.2" fill="#CBD5E1" />
            </g>
          )}

          {/* Live Telemetry Angle Readout */}
          <g transform="translate(14, 18)">
            <text
              x="0"
              y="10"
              fill="#94A3B8"
              fontSize="10"
              fontFamily="DM Sans, sans-serif"
            >
              {t.jointLabels[pose.jointLabel] ?? pose.jointLabel}
            </text>
            <text
              x="0"
              y="28"
              fill="#F2F4F7"
              fontSize="16"
              fontWeight="600"
              fontFamily="JetBrains Mono, monospace"
            >
              {pose.jointAngleDeg}°
            </text>
          </g>
        </svg>
      </div>

      {/* Zero-Jump Coaching Cue Slot: all phases share one CSS grid cell so height locks to tallest cue */}
      <div className="border-t border-white/[0.06] bg-[#10151C] px-4 py-3 grid">
        {exercise.phases.map((phase, idx) => {
          const isCurrent = activePhase.name === phase.name;
          return (
            <div
              key={phase.name}
              aria-hidden={!isCurrent}
              className={`col-start-1 row-start-1 flex items-start gap-2.5 text-xs leading-relaxed transition-opacity duration-150 ${
                isCurrent ? 'opacity-100' : 'opacity-0 pointer-events-none select-none'
              }`}
            >
              <span className="font-mono tabular-nums text-[11px] font-semibold text-[#F95738] pt-px shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <p className="text-slate-300">
                <span className="font-medium text-white">{phase.name}:</span> {phase.cue}
              </p>
            </div>
          );
        })}
      </div>

      {/* Interactive Playback & Scrubber Controls */}
      <div className="border-t border-white/[0.07] bg-[#12171F] px-4 py-3 space-y-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? t.pauseAria : t.playAria}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F95738] text-white hover:bg-[#e1492c] transition-colors shrink-0"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setProgress(0);
            }}
            aria-label={t.resetAria}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:text-white hover:border-white/25 transition-colors shrink-0"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
              <label htmlFor="phase-scrubber">{t.repCyclePhase}</label>
              <span className="font-mono tabular-nums text-slate-200">
                {Math.round(progress * 100)}%
              </span>
            </div>
            <input
              id="phase-scrubber"
              type="range"
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              onChange={(e) => {
                setIsPlaying(false);
                setProgress(Number(e.target.value) / 100);
              }}
              className="w-full accent-[#F95738] cursor-pointer h-1.5 bg-white/15 rounded-lg"
            />
          </div>

          <div className="hidden sm:flex items-center gap-1 rounded-md bg-white/[0.05] p-0.5 shrink-0">
            {[0.5, 1, 1.5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`px-2 py-1 text-[11px] font-mono tabular-nums rounded transition-colors ${
                  speed === s
                    ? 'bg-white text-[#090B0E] font-medium'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>

        {/* Uniform-Height 4-Segment Phase Timeline */}
        <div className="grid grid-cols-4 gap-1.5">
          {exercise.phases.map((phase, idx) => {
            const isCurrent = activePhase.name === phase.name;
            const span = Math.max(0.01, phase.range[1] - phase.range[0]);
            const segmentFill =
              progress >= phase.range[1]
                ? 100
                : progress <= phase.range[0]
                  ? 0
                  : Math.round(((progress - phase.range[0]) / span) * 100);

            return (
              <button
                key={phase.name}
                type="button"
                title={phase.name}
                onClick={() => {
                  setIsPlaying(false);
                  setProgress((phase.range[0] + phase.range[1]) / 2);
                }}
                className={`relative overflow-hidden h-11 px-2 pt-2 pb-1.5 rounded-md text-left transition-colors flex flex-col justify-between ${
                  isCurrent
                    ? 'bg-[#F95738]/15 text-white border border-[#F95738]/40'
                    : 'bg-white/[0.04] text-slate-400 border border-transparent hover:text-slate-200 hover:bg-white/[0.06]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 right-0 h-[2px] bg-white/[0.07]"
                >
                  <span
                    className="block h-full bg-[#F95738]"
                    style={{ width: `${segmentFill}%` }}
                  />
                </span>
                <span
                  className={`font-mono tabular-nums text-[10px] leading-none ${
                    isCurrent ? 'text-[#FF866B]' : 'text-slate-500'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-[11px] font-medium leading-none truncate w-full">
                  {phase.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
