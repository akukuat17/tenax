import { tr } from '../lib/i18n'
import type { Category, RoutineTemplate } from '../types'

/** [id latihan, set, repetisi] */
type Item = [string, number, number]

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
  exercises: items.map(([exerciseId, targetSets, targetReps], i) => ({
    id: `templat-${key}-${i}`,
    exerciseId,
    targetSets,
    targetReps,
    restSeconds: category === 'peregangan' ? 15 : 90,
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
    note: tr('5 hari seminggu. Push, Pull, Legs, lalu Upper dan Lower.'),
    days: [
      make('dorong', 'Push Day', 'hipertrofi', 'menengah', 50, tr('Dada, bahu, dan trisep.'), [
        ['barbell-bench-press', 4, 8], ['dumbbell-seated-overhead-press', 3, 10], ['dumbbell-incline-bench-press', 3, 10],
        ['dumbbell-lateral-raise', 3, 15], ['cable-rope-pushdown', 3, 12],
      ]),
      make('tarik', 'Pull Day', 'hipertrofi', 'menengah', 50, tr('Punggung dan bisep.'), [
        ['barbell-deadlift', 3, 5], ['lat-pulldown', 3, 10], ['machine-seated-cable-row', 3, 10],
        ['cable-rope-face-pulls', 3, 15], ['barbell-curl', 3, 12],
      ]),
      make('kaki', 'Leg Day', 'hipertrofi', 'menengah', 55, tr('Paha, bokong, dan betis.'), [
        ['barbell-squat', 4, 8], ['barbell-romanian-deadlift', 3, 10], ['machine-leg-press', 3, 12],
        ['lying-leg-curl', 3, 12], ['standing-calf-raise-machine', 3, 15],
      ]),
      make('ppl-atas', 'Upper Day', 'hipertrofi', 'menengah', 50, tr('Dada, punggung, bahu, dan lengan.'), [
        ['dumbbell-incline-bench-press', 3, 10], ['chest-supported-t-bar-row', 3, 10], ['machine-chest-press', 3, 12],
        ['lat-pulldown', 3, 12], ['dumbbell-lateral-raise', 3, 15], ['alternating-hammer-curl', 2, 12], ['ez-bar-skullcrusher', 2, 12],
      ]),
      make('ppl-bawah', 'Lower Day', 'hipertrofi', 'menengah', 50, tr('Paha, bokong, dan betis.'), [
        ['front-squat', 3, 8], ['barbell-hip-thrust', 3, 10], ['machine-leg-extension', 3, 15],
        ['seated-leg-curl', 3, 12], ['seated-calf-raise', 3, 15],
      ]),
    ],
  },
  {
    key: 'atas-bawah',
    name: 'Upper Lower',
    note: tr('4 hari seminggu. Badan atas dan bawah bergantian.'),
    days: [
      make('atas', 'Upper Body', 'hipertrofi', 'pemula', 50, tr('Dada, punggung, bahu, dan lengan.'), [
        ['barbell-bench-press', 3, 8], ['barbell-bent-over-row', 3, 8], ['dumbbell-seated-overhead-press', 3, 10],
        ['lat-pulldown', 3, 10], ['barbell-curl', 2, 12], ['cable-rope-pushdown', 2, 12],
      ]),
      make('bawah', 'Lower Body', 'hipertrofi', 'pemula', 45, tr('Paha, bokong, dan betis.'), [
        ['barbell-squat', 3, 8], ['barbell-romanian-deadlift', 3, 10], ['machine-leg-press', 3, 12],
        ['lying-leg-curl', 3, 12], ['standing-calf-raise-machine', 3, 15],
      ]),
    ],
  },
  {
    key: 'anterior-posterior',
    name: 'Anterior Posterior',
    note: tr('4 hari seminggu. Otot sisi depan dan sisi belakang bergantian.'),
    days: [
      make('anterior', 'Anterior', 'hipertrofi', 'menengah', 55, tr('Paha depan, dada, bahu depan, bisep, dan perut.'), [
        ['barbell-squat', 4, 8], ['barbell-bench-press', 4, 8], ['machine-leg-extension', 3, 12],
        ['dumbbell-incline-bench-press', 3, 10], ['dumbbell-front-raise', 3, 12], ['barbell-curl', 3, 10], ['kneeling-cable-crunch', 3, 15],
      ]),
      make('posterior', 'Posterior', 'hipertrofi', 'menengah', 55, tr('Punggung, paha belakang, bokong, bahu belakang, dan trisep.'), [
        ['barbell-romanian-deadlift', 4, 8], ['barbell-bent-over-row', 4, 8], ['lat-pulldown', 3, 10],
        ['lying-leg-curl', 3, 12], ['reverse-pec-deck', 3, 15], ['cable-rope-pushdown', 3, 12], ['standing-calf-raise-machine', 3, 15],
      ]),
    ],
  },
  {
    key: 'full-body',
    name: 'FBEOD',
    note: tr('Full Body Every Other Day: seluruh tubuh selang sehari, A, B, C bergiliran.'),
    days: [
      make('seluruh', 'Full Body A', 'kekuatan', 'pemula', 45, tr('Seluruh tubuh dalam satu sesi.'), [
        ['barbell-squat', 3, 8], ['barbell-bench-press', 3, 8], ['lat-pulldown', 3, 10], ['crunches', 3, 15],
      ]),
      make('seluruh-b', 'Full Body B', 'kekuatan', 'pemula', 45, tr('Seluruh tubuh dalam satu sesi.'), [
        ['barbell-romanian-deadlift', 3, 8], ['barbell-overhead-press', 3, 8], ['machine-seated-cable-row', 3, 10], ['walking-lunge', 3, 10],
      ]),
      make('seluruh-c', 'Full Body C', 'kekuatan', 'pemula', 45, tr('Seluruh tubuh dalam satu sesi.'), [
        ['machine-leg-press', 3, 12], ['dumbbell-incline-bench-press', 3, 10], ['dumbbell-single-arm-row', 3, 10], ['dumbbell-lateral-raise', 3, 15],
      ]),
    ],
  },
  {
    key: 'bro',
    name: 'Bro Split',
    note: tr('5 hari seminggu. Satu bagian tubuh per hari.'),
    days: [
      make('bro-dada', 'Chest Day', 'hipertrofi', 'menengah', 45, tr('Fokus dada.'), [
        ['barbell-bench-press', 4, 8], ['dumbbell-incline-bench-press', 3, 10], ['machine-chest-press', 3, 12], ['cable-pec-fly', 3, 15],
      ]),
      make('bro-punggung', 'Back Day', 'hipertrofi', 'menengah', 50, tr('Fokus punggung.'), [
        ['barbell-deadlift', 3, 5], ['lat-pulldown', 4, 10], ['barbell-bent-over-row', 3, 10], ['straight-arm-lat-pulldown', 3, 12],
      ]),
      make('bro-bahu', 'Shoulder Day', 'hipertrofi', 'menengah', 45, tr('Fokus bahu.'), [
        ['barbell-overhead-press', 4, 8], ['dumbbell-lateral-raise', 4, 15], ['reverse-pec-deck', 3, 15], ['barbell-shrug', 3, 12],
      ]),
      make('bro-lengan', 'Arm Day', 'hipertrofi', 'menengah', 40, tr('Bisep dan trisep.'), [
        ['barbell-curl', 3, 10], ['ez-bar-skullcrusher', 3, 10], ['alternating-hammer-curl', 3, 12], ['cable-rope-pushdown', 3, 12],
      ]),
      make('bro-kaki', 'Bro Leg Day', 'hipertrofi', 'menengah', 55, tr('Paha, bokong, dan betis.'), [
        ['barbell-squat', 4, 8], ['machine-leg-press', 3, 12], ['machine-leg-extension', 3, 15], ['seated-leg-curl', 3, 12], ['seated-calf-raise', 3, 15],
      ]),
    ],
  },
  {
    key: 'arnold',
    name: 'Arnold Split',
    note: tr('6 hari seminggu. Tiga sesi diulang dua kali.'),
    days: [
      make('arnold-dada-punggung', 'Chest & Back', 'hipertrofi', 'menengah', 60, tr('Dada dan punggung.'), [
        ['barbell-bench-press', 4, 8], ['barbell-bent-over-row', 4, 8], ['dumbbell-incline-bench-press', 3, 10], ['pull-ups', 3, 8], ['dumbbell-chest-fly', 3, 12],
      ]),
      make('arnold-bahu-lengan', 'Shoulders & Arms', 'hipertrofi', 'menengah', 55, tr('Bahu, bisep, dan trisep.'), [
        ['arnold-press', 4, 10], ['dumbbell-lateral-raise', 3, 15], ['barbell-curl', 3, 10], ['ez-bar-skullcrusher', 3, 10], ['alternating-hammer-curl', 3, 12],
      ]),
      make('arnold-kaki', 'Legs & Abs', 'hipertrofi', 'menengah', 55, tr('Kaki dan perut.'), [
        ['barbell-squat', 4, 8], ['barbell-romanian-deadlift', 3, 10], ['walking-lunge', 3, 10], ['standing-calf-raise-machine', 3, 15], ['hanging-leg-raise', 3, 12],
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
