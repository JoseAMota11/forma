import visualUpperPushImg from '../assets/images/visual_upper_push_1796940972401.jpg';
import visualPosteriorChainImg from '../assets/images/visual_posterior_chain_1796940969453.jpg';

export type MuscleId =
  | 'chest'
  | 'front-delts'
  | 'side-delts'
  | 'rear-delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'traps'
  | 'lats'
  | 'mid-back'
  | 'lower-back'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'calves';

export type EquipmentType =
  | 'Barbell'
  | 'Dumbbell'
  | 'Cable'
  | 'Bodyweight'
  | 'Machine'
  | 'Kettlebell';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type MovementPattern =
  | 'squat'
  | 'hinge'
  | 'horizontal-push'
  | 'incline-push'
  | 'vertical-push'
  | 'vertical-pull'
  | 'horizontal-pull'
  | 'curl'
  | 'extension'
  | 'core'
  | 'lunge'
  | 'calf';

export interface MuscleMeta {
  id: MuscleId;
  label: string;
  latinName: string;
  side: 'front' | 'back' | 'both';
  region: 'Upper Push' | 'Upper Pull' | 'Core' | 'Lower Body';
}

export interface MovementPhase {
  name: string;
  range: [number, number];
  cue: string;
  angleNote: string;
}

export interface ExerciseMistake {
  mistake: string;
  correction: string;
}

export interface Exercise {
  slug: string;
  name: string;
  tagline: string;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  equipment: EquipmentType;
  difficulty: DifficultyLevel;
  mechanics: 'Compound' | 'Isolation';
  force: 'Push' | 'Pull' | 'Static';
  tempo: string;
  recommendedReps: string;
  restSeconds: number;
  breathing: string;
  movementPattern: MovementPattern;
  phases: MovementPhase[];
  formSteps: string[];
  commonMistakes: ExerciseMistake[];
  chainId: string;
  chainOrder: number;
  regressionSlug?: string;
  progressionSlug?: string;
  biomechanicsNote: string;
  imageUrl?: string;
}

export const MUSCLE_METADATA: Record<MuscleId, MuscleMeta> = {
  chest: { id: 'chest', label: 'Chest', latinName: 'Pectoralis Major', side: 'front', region: 'Upper Push' },
  'front-delts': { id: 'front-delts', label: 'Front Delts', latinName: 'Anterior Deltoid', side: 'front', region: 'Upper Push' },
  'side-delts': { id: 'side-delts', label: 'Side Delts', latinName: 'Lateral Deltoid', side: 'both', region: 'Upper Push' },
  'rear-delts': { id: 'rear-delts', label: 'Rear Delts', latinName: 'Posterior Deltoid', side: 'back', region: 'Upper Pull' },
  biceps: { id: 'biceps', label: 'Biceps', latinName: 'Biceps Brachii', side: 'front', region: 'Upper Pull' },
  triceps: { id: 'triceps', label: 'Triceps', latinName: 'Triceps Brachii', side: 'back', region: 'Upper Push' },
  forearms: { id: 'forearms', label: 'Forearms', latinName: 'Brachioradialis & Flexors', side: 'both', region: 'Upper Pull' },
  abs: { id: 'abs', label: 'Abs', latinName: 'Rectus Abdominis', side: 'front', region: 'Core' },
  obliques: { id: 'obliques', label: 'Obliques', latinName: 'External & Internal Obliques', side: 'front', region: 'Core' },
  traps: { id: 'traps', label: 'Traps', latinName: 'Upper & Mid Trapezius', side: 'back', region: 'Upper Pull' },
  lats: { id: 'lats', label: 'Lats', latinName: 'Latissimus Dorsi', side: 'back', region: 'Upper Pull' },
  'mid-back': { id: 'mid-back', label: 'Mid Back', latinName: 'Rhomboids & Lower Traps', side: 'back', region: 'Upper Pull' },
  'lower-back': { id: 'lower-back', label: 'Lower Back', latinName: 'Erector Spinae', side: 'back', region: 'Lower Body' },
  glutes: { id: 'glutes', label: 'Glutes', latinName: 'Gluteus Maximus & Medius', side: 'back', region: 'Lower Body' },
  quads: { id: 'quads', label: 'Quads', latinName: 'Quadriceps Femoris', side: 'front', region: 'Lower Body' },
  hamstrings: { id: 'hamstrings', label: 'Hamstrings', latinName: 'Biceps Femoris & Semitendinosus', side: 'back', region: 'Lower Body' },
  calves: { id: 'calves', label: 'Calves', latinName: 'Gastrocnemius & Soleus', side: 'both', region: 'Lower Body' },
};

export interface ProgressionChainMeta {
  id: string;
  title: string;
  patternLabel: string;
  description: string;
}

export const PROGRESSION_CHAINS: ProgressionChainMeta[] = [
  {
    id: 'horizontal-push',
    title: 'Horizontal Push Ladder',
    patternLabel: 'Chest & Triceps',
    description: 'Progress from closed-chain bodyweight control to high-load barbell pressing and full-range weighted dips.',
  },
  {
    id: 'squat-pattern',
    title: 'Knee-Dominant Squat Ladder',
    patternLabel: 'Quads & Glutes',
    description: 'Build anterior core bracing and ankle dorsiflexion before advancing to heavy axial loading and unilateral stability.',
  },
  {
    id: 'posterior-hinge',
    title: 'Posterior Hinge Ladder',
    patternLabel: 'Hamstrings, Glutes & Erectors',
    description: 'Master hip-hinge dissociation under light kettlebell load before maximizing hamstring stretch and floor pulls.',
  },
  {
    id: 'vertical-pull',
    title: 'Vertical Pull Ladder',
    patternLabel: 'Lats & Upper Back',
    description: 'Develop scapular depression and lat engagement on cables prior to strict bodyweight and weighted pull-ups.',
  },
  {
    id: 'horizontal-pull',
    title: 'Horizontal Row Ladder',
    patternLabel: 'Mid Back & Rear Delts',
    description: 'Progress from supported cable retraction to free-weight hinged rowing under anti-flexion core demand.',
  },
  {
    id: 'vertical-push',
    title: 'Overhead Press Ladder',
    patternLabel: 'Deltoids & Scapular Upward Rotation',
    description: 'Establish ribcage stacking seated before locking out standing strict barbell presses overhead.',
  },
  {
    id: 'anterior-core',
    title: 'Anti-Extension Core Ladder',
    patternLabel: 'Abs & Obliques',
    description: 'Scale anterior trunk tension from isometric floor bracing to long-lever hanging leg raises.',
  },
];

export const EXERCISES: Exercise[] = [
  // HORIZONTAL PUSH CHAIN
  {
    slug: 'push-up',
    name: 'Strict Tempo Push-Up',
    tagline: 'Closed-chain horizontal press with natural scapular protraction.',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front-delts', 'triceps', 'abs'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    mechanics: 'Compound',
    force: 'Push',
    tempo: '3-1-1-0',
    recommendedReps: '10–18',
    restSeconds: 75,
    breathing: 'Inhale steadily during the 3-second descent; exhale sharply through the sticking point.',
    movementPattern: 'horizontal-push',
    phases: [
      { name: 'Setup', range: [0, 0.15], cue: 'Screw hands into floor, squeeze glutes, posteriorly tilt pelvis.', angleNote: 'Trunk 180° straight' },
      { name: 'Eccentric', range: [0.15, 0.5], cue: 'Pull chest toward hands while tucking elbows at 40° from ribs.', angleNote: 'Elbow flare 40°' },
      { name: 'Bottom Pause', range: [0.5, 0.65], cue: 'Hover sternum 2 cm above floor with shoulder blades retracted.', angleNote: 'Shoulder depth 90°' },
      { name: 'Concentric', range: [0.65, 1], cue: 'Drive floor away and finish with full scapular protraction.', angleNote: 'Full lockout' },
    ],
    formSteps: [
      'Place hands slightly wider than shoulder width with middle fingers pointing forward.',
      'Lock knees, squeeze glutes, and brace abs so ears, hips, and ankles form a rigid line.',
      'Lower with control for 3 seconds while letting shoulder blades glide smoothly together.',
      'Keep elbows angled ~40° back rather than flaring directly out to 90°.',
      'Press forcefully to lockout and actively push shoulder blades apart at the top.',
    ],
    commonMistakes: [
      { mistake: 'Lower back sagging toward the floor', correction: 'Tuck tailbone slightly and brace ribs down toward pelvis before bending elbows.' },
      { mistake: 'Elbows flaring to 90° T-shape', correction: 'Rotate pits of elbows forward to create a clean 40° arrow path.' },
    ],
    chainId: 'horizontal-push',
    chainOrder: 1,
    progressionSlug: 'incline-dumbbell-press',
    biomechanicsNote: 'Permits free scapular motion around the ribcage, building serratus anterior stability before bench-pinned loads.',
  },
  {
    slug: 'incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    tagline: 'Clavicular chest bias with independent unilateral shoulder path.',
    primaryMuscles: ['chest', 'front-delts'],
    secondaryMuscles: ['triceps'],
    equipment: 'Dumbbell',
    difficulty: 'Intermediate',
    mechanics: 'Compound',
    force: 'Push',
    tempo: '3-1-1-0',
    recommendedReps: '8–12',
    restSeconds: 120,
    breathing: 'Deep nasal inhale at top, hold intra-abdominal brace through bottom, exhale past mid-range.',
    movementPattern: 'incline-push',
    phases: [
      { name: 'Setup', range: [0, 0.15], cue: 'Set bench to 30°, plant feet firmly, depress scapulae into pad.', angleNote: 'Bench 30° incline' },
      { name: 'Eccentric', range: [0.15, 0.52], cue: 'Lower dumbbells slightly outside upper chest with vertical forearms.', angleNote: 'Forearm 90° vertical' },
      { name: 'Stretched Bottom', range: [0.52, 0.68], cue: 'Pause briefly in deep clavicular stretch without rolling shoulders forward.', angleNote: 'Elbow 15° below torso' },
      { name: 'Concentric', range: [0.68, 1], cue: 'Press upward and slightly inward along a smooth converging arc.', angleNote: 'Converging path' },
    ],
    formSteps: [
      'Adjust bench angle to 30°—steeper angles shift load excessively to anterior delts.',
      'Plant feet flat and maintain a natural upper-back arch with shoulder blades anchored.',
      'Lower dumbbells over 3 seconds keeping wrists stacked directly over elbows.',
      'Pause for 1 second at full comfortable chest stretch without bouncing.',
      'Drive dumbbells upward in a subtle arc without clanking bells together at the top.',
    ],
    commonMistakes: [
      { mistake: 'Bench set too steep (45°–60°)', correction: 'Drop bench to 25°–30° to align upper pectoral fibers with gravity.' },
      { mistake: 'Wrists collapsing backward under heavy bells', correction: 'Keep knuckles aimed at the ceiling with a neutral, stacked wrist.' },
    ],
    chainId: 'horizontal-push',
    chainOrder: 2,
    regressionSlug: 'push-up',
    progressionSlug: 'barbell-bench-press',
    biomechanicsNote: '30° bench elevation aligns the clavicular head of pectoralis major directly against vertical gravity.',
    imageUrl: visualUpperPushImg,
  },
  {
    slug: 'barbell-bench-press',
    name: 'Barbell Bench Press',
    tagline: 'Maximal mechanical tension horizontal press with full-body leg drive.',
    primaryMuscles: ['chest'],
    secondaryMuscles: ['front-delts', 'triceps'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    mechanics: 'Compound',
    force: 'Push',
    tempo: '2-1-1-0',
    recommendedReps: '5–8',
    restSeconds: 180,
    breathing: 'Inhale at lockout, hold Valsalva brace on descent and touch, exhale after clearing mid-range.',
    movementPattern: 'horizontal-push',
    phases: [
      { name: 'Unrack & Stack', range: [0, 0.18], cue: 'Pull bar over shoulder joint; retract and depress scapulae into bench.', angleNote: 'Grip 1.5× biacromial' },
      { name: 'Eccentric', range: [0.18, 0.52], cue: 'Row bar down toward lower sternum with elbows tucked ~50°.', angleNote: 'J-curve descent' },
      { name: 'Chest Touch', range: [0.52, 0.65], cue: 'Touch light and controlled at xiphoid line—zero rib bounce.', angleNote: 'Forearms vertical' },
      { name: 'Leg-Driven Press', range: [0.65, 1], cue: 'Drive heels horizontally into floor; press bar slightly back over shoulders.', angleNote: 'Bar path J-arc' },
    ],
    formSteps: [
      'Lie with eyes directly beneath the racked bar and grip ~1.5× shoulder width.',
      'Pin shoulder blades back and down into the pad while keeping glutes glued to the bench.',
      'Pull bar out over shoulders rather than pressing it up and losing tightness.',
      'Lower cleanly to the lower sternum on a slight diagonal, keeping forearms vertical from side view.',
      'Initiate upward drive with leg tension and press slightly back toward the rack hooks.',
    ],
    commonMistakes: [
      { mistake: 'Bouncing bar off chest and lifting hips', correction: 'Use a strict 1-second touch pause and drive feet horizontally toward your head.' },
      { mistake: 'Touching high near the collarbone', correction: 'Aim for the lower chest line so elbows stay safely tucked around 45°–55°.' },
    ],
    chainId: 'horizontal-push',
    chainOrder: 3,
    regressionSlug: 'incline-dumbbell-press',
    progressionSlug: 'weighted-dip',
    biomechanicsNote: 'A subtle J-shaped bar path minimizes the horizontal moment arm at the shoulder joint during lockout.',
  },
  {
    slug: 'weighted-dip',
    name: 'Weighted Parallel Bar Dip',
    tagline: 'High-stretch lower-chest and triceps builder with deep shoulder extension.',
    primaryMuscles: ['chest', 'triceps'],
    secondaryMuscles: ['front-delts'],
    equipment: 'Bodyweight',
    difficulty: 'Advanced',
    mechanics: 'Compound',
    force: 'Push',
    tempo: '3-1-1-0',
    recommendedReps: '6–10',
    restSeconds: 150,
    breathing: 'Inhale on the descent into depth; brace and exhale smoothly through lockout.',
    movementPattern: 'horizontal-push',
    phases: [
      { name: 'Support Hold', range: [0, 0.16], cue: 'Depress shoulders away from ears and lean torso forward 20°.', angleNote: 'Torso lean 20°' },
      { name: 'Eccentric', range: [0.16, 0.55], cue: 'Lower slowly until biceps meet forearms with elbows tracking back.', angleNote: 'Shoulder 90° parallel' },
      { name: 'Bottom Control', range: [0.55, 0.68], cue: 'Maintain chest proud—never let shoulders dump anteriorly.', angleNote: 'Active depression' },
      { name: 'Concentric', range: [0.68, 1], cue: 'Extend elbows forcefully while preserving slight forward torso angle.', angleNote: 'Full triceps finish' },
    ],
    formSteps: [
      'Support yourself on parallel bars with locked arms and actively depressed shoulder blades.',
      'Cross ankles gently behind you and angle torso forward ~20° to recruit lower chest.',
      'Descend over 3 seconds until upper arms reach parallel with the floor.',
      'Keep forearms close to vertical and prevent shoulders from rolling toward your ears.',
      'Press powerfully to full elbow extension without hyperextending the lumbar spine.',
    ],
    commonMistakes: [
      { mistake: 'Shrugging shoulders upward at bottom', correction: 'Actively push bars down into the floor to keep scapulae depressed.' },
      { mistake: 'Dropping too fast beyond active shoulder mobility', correction: 'Stop at upper-arm parallel until posterior capsule mobility improves.' },
    ],
    chainId: 'horizontal-push',
    chainOrder: 4,
    regressionSlug: 'barbell-bench-press',
    biomechanicsNote: 'Combines shoulder flexion torque with heavy elbow extension for unmatched upper-body closed-chain recruitment.',
  },

  // SQUAT CHAIN
  {
    slug: 'goblet-squat',
    name: 'Counterbalanced Goblet Squat',
    tagline: 'Anterior-loaded squat that teaches upright torso and deep hip tracking.',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['abs', 'mid-back'],
    equipment: 'Kettlebell',
    difficulty: 'Beginner',
    mechanics: 'Compound',
    force: 'Push',
    tempo: '3-2-1-0',
    recommendedReps: '10–15',
    restSeconds: 90,
    breathing: '360° diaphragmatic inhale before descending; exhale steadily as hips rise past parallel.',
    movementPattern: 'squat',
    phases: [
      { name: 'Rack & Tripod', range: [0, 0.16], cue: 'Hold bell tight to sternum, establish big-toe/pinky/heel tripod.', angleNote: 'Stance 1.1× hips' },
      { name: 'Eccentric', range: [0.16, 0.52], cue: 'Unlock knees and hips simultaneously; track knees over 2nd toe.', angleNote: 'Torso 75° upright' },
      { name: 'Deep Hole', range: [0.52, 0.68], cue: 'Elbows brush inner knees; keep heels rooted and chest tall.', angleNote: 'Hip crease below knee' },
      { name: 'Concentric', range: [0.68, 1], cue: 'Drive evenly through mid-foot to full hip and knee extension.', angleNote: 'Balanced vertical path' },
    ],
    formSteps: [
      'Cup a kettlebell or dumbbell tightly against your sternum with elbows tucked down.',
      'Set feet just outside hip width with toes turned out 15°–25°.',
      'Inhale into your abdomen and descend smoothly between your heels.',
      'Pause 2 seconds at the bottom while keeping your whole foot planted and lumbar neutral.',
      'Stand forcefully by pushing the floor away evenly through both feet.',
    ],
    commonMistakes: [
      { mistake: 'Heels peeling off the floor at depth', correction: 'Elevate heels on 1.5 cm wedges or widen stance slightly while working ankle mobility.' },
      { mistake: 'Holding weight away from chest', correction: 'Keep lats tight and weight pinned against sternum to protect lower back.' },
    ],
    chainId: 'squat-pattern',
    chainOrder: 1,
    progressionSlug: 'high-bar-back-squat',
    biomechanicsNote: 'Anterior counter-balance shifts center of mass forward, allowing deeper knee flexion with reduced lumbar shear.',
  },
  {
    slug: 'high-bar-back-squat',
    name: 'High-Bar Barbell Back Squat',
    tagline: 'Foundational bilateral axial squat emphasizing quadriceps and glute power.',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['lower-back', 'abs', 'hamstrings'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    mechanics: 'Compound',
    force: 'Push',
    tempo: '3-0-1-0',
    recommendedReps: '5–8',
    restSeconds: 180,
    breathing: 'Big Valsalva breath at top before every rep; exhale only near top of ascent.',
    movementPattern: 'squat',
    phases: [
      { name: 'Shelf & Brace', range: [0, 0.16], cue: 'Rest bar on upper trap shelf, pull elbows under bar, lock 360° brace.', angleNote: 'Bar over mid-foot' },
      { name: 'Eccentric', range: [0.16, 0.55], cue: 'Break at knees and hips together while keeping bar stacked over mid-foot.', angleNote: 'Knee flexion 125°' },
      { name: 'Bottom Reversal', range: [0.55, 0.66], cue: 'Hit below parallel cleanly without relaxing core tension.', angleNote: 'Hip below patella' },
      { name: 'Concentric', range: [0.66, 1], cue: 'Drive upper back directly into bar as hips and shoulders rise at same rate.', angleNote: 'Vertical bar line' },
    ],
    formSteps: [
      'Position bar across upper trapezius meat—never on the bony C7 vertebra.',
      'Grip narrow enough to pack upper back tight and point elbows down under the bar.',
      'Step back in 2–3 decisive steps, brace 360° around your waist, and root feet.',
      'Descend under control for 3 seconds letting knees travel freely past toes.',
      'Drive up powerfully, maintaining synchronized hip and chest rise out of the hole.',
    ],
    commonMistakes: [
      { mistake: 'Knees collapsing inward (valgus)', correction: 'Cue spreading the floor apart with your feet and drive knees along your toe line.' },
      { mistake: 'Hips shooting up faster than chest', correction: 'Keep quads engaged out of the bottom and drive your traps upward into the bar.' },
    ],
    chainId: 'squat-pattern',
    chainOrder: 2,
    regressionSlug: 'goblet-squat',
    progressionSlug: 'bulgarian-split-squat',
    biomechanicsNote: 'High bar placement keeps the torso more upright, increasing knee extensor moment arm relative to hip moment.',
  },
  {
    slug: 'bulgarian-split-squat',
    name: 'Rear-Foot Elevated Split Squat',
    tagline: 'Unilateral lower-body hypertrophy powerhouse eliminating side-to-side asymmetries.',
    primaryMuscles: ['quads', 'glutes'],
    secondaryMuscles: ['hamstrings', 'obliques', 'calves'],
    equipment: 'Dumbbell',
    difficulty: 'Advanced',
    mechanics: 'Compound',
    force: 'Push',
    tempo: '3-1-1-0',
    recommendedReps: '8–12 / leg',
    restSeconds: 120,
    breathing: 'Inhale steadily on descent; exhale forcefully while driving front heel through the floor.',
    movementPattern: 'lunge',
    phases: [
      { name: 'Stance Calibration', range: [0, 0.16], cue: 'Rest laces softly on knee-height bench; carry 85% weight on front foot.', angleNote: 'Front shin 15°' },
      { name: 'Eccentric', range: [0.16, 0.54], cue: 'Lower back knee down and slightly backward with 15° forward torso hinge.', angleNote: 'Hip flexion 105°' },
      { name: 'Deep Stretch', range: [0.54, 0.68], cue: 'Hover rear knee 3 cm off floor, feeling deep glute and quad tension.', angleNote: 'Front knee 100°' },
      { name: 'Concentric', range: [0.68, 1], cue: 'Drive up through front mid-foot without pushing off the rear leg.', angleNote: 'Controlled lockout' },
    ],
    formSteps: [
      'Sit on edge of bench, extend one leg straight, and mark that heel spot for your front foot.',
      'Rest top of rear foot lightly on bench—keep hip-width lateral spacing for balance.',
      'Hold dumbbells at sides and hinge torso forward ~15° to align load with front glute and quad.',
      'Descend slowly for 3 seconds until back knee approaches the floor.',
      'Drive upward strictly through your front leg, stopping just shy of full knee snap.',
    ],
    commonMistakes: [
      { mistake: 'Feet lined up on a tightrope', correction: 'Keep feet hip-width apart laterally like train tracks for instant pelvic stability.' },
      { mistake: 'Over-arching lower back to stay upright', correction: 'Allow a natural 10°–20° forward torso lean matching your front shin angle.' },
    ],
    chainId: 'squat-pattern',
    chainOrder: 3,
    regressionSlug: 'high-bar-back-squat',
    biomechanicsNote: 'Unilateral loading recruits gluteus medius and obliques intensely to resist frontal-plane pelvic drop.',
  },

  // POSTERIOR HINGE CHAIN
  {
    slug: 'kettlebell-hinge-rdl',
    name: 'Kettlebell Romanian Deadlift',
    tagline: 'Foundational hip-hinge pattern teaching neutral spine and hamstring loading.',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['lower-back', 'forearms'],
    equipment: 'Kettlebell',
    difficulty: 'Beginner',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '3-1-1-0',
    recommendedReps: '10–15',
    restSeconds: 75,
    breathing: 'Inhale into lower ribs before pushing hips back; exhale on hip extension.',
    movementPattern: 'hinge',
    phases: [
      { name: 'Tall Stack', range: [0, 0.16], cue: 'Pack lats down, soften knees ~15°, align ribs directly over pelvis.', angleNote: 'Knee angle 165°' },
      { name: 'Hip Hinge', range: [0.16, 0.55], cue: 'Push hips horizontally backward while tracing bell along thighs.', angleNote: 'Vertical shins' },
      { name: 'Peak Tension', range: [0.55, 0.68], cue: 'Stop the instant hips cease moving backward—hamstrings taut.', angleNote: 'Hip hinge 75°' },
      { name: 'Hip Snap', range: [0.68, 1], cue: 'Drive hips forward into standing posture by squeezing glutes.', angleNote: 'Neutral lockout' },
    ],
    formSteps: [
      'Stand with feet hip-width apart holding a kettlebell with both hands against your thighs.',
      'Maintain a slight 15° knee unlock that stays frozen throughout the entire movement.',
      'Push your hips straight back toward the wall behind you while keeping your spine long.',
      'Lower only until your hips stop traveling backward (typically just below knees).',
      'Squeeze glutes to bring hips smoothly back under shoulders without leaning back.',
    ],
    commonMistakes: [
      { mistake: 'Turning the hinge into a squat', correction: 'Keep shins strictly vertical; knees should not travel forward past ankles.' },
      { mistake: 'Rounding lower back to chase floor depth', correction: 'End the descent the moment pelvic backward travel stops.' },
    ],
    chainId: 'posterior-hinge',
    chainOrder: 1,
    progressionSlug: 'barbell-rdl',
    biomechanicsNote: 'Establishes lumbar-pelvic dissociation so hamstring stretch—not spinal flexion—drives range of motion.',
  },
  {
    slug: 'barbell-rdl',
    name: 'Barbell Romanian Deadlift',
    tagline: 'Maximal lengthened-range hypertrophy for hamstrings, glutes, and erectors.',
    primaryMuscles: ['hamstrings', 'glutes'],
    secondaryMuscles: ['lower-back', 'lats', 'forearms'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '3-1-1-0',
    recommendedReps: '6–10',
    restSeconds: 150,
    breathing: 'Inhale and brace hard at top; maintain rigid trunk through bottom stretch; exhale at lockout.',
    movementPattern: 'hinge',
    phases: [
      { name: 'Lat Lock', range: [0, 0.16], cue: 'Engage lats to sweep barbell tight against thighs; unlock knees 15°.', angleNote: 'Bar touching thighs' },
      { name: 'Eccentric Hinge', range: [0.16, 0.55], cue: 'Glide hips rearward while shaving bar closely down front of legs.', angleNote: 'Shin vertical 90°' },
      { name: 'Hamstring Load', range: [0.55, 0.68], cue: 'Hold 1 second at mid-shin with flat thoracic and lumbar spine.', angleNote: 'Torso ~25° above horizontal' },
      { name: 'Glute Drive', range: [0.68, 1], cue: 'Push floor away and sweep hips forward to tall neutral stance.', angleNote: 'No lumbar hyperextension' },
    ],
    formSteps: [
      'Unrack barbell at hip height with double-overhand grip just outside thighs (straps optional for heavy sets).',
      'Depress lats as if squeezing oranges in your armpits to keep the bar pinned close.',
      'Unlock knees slightly and hinge hips straight back over a strict 3-second eccentric.',
      'Pause 1 second at maximum hamstring stretch (mid-shin) without rounding your back.',
      'Drive hips powerfully forward to stand tall, squeezing glutes without leaning backward.',
    ],
    commonMistakes: [
      { mistake: 'Letting barbell drift forward away from shins', correction: 'Actively pull bar back into thighs with lats to eliminate excess lower-back shear.' },
      { mistake: 'Looking up in the mirror and cranking cervical spine', correction: 'Fix gaze 2 meters ahead on the floor so neck remains neutral with spine.' },
    ],
    chainId: 'posterior-hinge',
    chainOrder: 2,
    regressionSlug: 'kettlebell-hinge-rdl',
    progressionSlug: 'conventional-deadlift',
    biomechanicsNote: 'Top-down eccentric initiation maximizes stretch-mediated hypertrophy across biceps femoris and semimembranosus.',
    imageUrl: visualPosteriorChainImg,
  },
  {
    slug: 'conventional-deadlift',
    name: 'Conventional Barbell Deadlift',
    tagline: 'Total-body posterior-chain floor pull building raw maximal force.',
    primaryMuscles: ['hamstrings', 'glutes', 'lower-back'],
    secondaryMuscles: ['traps', 'lats', 'quads', 'forearms'],
    equipment: 'Barbell',
    difficulty: 'Advanced',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '1-1-1-1',
    recommendedReps: '3–6',
    restSeconds: 210,
    breathing: 'Take full diaphragmatic breath before pulling slack; hold tight until lockout or floor reset.',
    movementPattern: 'hinge',
    phases: [
      { name: 'Mid-Foot Wedge', range: [0, 0.22], cue: 'Bar over mid-foot; bring shins to bar; pull slack out with lats.', angleNote: 'Bar 2.5 cm from shins' },
      { name: 'Floor Break', range: [0.22, 0.52], cue: 'Leg-press the floor away keeping hips from shooting upward.', angleNote: 'Back angle constant' },
      { name: 'Knee Pass', range: [0.52, 0.78], cue: 'Once bar clears knees, fire glutes forcefully forward into bar.', angleNote: 'Bar vertical line' },
      { name: 'Lockout & Reset', range: [0.78, 1], cue: 'Stand tall with stacked ribcage; hinge bar down cleanly to dead stop.', angleNote: 'Full hip extension' },
    ],
    formSteps: [
      'Walk up so the barbell bisects the exact middle of your foot (about 2.5 cm from shins).',
      'Hinge down to grip just outside your legs without rolling the bar forward.',
      'Drop shins gently to touch the bar, lift chest, and pull vertical slack out of the plates.',
      'Push the floor away with your quads to break the bar smoothly off the ground.',
      'Once past your knees, drive hips through to lock out tall; lower under control and reset each rep.',
    ],
    commonMistakes: [
      { mistake: 'Yanking bar off floor with loose arms', correction: 'Build tension until plates audibly click against bar sleeve before initiating lift.' },
      { mistake: 'Hyperextending lower back at lockout', correction: 'Finish by squeezing glutes and standing tall like a plank—never lean behind hips.' },
    ],
    chainId: 'posterior-hinge',
    chainOrder: 3,
    regressionSlug: 'barbell-rdl',
    biomechanicsNote: 'Dead-stop floor initiation eliminates the stretch-shortening cycle, demanding peak rate of force development.',
  },

  // VERTICAL PULL CHAIN
  {
    slug: 'lat-pulldown',
    name: 'Neutral-Grip Lat Pulldown',
    tagline: 'Scalable vertical pull isolating latissimus dorsi through full shoulder extension.',
    primaryMuscles: ['lats'],
    secondaryMuscles: ['biceps', 'mid-back', 'forearms'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '2-1-1-1',
    recommendedReps: '8–12',
    restSeconds: 90,
    breathing: 'Exhale smoothly while driving elbows down toward hips; inhale during the controlled overhead stretch.',
    movementPattern: 'vertical-pull',
    phases: [
      { name: 'Overhead Stretch', range: [0, 0.18], cue: 'Allow shoulders to elevate slightly overhead for full lat stretch.', angleNote: 'Shoulder 170° flexion' },
      { name: 'Scapular Set', range: [0.18, 0.35], cue: 'Depress shoulder blades downward before bending elbows.', angleNote: 'Scapular depression' },
      { name: 'Peak Contraction', range: [0.35, 0.62], cue: 'Drive elbows straight down toward front pockets; touch upper chest.', angleNote: 'Torso lean 15°' },
      { name: 'Eccentric Return', range: [0.62, 1], cue: 'Control weight back up over 2 seconds resisting shoulder dump.', angleNote: 'Smooth cable line' },
    ],
    formSteps: [
      'Lock thighs snugly under the knee pad and grasp a shoulder-width neutral handle.',
      'Start with arms straight overhead so your lats reach a full, loaded stretch.',
      'Initiate every rep by pulling your shoulder blades down away from your ears.',
      'Drive elbows down toward your hips until hands reach collarbone height.',
      'Pause 1 second in contraction, then return slowly overhead without letting stack slam.',
    ],
    commonMistakes: [
      { mistake: 'Leaning back to 45° and turning into a row', correction: 'Keep torso angle within 10°–15° so cable pull stays vertically aligned with lats.' },
      { mistake: 'Pulling with curled wrists and biceps', correction: 'Use a thumbless hook grip and think of driving elbows down like levers.' },
    ],
    chainId: 'vertical-pull',
    chainOrder: 1,
    progressionSlug: 'strict-pull-up',
    biomechanicsNote: 'Shoulder-width neutral grip aligns the humerus in the sagittal plane, maximizing lower-lat mechanical leverage.',
  },
  {
    slug: 'strict-pull-up',
    name: 'Strict Pronated Pull-Up',
    tagline: 'Gold-standard closed-chain vertical pull for back width and relative strength.',
    primaryMuscles: ['lats', 'mid-back'],
    secondaryMuscles: ['biceps', 'forearms', 'abs'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '2-1-1-1',
    recommendedReps: '6–12',
    restSeconds: 150,
    breathing: 'Exhale driving chest toward bar; inhale controlled through full dead-hang descent.',
    movementPattern: 'vertical-pull',
    phases: [
      { name: 'Active Hang', range: [0, 0.18], cue: 'Engage lats from dead hang, cross ankles, brace hollow core.', angleNote: 'Full elbow extension' },
      { name: 'Concentric Pull', range: [0.18, 0.52], cue: 'Drive elbows down and slightly forward while lifting sternum to bar.', angleNote: 'Vertical torso' },
      { name: 'Top Pause', range: [0.52, 0.66], cue: 'Clear collarbone/chin smoothly without craning neck forward.', angleNote: 'Scapulae depressed' },
      { name: 'Eccentric', range: [0.66, 1], cue: 'Lower cleanly for 2 full seconds back to complete arm extension.', angleNote: 'Zero kipping' },
    ],
    formSteps: [
      'Grip pull-up bar just outside shoulder width with palms facing away.',
      'Hold a slight hollow-body brace with glutes and abs active to prevent swinging.',
      'Depress shoulder blades first, then drive elbows downward toward your ribs.',
      'Pull until chin cleanly clears the bar (aiming upper chest toward bar).',
      'Lower smoothly over 2 seconds to full elbow extension on every single rep.',
    ],
    commonMistakes: [
      { mistake: 'Half-reps stopping with bent elbows at bottom', correction: 'Reset into full elbow extension each rep to capture the high-hypertrophy stretched range.' },
      { mistake: 'Internal shoulder rolling at the top', correction: 'Keep chest proud and pull sternum toward bar rather than jutting chin over.' },
    ],
    chainId: 'vertical-pull',
    chainOrder: 2,
    regressionSlug: 'lat-pulldown',
    progressionSlug: 'weighted-pull-up',
    biomechanicsNote: 'Closed-chain suspension forces simultaneous lat adduction, scapular depression, and anterior core anti-swing control.',
  },
  {
    slug: 'weighted-pull-up',
    name: 'Weighted Dip-Belt Pull-Up',
    tagline: 'Progressive-overload vertical pull developing dense lats and grip strength.',
    primaryMuscles: ['lats', 'mid-back'],
    secondaryMuscles: ['biceps', 'forearms', 'traps'],
    equipment: 'Bodyweight',
    difficulty: 'Advanced',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '2-1-1-1',
    recommendedReps: '4–8',
    restSeconds: 180,
    breathing: 'Inhale deeply in active hang, brace trunk against external plate load, exhale approaching bar.',
    movementPattern: 'vertical-pull',
    phases: [
      { name: 'Weighted Hang', range: [0, 0.2], cue: 'Let dip-belt plate settle still between thighs before initiating pull.', angleNote: 'Zero pendulum sway' },
      { name: 'Drive Phase', range: [0.2, 0.55], cue: 'Accelerate explosively by pulling elbows down into ribcage.', angleNote: 'High force rate' },
      { name: 'Top Lock', range: [0.55, 0.68], cue: 'Clear bar cleanly with shoulders pulled down and back.', angleNote: 'Chest high' },
      { name: 'Controlled Lower', range: [0.68, 1], cue: 'Resist gravity for 2 full seconds down into active hang.', angleNote: 'Protect elbow tendons' },
    ],
    formSteps: [
      'Secure plate cleanly on a dip belt resting across your hips so weight hangs vertically.',
      'Step off box into a controlled active hang and stop any plate sway before pulling.',
      'Initiate powerfully with scapular depression and drive elbows toward your waist.',
      'Finish with chin clearly over bar without kipping knees upward.',
      'Lower with strict eccentric control to protect biceps and elbow tendons.',
    ],
    commonMistakes: [
      { mistake: 'Dropping rapidly into the bottom under load', correction: 'Maintain a 2-second eccentric all the way to full extension.' },
      { mistake: 'Swinging plate forward with knee drive', correction: 'Keep legs straight or neatly crossed with glutes engaged.' },
    ],
    chainId: 'vertical-pull',
    chainOrder: 3,
    regressionSlug: 'strict-pull-up',
    biomechanicsNote: 'External vertical loading scales mechanical tension smoothly beyond bodyweight endurance thresholds.',
  },

  // HORIZONTAL PULL CHAIN
  {
    slug: 'seated-cable-row',
    name: 'Seated Cable Row',
    tagline: 'Constant-tension horizontal pull sculpting mid-back thickness and rhomboids.',
    primaryMuscles: ['mid-back', 'lats'],
    secondaryMuscles: ['rear-delts', 'biceps', 'forearms'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '2-1-1-1',
    recommendedReps: '10–14',
    restSeconds: 90,
    breathing: 'Exhale pulling handle into lower ribs; inhale opening shoulder blades forward.',
    movementPattern: 'horizontal-pull',
    phases: [
      { name: 'Protracted Stretch', range: [0, 0.2], cue: 'Let scapulae glide forward around ribcage while keeping lower back tall.', angleNote: 'Torso 90° upright' },
      { name: 'Retraction Pull', range: [0.2, 0.52], cue: 'Squeeze shoulder blades together and drive elbows straight back.', angleNote: 'Elbows close to ribs' },
      { name: 'Peak Squeeze', range: [0.52, 0.68], cue: 'Hold handle softly at navel/lower ribs for 1 full second.', angleNote: 'Full retraction' },
      { name: 'Eccentric', range: [0.68, 1], cue: 'Extend arms forward under tension without collapsing lumbar spine.', angleNote: 'Constant cable load' },
    ],
    formSteps: [
      'Sit tall on bench with knees slightly bent and spine stacked vertically.',
      'Begin with arms extended and allow shoulder blades to protract forward cleanly.',
      'Pull handle toward lower sternum/upper abdomen by driving elbows straight back.',
      'Hold peak scapular retraction for 1 second without shrugging traps toward ears.',
      'Control the handle forward slowly back to a full mid-back stretch.',
    ],
    commonMistakes: [
      { mistake: 'Rocking torso backward using lower-back momentum', correction: 'Keep torso angle locked vertical—only arms and shoulder blades should travel.' },
      { mistake: 'Elbows flaring high with shrugged traps', correction: 'Keep shoulders depressed and sweep elbows along your sides.' },
    ],
    chainId: 'horizontal-pull',
    chainOrder: 1,
    progressionSlug: 'chest-supported-row',
    biomechanicsNote: 'Horizontal cable line provides uniform resistance across both peak protraction and full scapular retraction.',
  },
  {
    slug: 'chest-supported-row',
    name: 'Chest-Supported Incline Row',
    tagline: 'Zero-momentum upper-back hypertrophy row removing lower-back fatigue.',
    primaryMuscles: ['mid-back', 'rear-delts'],
    secondaryMuscles: ['lats', 'traps', 'biceps'],
    equipment: 'Dumbbell',
    difficulty: 'Intermediate',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '2-1-1-1',
    recommendedReps: '8–12',
    restSeconds: 105,
    breathing: 'Exhale driving elbows upward and back; inhale returning bells into deep stretch.',
    movementPattern: 'horizontal-pull',
    phases: [
      { name: 'Bench Anchor', range: [0, 0.18], cue: 'Lie prone on 30° bench with sternum planted and arms hanging vertically.', angleNote: 'Bench 30° incline' },
      { name: 'Concentric Row', range: [0.18, 0.52], cue: 'Pull dumbbells toward hips/ribs with elbows angled 45° out.', angleNote: '45° humerus path' },
      { name: 'Top Pause', range: [0.52, 0.68], cue: 'Pinch rhomboids and rear delts tightly without lifting chest off pad.', angleNote: 'Sternum glued' },
      { name: 'Stretch Return', range: [0.68, 1], cue: 'Lower slowly for 2 seconds allowing shoulder blades to open around pad.', angleNote: 'Full protraction' },
    ],
    formSteps: [
      'Set an incline bench to 30° and lie face-down with feet braced firmly on the floor.',
      'Let dumbbells hang straight down until shoulder blades stretch fully apart.',
      'Row bells smoothly back toward your ribs while keeping elbows at a 45° angle.',
      'Pause 1 second at top contraction without peeling your chest off the bench.',
      'Lower slowly back to full hang before starting the next repetition.',
    ],
    commonMistakes: [
      { mistake: 'Heaving chest off the pad to jerk heavier bells', correction: 'Reduce load 10% and keep sternum glued to the bench throughout the set.' },
      { mistake: 'Curling bells toward shoulders with biceps', correction: 'Think of pulling elbows backward toward your pockets.' },
    ],
    chainId: 'horizontal-pull',
    chainOrder: 2,
    regressionSlug: 'seated-cable-row',
    progressionSlug: 'barbell-bent-over-row',
    biomechanicsNote: 'External thoracic support eliminates axial spinal fatigue, isolating rhomboids, mid-traps, and posterior delts.',
  },
  {
    slug: 'barbell-bent-over-row',
    name: 'Bent-Over Barbell Row',
    tagline: 'Heavy free-weight row pairing upper-back power with isometric hip-hinge strength.',
    primaryMuscles: ['mid-back', 'lats', 'traps'],
    secondaryMuscles: ['lower-back', 'rear-delts', 'hamstrings', 'biceps'],
    equipment: 'Barbell',
    difficulty: 'Advanced',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '2-1-1-0',
    recommendedReps: '6–10',
    restSeconds: 150,
    breathing: 'Brace abdominals before hinging; exhale on pull to ribs; re-brace briefly at hang.',
    movementPattern: 'horizontal-pull',
    phases: [
      { name: 'Hinge Anchor', range: [0, 0.18], cue: 'Hinge hips back until torso is 35°–45° above horizontal; brace spine.', angleNote: 'Torso 40° angle' },
      { name: 'Explosive Pull', range: [0.18, 0.5], cue: 'Row bar cleanly to lower ribs keeping elbows tucked ~45°.', angleNote: 'Bar over mid-foot' },
      { name: 'Rib Contact', range: [0.5, 0.65], cue: 'Hold brief contraction at torso without bouncing hips upright.', angleNote: 'Zero torso bob' },
      { name: 'Eccentric', range: [0.65, 1], cue: 'Lower barbell smoothly to straight arms while preserving hinge angle.', angleNote: 'Isometric erectors' },
    ],
    formSteps: [
      'Hold barbell slightly wider than shoulder width and hinge back to a 40° torso angle.',
      'Lock hamstrings, glutes, and abdominals so your back angle stays motionless.',
      'Row the bar briskly into your lower ribs/upper abdomen while squeezing shoulder blades.',
      'Pause briefly at contact, resisting any upward torso heave.',
      'Lower under 2-second control to full elbow extension while keeping bar close to legs.',
    ],
    commonMistakes: [
      { mistake: 'Standing nearly upright (70°+) and turning into a shrug', correction: 'Hinge deeper to 35°–45° so horizontal pulling fibers bear the load.' },
      { mistake: 'Rounding lower back as fatigue sets in', correction: 'End the set or reset on the floor once lumbar neutrality starts to soften.' },
    ],
    chainId: 'horizontal-pull',
    chainOrder: 3,
    regressionSlug: 'chest-supported-row',
    biomechanicsNote: 'Demands sustained isometric erector spinae torque while generating high concentric pulling power.',
  },

  // VERTICAL PUSH CHAIN
  {
    slug: 'seated-dumbbell-press',
    name: 'Seated Dumbbell Overhead Press',
    tagline: 'Supported overhead press targeting anterior and lateral deltoids in the scapular plane.',
    primaryMuscles: ['front-delts', 'side-delts'],
    secondaryMuscles: ['triceps', 'traps'],
    equipment: 'Dumbbell',
    difficulty: 'Beginner',
    mechanics: 'Compound',
    force: 'Push',
    tempo: '2-1-1-0',
    recommendedReps: '8–12',
    restSeconds: 120,
    breathing: 'Inhale lowering bells to ear level; exhale pressing smoothly overhead.',
    movementPattern: 'vertical-push',
    phases: [
      { name: 'Scapular Plane Setup', range: [0, 0.16], cue: 'Set bench to 80°, hold bells at ear level with elbows 30° forward.', angleNote: '30° scapular plane' },
      { name: 'Concentric Press', range: [0.16, 0.52], cue: 'Press upward smoothly keeping forearms vertical and ribs stacked.', angleNote: 'Vertical forearms' },
      { name: 'Overhead Lock', range: [0.52, 0.66], cue: 'Finish with biceps beside ears and shoulder blades upwardly rotated.', angleNote: 'Full upward rotation' },
      { name: 'Eccentric', range: [0.66, 1], cue: 'Lower slowly over 2 seconds to shoulder level without flaring ribs.', angleNote: 'Controlled depth' },
    ],
    formSteps: [
      'Set back pad one notch below vertical (80°) and plant feet firmly on the floor.',
      'Hold dumbbells at ear height with elbows angled ~30° forward of your torso.',
      'Brace core to keep lower back flush against the pad without excessive arching.',
      'Press smoothly overhead until arms extend fully without smashing bells together.',
      'Lower under control over 2 seconds back to ear height.',
    ],
    commonMistakes: [
      { mistake: 'Flaring elbows straight back in line with ears', correction: 'Bring elbows 30° forward into the scapular plane for pain-free subacromial clearance.' },
      { mistake: 'Ribcage flaring off the bench pad', correction: 'Exhale gently to pull ribs down and engage abs before pressing.' },
    ],
    chainId: 'vertical-push',
    chainOrder: 1,
    progressionSlug: 'standing-overhead-press',
    biomechanicsNote: 'Pressing in the 30° scapular plane aligns the humeral head cleanly inside the glenoid fossa.',
  },
  {
    slug: 'standing-overhead-press',
    name: 'Standing Barbell Overhead Press',
    tagline: 'Strict full-body vertical press forging shoulder strength and midline rigidity.',
    primaryMuscles: ['front-delts', 'side-delts'],
    secondaryMuscles: ['triceps', 'traps', 'abs', 'glutes'],
    equipment: 'Barbell',
    difficulty: 'Intermediate',
    mechanics: 'Compound',
    force: 'Push',
    tempo: '2-0-1-1',
    recommendedReps: '5–8',
    restSeconds: 180,
    breathing: 'Inhale and brace glutes/abs at front rack; press past forehead and exhale at top.',
    movementPattern: 'vertical-push',
    phases: [
      { name: 'Front Rack Stack', range: [0, 0.18], cue: 'Grip just outside shoulders, elbows slightly ahead of bar, glutes tight.', angleNote: 'Forearms stacked' },
      { name: 'Clear Face', range: [0.18, 0.45], cue: 'Tuck chin slightly back so bar travels in a laser-straight vertical line.', angleNote: 'Vertical bar path' },
      { name: 'Window Lockout', range: [0.45, 0.68], cue: 'Push head gently through window once bar clears forehead; shrug slightly.', angleNote: 'Stacked over mid-foot' },
      { name: 'Eccentric', range: [0.68, 1], cue: 'Guide bar straight back down to clavicles with elbows forward.', angleNote: 'Zero knee dip' },
    ],
    formSteps: [
      'Unrack bar onto upper chest with hands just outside shoulder width and wrists neutral.',
      'Squeeze glutes and quads firmly to build an immovable lower-body pedestal.',
      'Retract chin slightly and press bar straight vertically—never looping it forward.',
      'Once bar passes your forehead, shift torso subtly under bar so it stacks over heels.',
      'Lower cleanly back to collarbone shelf without leaning backward.',
    ],
    commonMistakes: [
      { mistake: 'Leaning back like an incline press', correction: 'Lock glutes and quads tight and brace ribs downward before initiating press.' },
      { mistake: 'Bar looping forward around the nose', correction: 'Tuck chin back slightly so the bar rises directly vertically over mid-foot.' },
    ],
    chainId: 'vertical-push',
    chainOrder: 2,
    regressionSlug: 'seated-dumbbell-press',
    biomechanicsNote: 'Demands whole-body kinetic-chain stiffness from foot tripod through glutes and abs to overhead lockout.',
  },

  // ISOLATION PRECISION MOVES (Arms, Side Delts, Calves)
  {
    slug: 'cable-lateral-raise',
    name: 'Wrist-Height Cable Lateral Raise',
    tagline: 'Constant-tension abduction sculpting medial deltoid width from stretched range.',
    primaryMuscles: ['side-delts'],
    secondaryMuscles: ['traps', 'front-delts'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    mechanics: 'Isolation',
    force: 'Pull',
    tempo: '2-1-1-0',
    recommendedReps: '12–18',
    restSeconds: 60,
    breathing: 'Exhale sweeping arm outward in the scapular plane; inhale resisting back across thigh.',
    movementPattern: 'vertical-push',
    phases: [
      { name: 'Cross-Body Tension', range: [0, 0.18], cue: 'Set pulley to wrist height so cable pulls horizontally across body.', angleNote: 'Pulley at hip/wrist' },
      { name: 'Scapular Sweep', range: [0.18, 0.52], cue: 'Reach knuckle outward toward wall at 20° forward angle.', angleNote: '20° scapular arc' },
      { name: 'Shoulder Height', range: [0.52, 0.68], cue: 'Pause at 85°–90° abduction with traps completely relaxed.', angleNote: 'Arm parallel to floor' },
      { name: 'Eccentric', range: [0.68, 1], cue: 'Lower slowly over 2 seconds across thigh keeping cable taut.', angleNote: 'Full stretch tension' },
    ],
    formSteps: [
      'Position cable pulley at wrist/hip height rather than the floor for peak stretched-position tension.',
      'Stand sideways to the stack, gripping handle with far hand and keeping torso steady.',
      'Sweep arm outward and slightly forward (~20°), thinking of reaching away rather than lifting up.',
      'Stop cleanly at shoulder height to prevent upper traps from taking over.',
      'Lower slowly across your body for 2 full seconds maintaining constant load.',
    ],
    commonMistakes: [
      { mistake: 'Shrugging upper traps to hoist heavy weight', correction: 'Think of pushing your hand away toward the opposite wall rather than lifting upward.' },
      { mistake: 'Internally rotating thumb downward (pouring pitcher)', correction: 'Keep thumb neutral or slightly elevated to avoid shoulder impingement.' },
    ],
    chainId: 'vertical-push',
    chainOrder: 3,
    regressionSlug: 'seated-dumbbell-press',
    biomechanicsNote: 'Hip-height pulley aligns the cable line perpendicular to the humerus at the start, eliminating the dumbbell dead zone.',
  },
  {
    slug: 'incline-dumbbell-curl',
    name: 'Incline Bench Dumbbell Curl',
    tagline: 'Shoulder-extended curl targeting maximal long-head biceps stretch.',
    primaryMuscles: ['biceps'],
    secondaryMuscles: ['forearms'],
    equipment: 'Dumbbell',
    difficulty: 'Intermediate',
    mechanics: 'Isolation',
    force: 'Pull',
    tempo: '3-1-1-0',
    recommendedReps: '10–14',
    restSeconds: 75,
    breathing: 'Exhale curling bells with supinated palms; inhale over 3-second stretch.',
    movementPattern: 'curl',
    phases: [
      { name: 'Extended Hang', range: [0, 0.18], cue: 'Sit on 45° bench letting elbows hang directly behind torso.', angleNote: 'Shoulder 35° extension' },
      { name: 'Supinated Curl', range: [0.18, 0.54], cue: 'Flex elbows while rotating pinkies subtly upward without drifting elbows forward.', angleNote: 'Upper arm pinned' },
      { name: 'Peak Flexion', range: [0.54, 0.68], cue: 'Squeeze biceps hard at 135° elbow flexion without resting bells on shoulders.', angleNote: 'Constant tension' },
      { name: 'Slow Eccentric', range: [0.68, 1], cue: 'Lower over 3 full seconds to straight arms for full long-head stretch.', angleNote: 'Full extension' },
    ],
    formSteps: [
      'Set bench to 45° and lean back with shoulder blades flat against pad.',
      'Allow arms to hang straight down behind your ribcage with palms facing forward.',
      'Curl smoothly while keeping upper arms pinned behind your torso.',
      'Pause 1 second near top flexion without losing tension at the very top.',
      'Lower slowly over 3 full seconds until triceps gently engage at full extension.',
    ],
    commonMistakes: [
      { mistake: 'Swinging elbows forward in front of ribs', correction: 'Keep upper arms pointing straight at the floor throughout the entire set.' },
      { mistake: 'Stopping short of full elbow extension', correction: 'Extend arms fully at the bottom to maximize stretch-mediated biceps growth.' },
    ],
    chainId: 'horizontal-pull',
    chainOrder: 4,
    regressionSlug: 'seated-cable-row',
    biomechanicsNote: 'Because the biceps long head crosses the shoulder joint, placing the humerus behind the torso pre-stretches the muscle.',
  },
  {
    slug: 'overhead-cable-triceps-extension',
    name: 'Overhead Cable Triceps Extension',
    tagline: 'Long-head triceps isolator leveraging shoulder flexion for superior hypertrophy.',
    primaryMuscles: ['triceps'],
    secondaryMuscles: ['abs'],
    equipment: 'Cable',
    difficulty: 'Beginner',
    mechanics: 'Isolation',
    force: 'Push',
    tempo: '3-1-1-0',
    recommendedReps: '10–15',
    restSeconds: 75,
    breathing: 'Exhale extending forearms overhead; inhale slowly into deep behind-head stretch.',
    movementPattern: 'extension',
    phases: [
      { name: 'Staggered Anchor', range: [0, 0.16], cue: 'Face away from mid-height pulley in a staggered stance, elbows high.', angleNote: 'Shoulder 140° flexion' },
      { name: 'Deep Stretch', range: [0.16, 0.5], cue: 'Allow forearms to fold fully behind head under controlled cable pull.', angleNote: 'Full triceps stretch' },
      { name: 'Extension Drive', range: [0.5, 0.82], cue: 'Extend elbows cleanly along fixed upper-arm axis without flaring wide.', angleNote: 'Elbows fixed' },
      { name: 'Peak Lockout', range: [0.82, 1], cue: 'Hold full triceps lockout for 1 second with braced core.', angleNote: '180° elbow lock' },
    ],
    formSteps: [
      'Attach a long rope to a waist-high pulley and face away in a split stance.',
      'Raise elbows beside your ears and lock upper arms in position.',
      'Let rope pull hands cleanly behind your head until elbows reach deep flexion.',
      'Extend forearms smoothly forward and upward to full lockout.',
      'Resist the rope back into full stretch over a controlled 3-second eccentric.',
    ],
    commonMistakes: [
      { mistake: 'Flaring elbows outward and pressing like a chest fly', correction: 'Keep elbows fixed pointing forward-upward like hinges.' },
      { mistake: 'Hyperextending lower back to counterbalance cable', correction: 'Lean torso subtly forward 15° and brace abdominals.' },
    ],
    chainId: 'horizontal-push',
    chainOrder: 5,
    regressionSlug: 'push-up',
    biomechanicsNote: 'Overhead shoulder flexion lengthens the biarticular long head of triceps, yielding greater hypertrophy than pushdowns.',
  },
  {
    slug: 'standing-calf-raise',
    name: 'Paused Standing Calf Raise',
    tagline: 'Straight-knee gastrocnemius builder emphasizing bottom stretch pause.',
    primaryMuscles: ['calves'],
    secondaryMuscles: [],
    equipment: 'Machine',
    difficulty: 'Beginner',
    mechanics: 'Isolation',
    force: 'Push',
    tempo: '3-2-1-1',
    recommendedReps: '10–16',
    restSeconds: 60,
    breathing: 'Exhale rising cleanly onto big-toe ball; inhale slowly sinking into heel stretch.',
    movementPattern: 'calf',
    phases: [
      { name: 'Deep Stretch Pause', range: [0, 0.28], cue: 'Hold 2 full seconds at maximum ankle dorsiflexion to kill Achilles bounce.', angleNote: 'Full dorsiflexion' },
      { name: 'Plantar Drive', range: [0.28, 0.58], cue: 'Press through big toe and 2nd metatarsal without rolling ankles outward.', angleNote: 'Knee locked straight' },
      { name: 'Peak Contraction', range: [0.58, 0.72], cue: 'Squeeze gastrocnemius at top height for 1 full second.', angleNote: 'Full plantarflexion' },
      { name: 'Controlled Lower', range: [0.72, 1], cue: 'Descend smoothly over 3 seconds back into bottom stretch.', angleNote: 'Zero bounce' },
    ],
    formSteps: [
      'Position balls of feet firmly on the elevated block with knees straight (not hyperextended).',
      'Lower heels smoothly until you feel a deep stretch across the calves and pause 2 full seconds.',
      'Drive forcefully upward through the balls of your big toes to peak height.',
      'Hold top contraction for 1 full second before descending over 3 seconds.',
      'Avoid bouncing out of the bottom—elastic Achilles rebound robs muscular tension.',
    ],
    commonMistakes: [
      { mistake: 'Bouncing rapidly at the bottom', correction: 'Enforce a strict 2-second dead pause in dorsiflexion on every repetition.' },
      { mistake: 'Rolling weight onto pinky toes', correction: 'Focus pressure directly through the first and second metatarsal heads.' },
    ],
    chainId: 'squat-pattern',
    chainOrder: 4,
    regressionSlug: 'goblet-squat',
    biomechanicsNote: 'Extended knees keep the biarticular gastrocnemius lengthened, maximizing force output over seated bent-knee variations.',
  },

  // ANTERIOR CORE CHAIN
  {
    slug: 'dead-bug-press',
    name: 'Hollow Dead Bug',
    tagline: 'Precision anti-extension core drill wiring rib-to-pelvis stability.',
    primaryMuscles: ['abs'],
    secondaryMuscles: ['obliques'],
    equipment: 'Bodyweight',
    difficulty: 'Beginner',
    mechanics: 'Isolation',
    force: 'Static',
    tempo: '3-1-2-0',
    recommendedReps: '8–12 / side',
    restSeconds: 60,
    breathing: 'Exhale long and steady as opposite arm and leg extend—keep lower back pressed flat.',
    movementPattern: 'core',
    phases: [
      { name: 'Lumbar Imprint', range: [0, 0.2], cue: 'Press lower back gently into floor; stack knees over hips at 90°.', angleNote: 'Pelvis neutral/tucked' },
      { name: 'Contralateral Reach', range: [0.2, 0.58], cue: 'Extend opposite heel and arm long while keeping ribs anchored down.', angleNote: 'Zero lumbar gap' },
      { name: 'Extended Hold', range: [0.58, 0.72], cue: 'Hover heel 8 cm off floor with complete exhaled abdominal tension.', angleNote: 'Max anti-extension' },
      { name: 'Return', range: [0.72, 1], cue: 'Draw knee and arm smoothly back to center on controlled inhale.', angleNote: 'Controlled tempo' },
    ],
    formSteps: [
      'Lie supine with arms pointing straight at the ceiling and hips/knees bent at 90°.',
      'Exhale fully to draw lower ribs down and gently flatten lower back against the mat.',
      'Slowly extend your right leg and left arm toward the floor while exhaling.',
      'Stop immediately before your lower back tries to arch off the ground.',
      'Pause 1 second at full reach, inhale smoothly, and return to start before alternating.',
    ],
    commonMistakes: [
      { mistake: 'Lower back arching off the floor as leg lowers', correction: 'Reduce leg reach height until abs can hold lumbar imprint effortlessly.' },
      { mistake: 'Rushing repetitions with held breath', correction: 'Pair every reach with a slow 3-second audible exhale through pursed lips.' },
    ],
    chainId: 'anterior-core',
    chainOrder: 1,
    progressionSlug: 'ab-wheel-rollout',
    biomechanicsNote: 'Trains transverse abdominis and rectus abdominis to resist lumbar extension under dynamic limb leverage.',
  },
  {
    slug: 'ab-wheel-rollout',
    name: 'Kneeling Ab Wheel Rollout',
    tagline: 'Long-lever anti-extension core movement generating massive rectus tension.',
    primaryMuscles: ['abs', 'obliques'],
    secondaryMuscles: ['lats', 'triceps'],
    equipment: 'Bodyweight',
    difficulty: 'Intermediate',
    mechanics: 'Compound',
    force: 'Static',
    tempo: '3-1-2-0',
    recommendedReps: '8–14',
    restSeconds: 90,
    breathing: 'Inhale before rolling out, hold tight anterior brace through reach, exhale pulling back.',
    movementPattern: 'core',
    phases: [
      { name: 'Pelvic Tuck', range: [0, 0.18], cue: 'Squeeze glutes and posteriorly tilt pelvis into subtle hollow curve.', angleNote: 'Hollow torso' },
      { name: 'Rollout Reach', range: [0.18, 0.55], cue: 'Shift hips forward with arms simultaneously—never leave hips behind.', angleNote: 'Hips extend evenly' },
      { name: 'Full Lever Hold', range: [0.55, 0.7], cue: 'Pause 1 second at max controlled extension with zero lower-back sag.', angleNote: 'Peak lever torque' },
      { name: 'Lat & Ab Pull', range: [0.7, 1], cue: 'Initiate return by curling ribs toward pelvis and pressing down with lats.', angleNote: 'No hip-hinge cheat' },
    ],
    formSteps: [
      'Kneel on a mat gripping wheel handles directly below shoulders with arms straight.',
      'Tuck your pelvis under and squeeze glutes firmly before moving an inch.',
      'Roll forward slowly so hips and shoulders travel together as one rigid plank.',
      'Pause 1 second at your furthest pain-free extension without letting lumbar spine dip.',
      'Pull back using abs and lats, stopping just short of vertical to keep continuous tension.',
    ],
    commonMistakes: [
      { mistake: 'Leaving hips stacked over knees and only moving arms', correction: 'Allow hips to open smoothly forward so your entire torso lowers toward parallel.' },
      { mistake: 'Lower back collapsing into banana curve', correction: 'Shorten rollout range or roll toward a wall stopper until strength builds.' },
    ],
    chainId: 'anterior-core',
    chainOrder: 2,
    regressionSlug: 'dead-bug-press',
    progressionSlug: 'hanging-leg-raise',
    biomechanicsNote: 'Increasing horizontal distance from knees to hands multiplies gravitational torque exponentially across the anterior wall.',
  },
  {
    slug: 'hanging-leg-raise',
    name: 'Strict Hanging Leg Raise',
    tagline: 'Full spinal-flexion abdominal movement eliminating momentum and hip-flexor takeover.',
    primaryMuscles: ['abs', 'obliques'],
    secondaryMuscles: ['forearms', 'lats'],
    equipment: 'Bodyweight',
    difficulty: 'Advanced',
    mechanics: 'Compound',
    force: 'Pull',
    tempo: '2-1-2-0',
    recommendedReps: '8–15',
    restSeconds: 90,
    breathing: 'Exhale forcefully while curling pelvis upward toward ribs; inhale smoothly lowering legs.',
    movementPattern: 'core',
    phases: [
      { name: 'Dead-Still Hang', range: [0, 0.18], cue: 'Depress shoulders gently and stop all body sway before lifting.', angleNote: 'Zero swing' },
      { name: 'Pelvic Curl', range: [0.18, 0.54], cue: 'Raise legs past 90° and actively curl tailbone upward toward ceiling.', angleNote: 'Lumbar flexion' },
      { name: 'Top Pause', range: [0.54, 0.68], cue: 'Hold curled pelvis at bar height for 1 second with abs compressed.', angleNote: 'Peak spinal flexion' },
      { name: 'Slow Lower', range: [0.68, 1], cue: 'Unfurl spine and lower legs over 2 full seconds without swinging back.', angleNote: 'Eccentric braking' },
    ],
    formSteps: [
      'Hang from a pull-up bar with shoulder-width grip and gently engaged lats.',
      'Keep legs straight (or knees tucked if scaling) and lift smoothly without kicking.',
      'Once thighs pass parallel, focus on curling your pelvis upward toward your ribcage.',
      'Pause 1 second at peak spinal flexion so rectus abdominis does the primary work.',
      'Lower slowly over 2 seconds, braking at the bottom to prevent any backward pendulum.',
    ],
    commonMistakes: [
      { mistake: 'Stopping at 90° with a flat lower back', correction: 'Actively curl tailbone upward past 90°—stopping flat mainly trains hip flexors.' },
      { mistake: 'Swinging torso backward to launch legs', correction: 'Pause briefly at the bottom of every rep to eliminate momentum.' },
    ],
    chainId: 'anterior-core',
    chainOrder: 3,
    regressionSlug: 'ab-wheel-rollout',
    biomechanicsNote: 'True rectus abdominis dynamic shortening requires posterior pelvic tilt and lumbar flexion above 90° hip angle.',
  },
];

export const EXERCISE_MAP: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((ex) => [ex.slug, ex])
);

export const EQUIPMENT_LIST: EquipmentType[] = [
  'Barbell',
  'Dumbbell',
  'Cable',
  'Bodyweight',
  'Kettlebell',
  'Machine',
];

export const DIFFICULTY_LIST: DifficultyLevel[] = ['Beginner', 'Intermediate', 'Advanced'];
