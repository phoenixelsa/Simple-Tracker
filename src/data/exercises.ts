import { SHORTS } from './tutorials'
// Exercise library. `equip` lists the equipment an exercise needs: every
// item in one inner list must be available (any inner list is enough).
export type Pattern =
  | 'squat' | 'hinge' | 'bridge' | 'lunge' | 'kneeExt' | 'kneeFlex' | 'abduct'
  | 'calf' | 'hPush' | 'vPush' | 'hPull' | 'vPull' | 'lateral' | 'rearDelt'
  | 'biceps' | 'triceps' | 'core' | 'backExt' | 'kickback' | 'adduct' | 'fly'

export type Muscle =
  | 'Glutes' | 'Glute medius' | 'Hamstrings' | 'Quads' | 'Calves' | 'Adductors'
  | 'Chest' | 'Back' | 'Lats' | 'Side delts' | 'Front delts' | 'Rear delts'
  | 'Biceps' | 'Triceps' | 'Core' | 'Lower back'

export type Avoid = 'knees' | 'back' | 'shoulders' | 'wrists'

export interface Exercise {
  id: string
  name: string
  pattern: Pattern
  primary: Muscle[]
  secondary: Muscle[]
  equip: string[][]
  hard?: Avoid[]
  cues: string[]
  custom?: boolean
}

export const EQUIPMENT: { group: string; items: string[] }[] = [
  { group: 'Free weights', items: ['Barbell', 'Dumbbells', 'EZ bar', 'Kettlebells', 'Trap bar', 'Plates'] },
  { group: 'Racks and benches', items: ['Squat rack', 'Flat bench', 'Adjustable bench', 'Pull-up bar', 'Dip bars'] },
  { group: 'Leg machines', items: ['Leg press', 'Hack squat', 'Smith machine', 'Hip thrust machine', 'Leg extension', 'Leg curl', 'Abductor machine', 'Adductor machine', 'Calf raise machine', 'Glute kickback machine'] },
  { group: 'Upper body machines', items: ['Chest press machine', 'Pec deck', 'Shoulder press machine', 'Lateral raise machine', 'Lat pulldown', 'Seated row', 'Assisted pull-up'] },
  { group: 'Cables and other', items: ['Cable station', 'Bands', 'Back extension bench', 'TRX', 'Landmine'] },
]

const homeKit = ['Bodyweight', 'Bands', 'Dumbbells']
const basicKit = [...homeKit, 'Barbell', 'Plates', 'Squat rack', 'Flat bench', 'Adjustable bench', 'Pull-up bar', 'Cable station', 'Lat pulldown', 'Leg press', 'Leg curl', 'Leg extension', 'EZ bar']
const bigKit = [...basicKit, 'Kettlebells', 'Trap bar', 'Dip bars', 'Hack squat', 'Smith machine', 'Hip thrust machine', 'Abductor machine', 'Adductor machine', 'Calf raise machine', 'Glute kickback machine', 'Chest press machine', 'Pec deck', 'Shoulder press machine', 'Lateral raise machine', 'Seated row', 'Assisted pull-up', 'Back extension bench']

export const GYM_PRESETS: Record<'home' | 'basic' | 'big', { label: string; sub: string; items: string[] }> = {
  home: { label: 'Home', sub: 'Bodyweight, bands, maybe dumbbells', items: homeKit },
  basic: { label: 'Basic gym', sub: 'Barbell, rack, dumbbells, cable, lat pulldown, leg press, leg curl', items: basicKit },
  big: { label: 'Big gym', sub: 'Everything in a basic gym plus hack squat, Smith machine, hip thrust machine, pec deck, abductor and more', items: bigKit },
}

const E = (
  id: string, name: string, pattern: Pattern, primary: Muscle[], secondary: Muscle[],
  equip: string[][], cues: string[], hard: Avoid[] = [],
): Exercise => ({ id, name, pattern, primary, secondary, equip, cues, hard })

export const EXERCISES: Exercise[] = [
  // Glutes and hips
  E('bb-hip-thrust', 'Barbell hip thrust', 'bridge', ['Glutes'], ['Hamstrings'], [['Barbell', 'Flat bench'], ['Barbell', 'Adjustable bench']], ['Upper back on the bench, bar over your hip crease.', 'Drive through your heels and squeeze your glutes at the top.', 'Chin tucked, ribs down. Pause for 1 second.']),
  E('machine-hip-thrust', 'Hip thrust machine', 'bridge', ['Glutes'], ['Hamstrings'], [['Hip thrust machine']], ['Pad across your hips, feet shoulder-width.', 'Push hips up until your body is flat.', 'Squeeze 1 second, lower slowly.']),
  E('db-hip-thrust', 'Dumbbell hip thrust', 'bridge', ['Glutes'], ['Hamstrings'], [['Dumbbells', 'Flat bench'], ['Dumbbells', 'Adjustable bench']], ['Hold the dumbbell on your hips.', 'Drive through your heels.', 'Keep your shins vertical at the top.']),
  E('glute-bridge', 'Glute bridge', 'bridge', ['Glutes'], ['Hamstrings'], [['Bodyweight']], ['Lie on your back, feet flat.', 'Push your hips up and squeeze.', 'Lower slowly. Add a band above the knees to make it harder.']),
  E('sl-hip-thrust', 'Single-leg hip thrust', 'bridge', ['Glutes'], ['Glute medius', 'Hamstrings'], [['Flat bench'], ['Adjustable bench'], ['Bodyweight']], ['One foot down, other knee pulled in.', 'Keep your hips level as you rise.', 'Finish all reps, then switch legs.']),
  E('cable-kickback', 'Cable glute kickback', 'kickback', ['Glutes'], [], [['Cable station']], ['Ankle strap on, hinge forward slightly.', 'Kick back and up, squeezing your glute.', 'Do not arch your lower back.']),
  E('machine-kickback', 'Glute kickback machine', 'kickback', ['Glutes'], [], [['Glute kickback machine']], ['Chest on the pad, foot on the plate.', 'Push back until your hip is straight.', 'Control the way down.']),
  E('band-kickback', 'Banded kickback', 'kickback', ['Glutes'], [], [['Bands']], ['On all fours, band around your feet.', 'Kick one leg back and up.', 'Keep your back flat.']),
  E('abductor-machine', 'Abductor machine', 'abduct', ['Glute medius'], ['Glutes'], [['Abductor machine']], ['Sit tall or lean forward slightly for more glute.', 'Push your knees out and hold 1 second.', 'Control the return.']),
  E('band-abduction', 'Banded seated abduction', 'abduct', ['Glute medius'], ['Glutes'], [['Bands']], ['Band above your knees, sit on the edge of a bench.', 'Push your knees out hard.', 'Hold 1 second at the widest point.']),
  E('side-lying-abduction', 'Side-lying abduction', 'abduct', ['Glute medius'], [], [['Bodyweight']], ['Lie on your side, bottom knee bent.', 'Lift your top leg, toes slightly down.', 'Slow on the way down.']),
  E('cable-abduction', 'Cable standing abduction', 'abduct', ['Glute medius'], ['Glutes'], [['Cable station']], ['Ankle strap on the outside leg.', 'Lift the leg out to the side.', 'Stay tall, no leaning.']),
  E('adductor-machine', 'Adductor machine', 'adduct', ['Adductors'], [], [['Adductor machine']], ['Sit tall.', 'Squeeze your knees together.', 'Control the return.']),
  // Legs
  E('back-squat', 'Barbell back squat', 'squat', ['Quads', 'Glutes'], ['Adductors', 'Core'], [['Barbell', 'Squat rack']], ['Bar on your upper back, feet shoulder-width.', 'Sit down between your heels, chest up.', 'Drive up through your whole foot.'], ['knees', 'back']),
  E('hack-squat', 'Hack squat', 'squat', ['Quads', 'Glutes'], [], [['Hack squat']], ['Back flat on the pad.', 'Feet a little forward for more glutes.', 'Go as deep as you can control.'], ['knees']),
  E('leg-press', 'Leg press', 'squat', ['Quads', 'Glutes'], ['Adductors'], [['Leg press']], ['Feet high and wide on the platform for more glutes.', 'Lower until your knees are near your chest.', 'Do not lock your knees at the top.']),
  E('smith-squat', 'Smith machine squat', 'squat', ['Quads', 'Glutes'], [], [['Smith machine']], ['Feet slightly in front of the bar.', 'Sit back and down.', 'Push through your heels.'], ['knees']),
  E('goblet-squat', 'Goblet squat', 'squat', ['Quads', 'Glutes'], ['Core'], [['Dumbbells'], ['Kettlebells']], ['Hold the weight at your chest.', 'Sit down between your knees.', 'Keep your chest tall.']),
  E('sumo-squat', 'Dumbbell sumo squat', 'squat', ['Glutes', 'Adductors'], ['Quads'], [['Dumbbells'], ['Kettlebells']], ['Wide stance, toes out.', 'Hold one dumbbell between your legs.', 'Sit straight down, knees track over toes.']),
  E('bw-squat', 'Bodyweight squat', 'squat', ['Quads', 'Glutes'], [], [['Bodyweight']], ['Feet shoulder-width.', 'Sit back and down.', 'Stand up tall and squeeze.']),
  E('bb-rdl', 'Barbell Romanian deadlift', 'hinge', ['Hamstrings', 'Glutes'], ['Lower back'], [['Barbell']], ['Soft knees, push your hips back.', 'Bar slides down your thighs.', 'Stop when you feel a hamstring stretch, then stand.'], ['back']),
  E('db-rdl', 'Dumbbell Romanian deadlift', 'hinge', ['Hamstrings', 'Glutes'], ['Lower back'], [['Dumbbells'], ['Kettlebells']], ['Hips back, flat back.', 'Dumbbells close to your legs.', 'Squeeze your glutes to stand.']),
  E('trap-bar-dl', 'Trap bar deadlift', 'hinge', ['Glutes', 'Quads', 'Hamstrings'], ['Lower back'], [['Trap bar']], ['Stand in the middle, grip the handles.', 'Push the floor away.', 'Stand tall, do not lean back.'], ['back']),
  E('cable-pull-through', 'Cable pull-through', 'hinge', ['Glutes', 'Hamstrings'], [], [['Cable station']], ['Face away from the cable, rope between legs.', 'Hips back, then snap forward.', 'Squeeze your glutes at the top.']),
  E('band-good-morning', 'Banded good morning', 'hinge', ['Hamstrings', 'Glutes'], [], [['Bands']], ['Band under feet and behind your neck.', 'Push hips back, flat back.', 'Stand up by squeezing your glutes.']),
  E('back-extension', 'Glute-focused back extension', 'backExt', ['Glutes', 'Hamstrings'], ['Lower back'], [['Back extension bench']], ['Round your upper back slightly, toes out.', 'Lower, then lift using your glutes.', 'Stop when your body is straight.']),
  E('bulgarian', 'Bulgarian split squat', 'lunge', ['Glutes', 'Quads'], ['Glute medius'], [['Dumbbells', 'Flat bench'], ['Dumbbells', 'Adjustable bench'], ['Flat bench'], ['Adjustable bench']], ['Back foot on the bench.', 'Lean forward slightly for more glutes.', 'Drop straight down, push through the front heel.'], ['knees']),
  E('db-lunge', 'Dumbbell walking lunge', 'lunge', ['Glutes', 'Quads'], [], [['Dumbbells']], ['Long steps.', 'Back knee nearly touches the floor.', 'Push through your front heel.'], ['knees']),
  E('reverse-lunge', 'Reverse lunge', 'lunge', ['Glutes', 'Quads'], [], [['Bodyweight']], ['Step back, lower straight down.', 'Front shin stays vertical.', 'Push back up through the front heel.']),
  E('step-up', 'Dumbbell step-up', 'lunge', ['Glutes', 'Quads'], [], [['Dumbbells', 'Flat bench']], ['Whole foot on the box or bench.', 'Drive up through that heel.', 'Lower slowly.']),
  E('leg-extension', 'Leg extension', 'kneeExt', ['Quads'], [], [['Leg extension']], ['Back flat on the pad.', 'Straighten your legs fully.', 'Lower slowly.']),
  E('leg-curl', 'Leg curl', 'kneeFlex', ['Hamstrings'], [], [['Leg curl']], ['Hips pressed into the pad.', 'Curl your heels toward your glutes.', 'Lower slowly.']),
  E('band-leg-curl', 'Banded leg curl', 'kneeFlex', ['Hamstrings'], [], [['Bands']], ['Lie face down, band around your ankles.', 'Curl your heels toward your glutes.', 'Lower slowly.']),
  E('calf-machine', 'Calf raise machine', 'calf', ['Calves'], [], [['Calf raise machine']], ['Full stretch at the bottom.', 'Rise as high as you can.', 'Pause at the top.']),
  E('db-calf', 'Dumbbell calf raise', 'calf', ['Calves'], [], [['Dumbbells'], ['Bodyweight']], ['Stand on a step edge.', 'Full stretch, then rise high.', 'Pause at the top.']),
  // Upper push
  E('bb-bench', 'Barbell bench press', 'hPush', ['Chest'], ['Triceps', 'Front delts'], [['Barbell', 'Flat bench']], ['Shoulder blades pinched, feet planted.', 'Lower to mid-chest.', 'Press up and slightly back.'], ['shoulders', 'wrists']),
  E('db-bench', 'Dumbbell bench press', 'hPush', ['Chest'], ['Triceps', 'Front delts'], [['Dumbbells', 'Flat bench'], ['Dumbbells', 'Adjustable bench']], ['Elbows about 45 degrees from your body.', 'Lower to the sides of your chest.', 'Press up together.']),
  E('incline-db', 'Incline dumbbell press', 'hPush', ['Chest', 'Front delts'], ['Triceps'], [['Dumbbells', 'Adjustable bench']], ['Bench at about 30 degrees.', 'Lower to your upper chest.', 'Press up and in.']),
  E('machine-chest', 'Chest press machine', 'hPush', ['Chest'], ['Triceps'], [['Chest press machine']], ['Handles at mid-chest height.', 'Press out without locking elbows.', 'Control the return.']),
  E('push-up', 'Push-up', 'hPush', ['Chest'], ['Triceps', 'Core'], [['Bodyweight']], ['Hands under your shoulders, body straight.', 'Lower your chest to the floor.', 'Do them on your knees if needed.'], ['wrists']),
  E('pec-deck', 'Pec deck', 'fly', ['Chest'], [], [['Pec deck']], ['Slight bend in your elbows.', 'Bring the handles together.', 'Slow on the way back.']),
  E('db-shoulder-press', 'Seated dumbbell shoulder press', 'vPush', ['Front delts', 'Side delts'], ['Triceps'], [['Dumbbells', 'Adjustable bench'], ['Dumbbells']], ['Back against the bench.', 'Press up without arching.', 'Lower to ear level.'], ['shoulders']),
  E('machine-shoulder', 'Shoulder press machine', 'vPush', ['Front delts', 'Side delts'], ['Triceps'], [['Shoulder press machine']], ['Handles at shoulder height.', 'Press up, do not lock out.', 'Control the way down.'], ['shoulders']),
  E('db-lateral', 'Dumbbell lateral raise', 'lateral', ['Side delts'], [], [['Dumbbells']], ['Slight lean forward.', 'Lead with your elbows, raise to shoulder height.', 'Lower slowly, no swinging.']),
  E('cable-lateral', 'Cable lateral raise', 'lateral', ['Side delts'], [], [['Cable station']], ['Cable low, handle across your body.', 'Raise out to shoulder height.', 'Slow on the way down.']),
  E('machine-lateral', 'Lateral raise machine', 'lateral', ['Side delts'], [], [['Lateral raise machine']], ['Pads on the outside of your arms.', 'Raise to shoulder height.', 'Pause, lower slowly.']),
  E('band-lateral', 'Banded lateral raise', 'lateral', ['Side delts'], [], [['Bands']], ['Stand on the band.', 'Raise your arms out to the side.', 'Control the way down.']),
  // Upper pull
  E('lat-pulldown', 'Lat pulldown', 'vPull', ['Lats', 'Back'], ['Biceps'], [['Lat pulldown'], ['Cable station']], ['Grip a little wider than shoulders.', 'Pull the bar to your upper chest.', 'Squeeze your shoulder blades down.']),
  E('assisted-pullup', 'Assisted pull-up', 'vPull', ['Lats', 'Back'], ['Biceps'], [['Assisted pull-up']], ['Knees on the pad.', 'Pull your chest to the bar.', 'Lower all the way.']),
  E('band-pullup', 'Band-assisted pull-up', 'vPull', ['Lats', 'Back'], ['Biceps'], [['Pull-up bar', 'Bands'], ['Pull-up bar']], ['Band under your knee or foot.', 'Pull your chest to the bar.', 'Lower all the way.']),
  E('seated-row', 'Seated cable row', 'hPull', ['Back', 'Lats'], ['Biceps', 'Rear delts'], [['Seated row'], ['Cable station']], ['Sit tall, slight lean back.', 'Pull to your belly button.', 'Squeeze your shoulder blades.']),
  E('db-row', 'One-arm dumbbell row', 'hPull', ['Back', 'Lats'], ['Biceps'], [['Dumbbells', 'Flat bench'], ['Dumbbells']], ['Hand and knee on the bench.', 'Pull the dumbbell to your hip.', 'Lower with control.']),
  E('bb-row', 'Barbell bent-over row', 'hPull', ['Back', 'Lats'], ['Biceps', 'Rear delts'], [['Barbell']], ['Hinge forward, flat back.', 'Pull the bar to your lower ribs.', 'Lower with control.'], ['back']),
  E('band-row', 'Banded row', 'hPull', ['Back'], ['Biceps'], [['Bands']], ['Band around a post or your feet.', 'Pull elbows back.', 'Squeeze your shoulder blades.']),
  E('rear-delt-fly', 'Dumbbell rear delt fly', 'rearDelt', ['Rear delts'], ['Back'], [['Dumbbells']], ['Hinge forward.', 'Raise the dumbbells out wide.', 'Lead with your pinkies.']),
  E('face-pull', 'Cable face pull', 'rearDelt', ['Rear delts'], ['Back'], [['Cable station']], ['Rope at face height.', 'Pull toward your forehead, elbows high.', 'Squeeze and return slowly.']),
  E('reverse-pec-deck', 'Reverse pec deck', 'rearDelt', ['Rear delts'], ['Back'], [['Pec deck']], ['Face the pad.', 'Push the handles out and back.', 'Control the return.']),
  // Arms
  E('db-curl', 'Dumbbell curl', 'biceps', ['Biceps'], [], [['Dumbbells']], ['Elbows by your sides.', 'Curl up, turn your pinkies up.', 'Lower slowly.']),
  E('hammer-curl', 'Hammer curl', 'biceps', ['Biceps'], [], [['Dumbbells']], ['Palms facing each other.', 'Curl up without swinging.', 'Lower slowly.']),
  E('cable-curl', 'Cable curl', 'biceps', ['Biceps'], [], [['Cable station']], ['Elbows pinned.', 'Curl up, squeeze.', 'Lower slowly.']),
  E('band-curl', 'Banded curl', 'biceps', ['Biceps'], [], [['Bands']], ['Stand on the band.', 'Curl up.', 'Lower slowly.']),
  E('rope-pushdown', 'Rope triceps pushdown', 'triceps', ['Triceps'], [], [['Cable station']], ['Elbows by your sides.', 'Push down and spread the rope.', 'Return slowly.']),
  E('db-overhead-ext', 'Dumbbell overhead extension', 'triceps', ['Triceps'], [], [['Dumbbells']], ['Hold one dumbbell overhead.', 'Lower behind your head.', 'Straighten your arms.'], ['shoulders']),
  E('bench-dip', 'Bench dip', 'triceps', ['Triceps'], [], [['Flat bench'], ['Bodyweight']], ['Hands on the bench edge.', 'Lower until elbows are at 90 degrees.', 'Push back up.'], ['shoulders', 'wrists']),
  // Core
  E('dead-bug', 'Dead bug', 'core', ['Core'], [], [['Bodyweight']], ['Lower back pressed into the floor.', 'Lower the opposite arm and leg slowly.', 'Breathe out as you extend.']),
  E('side-plank', 'Side plank', 'core', ['Core'], ['Glute medius'], [['Bodyweight']], ['Elbow under your shoulder.', 'Hips up in a straight line.', 'Hold, then switch sides.']),
  E('plank', 'Plank', 'core', ['Core'], [], [['Bodyweight']], ['Elbows under shoulders.', 'Squeeze glutes, ribs down.', 'Hold a straight line.']),
  E('cable-crunch', 'Cable crunch', 'core', ['Core'], [], [['Cable station']], ['Kneel, rope by your head.', 'Crunch down, ribs to hips.', 'Return slowly.']),
  E('pallof', 'Pallof press', 'core', ['Core'], [], [['Cable station'], ['Bands']], ['Stand side-on to the cable.', 'Press straight out and hold.', 'Do not let it twist you.']),
  E('hanging-knee', 'Hanging knee raise', 'core', ['Core'], [], [['Pull-up bar']], ['Hang with straight arms.', 'Lift your knees to your chest.', 'Lower slowly, no swinging.'], ['shoulders']),
]

export const byId = (id: string, custom: Exercise[] = []) =>
  EXERCISES.find((e) => e.id === id) ?? custom.find((e) => e.id === id)

export const hasEquip = (ex: Exercise, have: string[]) =>
  ex.equip.some((need) => need.every((n) => n === 'Bodyweight' || have.includes(n)))

/** The exact Short for a library exercise; a search for custom ones. */
export const tutorialUrl = (ex: Exercise) =>
  SHORTS[ex.id]
    ? `https://www.youtube.com/shorts/${SHORTS[ex.id]}`
    : `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' form shorts')}`
