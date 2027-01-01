import { tr } from '../lib/i18n'
import type { Category, RoutineTemplate } from '../types'

/** [id latihan, set, repetisi, repetisi maksimum] */
type Item = [string, number, number, number?]

/** Gerakan majemuk pendukung, istirahatnya lebih panjang daripada isolasi. */
const COMPOUND = /incline-bench|chest-press|overhead-press|row$|pulldown$|pull-ups|leg-press|romanian|split-squat|hip-thrust|close-grip-bench/

const make = (
  key: string,
  name: string,
  category: Category,
  level: RoutineTemplate['level'],
  minutes: number,
  description: string,
  items: Item[],
): RoutineTemplate => ({
  id: `templat-${key}`,
  name,
  category,
  level,
  minutes,
  description,
  createdAt: '',
  updatedAt: '',
  exercises: items.map(([exerciseId, targetSets, targetReps, max], i) => ({
    id: `templat-${key}-${i}`,
    exerciseId,
    targetSets,
    targetReps,
    targetRepsMax: max && max > targetReps ? max : undefined,
    // Gerakan utama 4 x 6: 3,5 menit; majemuk lain: 2,5 menit; sisanya 1,5 menit.
    restSeconds: category === 'peregangan' ? 15 : targetSets === 4 && targetReps === 6 ? 210 : COMPOUND.test(exerciseId) ? 150 : 90,
  })),
})

export interface Split {
  key: string
  name: string
  /** Jadwal yang lazim, ditampilkan di bawah pilihan split. */
  note: string
  days: RoutineTemplate[]
}

/** Split gym yang paling umum dipakai. Yang pertama jadi pilihan awal. */
export const SPLITS: Split[] = [
  {
    key: 'ppl',
    name: 'PPL x UL',
    note: tr('5 hari seminggu. Senin Push, Selasa Pull, Rabu Legs, Jumat Upper, Sabtu Lower.'),
    days: [
      make('dorong', 'Push Day', 'hipertrofi', 'menengah', 60, tr('Dada, bahu, dan trisep.'), [
        ['barbell-bench-press', 4, 6], ['dumbbell-incline-bench-press', 3, 8, 10], ['cable-pec-fly', 2, 10, 15], ['dumbbell-lateral-raise', 3, 12, 20], ['cable-rope-pushdown', 2, 10, 15],
      ]),
      make('tarik', 'Pull Day', 'hipertrofi', 'menengah', 60, tr('Punggung dan bisep.'), [
        ['weighted-pull-ups', 4, 6], ['chest-supported-dumbbell-row', 3, 8, 12], ['straight-arm-lat-pulldown', 2, 10, 15], ['reverse-pec-deck', 2, 12, 20], ['ez-bar-curl', 3, 8, 12],
      ]),
      make('kaki', 'Leg Day', 'hipertrofi', 'menengah', 70, tr('Paha, bokong, dan betis.'), [
        ['barbell-squat', 4, 6], ['barbell-romanian-deadlift', 3, 6, 10], ['machine-leg-press', 2, 10, 12], ['seated-leg-curl', 3, 10, 15], ['standing-calf-raise-machine', 3, 10, 15],
      ]),
      make('ppl-atas', 'Upper Day', 'hipertrofi', 'menengah', 65, tr('Dada, punggung, bahu, dan lengan.'), [
        ['barbell-overhead-press', 3, 6, 8], ['machine-chest-press', 3, 8, 12], ['lat-pulldown', 2, 8, 12], ['machine-seated-cable-row', 2, 8, 12], ['dumbbell-lateral-raise', 2, 12, 20], ['dumbbell-seated-overhead-tricep-extension', 2, 10, 15], ['ez-bar-preacher-curl', 2, 10, 15],
      ]),
      make('ppl-bawah', 'Lower Day', 'hipertrofi', 'menengah', 55, tr('Paha, bokong, dan betis.'), [
        ['machine-leg-press', 3, 8, 12], ['dumbbell-bulgarian-split-squat', 2, 8, 12], ['barbell-hip-thrust', 3, 8, 12], ['lying-leg-curl', 3, 10, 15], ['seated-calf-raise', 3, 10, 20],
      ]),
    ],
  },
  {
    key: 'atas-bawah',
    name: 'Upper Lower',
    note: tr('4 hari seminggu. Senin Upper A, Selasa Lower A, Kamis Upper B, Jumat Lower B.'),
    days: [
      make('atas', 'Upper A', 'hipertrofi', 'menengah', 65, tr('Dada, punggung, bahu, dan lengan.'), [
        ['barbell-bench-press', 4, 6], ['chest-supported-dumbbell-row', 4, 6], ['lat-pulldown', 2, 8, 12], ['dumbbell-lateral-raise', 2, 12, 20], ['reverse-pec-deck', 2, 12, 20], ['cable-bar-pushdown', 2, 10, 15], ['ez-bar-curl', 2, 8, 12],
      ]),
      make('bawah', 'Lower A', 'hipertrofi', 'menengah', 60, tr('Paha, bokong, dan betis.'), [
        ['barbell-squat', 4, 6], ['barbell-romanian-deadlift', 3, 6, 10], ['machine-leg-extension', 2, 10, 15], ['seated-leg-curl', 3, 10, 15], ['standing-calf-raise-machine', 3, 10, 15],
      ]),
      make('atas-b', 'Upper B', 'hipertrofi', 'menengah', 65, tr('Dada, punggung, bahu, dan lengan.'), [
        ['dumbbell-incline-bench-press', 3, 8, 12], ['pull-ups', 3, 6, 10], ['machine-seated-cable-row', 3, 8, 12], ['machine-chest-press', 2, 8, 12], ['cable-pec-fly', 2, 10, 15], ['barbell-overhead-press', 2, 6, 10], ['dumbbell-lateral-raise', 2, 12, 20], ['dumbbell-seated-overhead-tricep-extension', 2, 10, 15], ['alternating-hammer-curl', 2, 10, 15],
      ]),
      make('bawah-b', 'Lower B', 'hipertrofi', 'menengah', 55, tr('Paha, bokong, dan betis.'), [
        ['machine-leg-press', 3, 8, 12], ['dumbbell-bulgarian-split-squat', 2, 8, 12], ['barbell-hip-thrust', 3, 8, 12], ['lying-leg-curl', 3, 10, 15], ['seated-calf-raise', 3, 12, 20],
      ]),
    ],
  },
  {
    key: 'anterior-posterior',
    name: 'Anterior Posterior',
    note: tr('4 hari seminggu. Senin Anterior A, Selasa Posterior A, Kamis Anterior B, Jumat Posterior B.'),
    days: [
      make('anterior', 'Anterior A', 'hipertrofi', 'menengah', 65, tr('Dada, paha depan, bahu, dan trisep.'), [
        ['barbell-bench-press', 4, 6], ['barbell-squat', 4, 6], ['dumbbell-incline-bench-press', 2, 8, 12], ['machine-leg-extension', 2, 10, 15], ['dumbbell-lateral-raise', 2, 12, 20], ['cable-rope-pushdown', 2, 10, 15],
      ]),
      make('posterior', 'Posterior A', 'hipertrofi', 'menengah', 65, tr('Punggung, paha belakang, bahu belakang, dan bisep.'), [
        ['weighted-pull-ups', 4, 6], ['chest-supported-dumbbell-row', 3, 8, 12], ['barbell-romanian-deadlift', 3, 6, 10], ['seated-leg-curl', 3, 10, 15], ['reverse-pec-deck', 2, 12, 20], ['ez-bar-curl', 2, 8, 12],
      ]),
      make('anterior-b', 'Anterior B', 'hipertrofi', 'menengah', 65, tr('Dada, paha depan, bahu, dan trisep.'), [
        ['barbell-overhead-press', 3, 6, 8], ['machine-chest-press', 3, 8, 12], ['machine-leg-press', 3, 8, 12], ['dumbbell-bulgarian-split-squat', 2, 8, 12], ['cable-pec-fly', 2, 10, 15], ['dumbbell-lateral-raise', 2, 12, 20], ['dumbbell-seated-overhead-tricep-extension', 2, 10, 15],
      ]),
      make('posterior-b', 'Posterior B', 'hipertrofi', 'menengah', 55, tr('Punggung, bokong, paha belakang, dan bisep.'), [
        ['lat-pulldown', 3, 8, 12], ['machine-seated-cable-row', 3, 8, 12], ['barbell-hip-thrust', 3, 8, 12], ['lying-leg-curl', 3, 10, 15], ['dumbbell-rear-delt-fly', 2, 12, 20], ['alternating-hammer-curl', 2, 10, 15],
      ]),
    ],
  },
  {
    key: 'full-body',
    name: 'FBEOD',
    note: tr('Full Body Every Other Day: latihan selang sehari, Workout A dan B bergantian.'),
    days: [
      make('seluruh', 'Full Body A', 'hipertrofi', 'menengah', 70, tr('Seluruh tubuh dalam satu sesi.'), [
        ['barbell-squat', 4, 6], ['barbell-bench-press', 4, 6], ['chest-supported-dumbbell-row', 3, 8, 12], ['barbell-romanian-deadlift', 3, 6, 10], ['dumbbell-lateral-raise', 2, 12, 20], ['ez-bar-curl', 2, 8, 12], ['standing-calf-raise-machine', 2, 12, 20],
      ]),
      make('seluruh-b', 'Full Body B', 'hipertrofi', 'menengah', 60, tr('Seluruh tubuh dalam satu sesi.'), [
        ['machine-leg-press', 3, 8, 12], ['dumbbell-incline-bench-press', 3, 8, 12], ['lat-pulldown', 3, 8, 12], ['seated-leg-curl', 3, 10, 15], ['barbell-overhead-press', 2, 6, 10], ['cable-rope-pushdown', 2, 10, 15], ['reverse-pec-deck', 2, 12, 20], ['standing-calf-raise-machine', 2, 12, 20],
      ]),
    ],
  },
  {
    key: 'bro',
    name: 'Bro Split',
    note: tr('5 hari seminggu. Senin Chest, Selasa Back, Rabu Legs, Kamis Shoulders, Jumat Arms.'),
    days: [
      make('bro-dada', 'Chest Day', 'hipertrofi', 'menengah', 45, tr('Fokus dada.'), [
        ['barbell-bench-press', 4, 6], ['dumbbell-incline-bench-press', 3, 8, 12], ['machine-chest-press', 2, 8, 12], ['cable-pec-fly', 2, 12, 15],
      ]),
      make('bro-punggung', 'Back Day', 'hipertrofi', 'menengah', 45, tr('Fokus punggung.'), [
        ['weighted-pull-ups', 4, 6], ['barbell-bent-over-row', 3, 6, 10], ['machine-seated-cable-row', 2, 8, 12], ['straight-arm-lat-pulldown', 2, 10, 15],
      ]),
      make('bro-kaki', 'Bro Leg Day', 'hipertrofi', 'menengah', 70, tr('Paha, bokong, dan betis.'), [
        ['barbell-squat', 4, 6], ['machine-leg-press', 3, 8, 12], ['dumbbell-bulgarian-split-squat', 2, 8, 12], ['barbell-romanian-deadlift', 3, 6, 10], ['seated-leg-curl', 3, 10, 15], ['standing-calf-raise-machine', 3, 10, 15],
      ]),
      make('bro-bahu', 'Shoulder Day', 'hipertrofi', 'menengah', 50, tr('Fokus bahu.'), [
        ['barbell-overhead-press', 3, 6, 8], ['dumbbell-lateral-raise', 3, 12, 20], ['cable-low-single-arm-lateral-raise', 2, 12, 20], ['reverse-pec-deck', 3, 12, 20], ['cable-rope-face-pulls', 2, 12, 20],
      ]),
      make('bro-lengan', 'Arm Day', 'hipertrofi', 'menengah', 50, tr('Bisep dan trisep.'), [
        ['ez-bar-curl', 3, 8, 12], ['dumbbell-incline-curl', 2, 10, 15], ['alternating-hammer-curl', 2, 10, 15], ['barbell-close-grip-bench-press', 3, 6, 10], ['cable-rope-overhead-tricep-extension', 2, 10, 15], ['cable-rope-pushdown', 2, 10, 15],
      ]),
    ],
  },
  {
    key: 'arnold',
    name: 'Arnold Split',
    note: tr('6 hari seminggu. Senin sampai Rabu sesi A, Jumat sampai Minggu sesi B.'),
    days: [
      make('arnold-dada-punggung', 'Chest & Back A', 'hipertrofi', 'menengah', 55, tr('Dada dan punggung.'), [
        ['barbell-bench-press', 4, 6], ['weighted-pull-ups', 4, 6], ['dumbbell-incline-bench-press', 2, 8, 12], ['chest-supported-dumbbell-row', 2, 8, 12],
      ]),
      make('arnold-bahu-lengan', 'Shoulders & Arms A', 'hipertrofi', 'menengah', 45, tr('Bahu, bisep, dan trisep.'), [
        ['barbell-overhead-press', 3, 6, 8], ['dumbbell-lateral-raise', 2, 12, 20], ['reverse-pec-deck', 1, 12, 20], ['ez-bar-curl', 3, 8, 12], ['cable-rope-pushdown', 3, 10, 15],
      ]),
      make('arnold-kaki', 'Legs A', 'hipertrofi', 'menengah', 60, tr('Paha, bokong, dan betis.'), [
        ['barbell-squat', 4, 6], ['barbell-romanian-deadlift', 3, 6, 10], ['machine-leg-extension', 2, 10, 15], ['seated-leg-curl', 3, 10, 15], ['standing-calf-raise-machine', 3, 10, 15],
      ]),
      make('arnold-dada-punggung-b', 'Chest & Back B', 'hipertrofi', 'menengah', 50, tr('Dada dan punggung.'), [
        ['machine-chest-press', 3, 8, 12], ['cable-pec-fly', 2, 10, 15], ['lat-pulldown', 3, 8, 12], ['machine-seated-cable-row', 3, 8, 12],
      ]),
      make('arnold-bahu-lengan-b', 'Shoulders & Arms B', 'hipertrofi', 'menengah', 45, tr('Bahu, bisep, dan trisep.'), [
        ['dumbbell-lateral-raise', 3, 12, 20], ['reverse-pec-deck', 2, 12, 20], ['ez-bar-preacher-curl', 2, 10, 15], ['alternating-hammer-curl', 2, 10, 15], ['dumbbell-seated-overhead-tricep-extension', 2, 10, 15], ['cable-rope-pushdown', 2, 10, 15],
      ]),
      make('arnold-kaki-b', 'Legs B', 'hipertrofi', 'menengah', 55, tr('Paha, bokong, dan betis.'), [
        ['machine-leg-press', 3, 8, 12], ['dumbbell-bulgarian-split-squat', 2, 8, 12], ['barbell-hip-thrust', 3, 8, 12], ['lying-leg-curl', 3, 10, 15], ['seated-calf-raise', 3, 12, 20],
      ]),
    ],
  },
  {
    key: 'peregangan',
    name: tr('Peregangan'),
    note: tr('Untuk hari rest atau sesudah latihan. Tahan tiap gerakan sambil bernapas santai.'),
    days: [
      make('regang-badan', 'Full Body Stretch', 'peregangan', 'pemula', 10, tr('Pinggul, paha, punggung, dan bahu.'), [
        ['worlds-greatest-stretch', 2, 30], ['cat-camel', 2, 10], ['spiderman-stretch', 2, 30], ['adductor-groin-stretch', 2, 30], ['standing-wall-shoulder-opening-stretch', 2, 30],
      ]),
      make('regang-atas', 'Upper Body Stretch', 'peregangan', 'pemula', 8, tr('Bahu, punggung atas, dan lengan.'), [
        ['band-shoulder-dislocates', 2, 10], ['thoracic-extension-over-foam-roller', 2, 10], ['seated-wrist-flexor-stretch', 2, 30], ['seated-wrist-extensor-stretch', 2, 30],
      ]),
    ],
  },
]

export const TEMPLATES: RoutineTemplate[] = SPLITS.flatMap((split) => split.days)
