import type { StageData } from './types'

export const lettas: StageData = {
  id: 'lettas', editor: 'Βλάσης Λέττας', title: 'ΣΤΑΘΕΡΟ ΣΗΜΕΙΟ',
  width: 290, height: 26, sea: 24, start: [4, 18],
  skin: { walker: 'tuner', gull: 'delta', quant: 'root', heavy: 'root', npc: 'toaster', power: 'glass', terrain: 'chalk', sky: 'l-sky', far: 'l-far', mid: 'l-mid', sea: 'l-fog', wall: 'irongate', cloudTint: 0x5f8a86, rain: false },
  power: { kind: 'voice', button: 'ΦΩΝΗ', found: 'ΣΤΗΝ ΥΓΕΙΑ ΤΩΝ ΠΑΡΑΦΩΝΩΝ!' },
  assist: 'ΠΡΟΠΟΣΗ',
  solids: [
    // 1. The blackboard, 2. the wolf forest
    [0, 19, 27, 7], [48, 12, 29, 14],
    // 3. Dead world (with ceiling), 4. the gates
    [103, 13, 15, 13], [103, 0, 73, 3], [133, 13, 43, 13],
    // 5. After the nine drums, 6. the summit and the hall
    [215, 13, 18, 13], [252, 13, 38, 13],
  ],
  slabs: [[62, 9, 4], [67, 6, 4]],
  breaks: [], rivers: [], dice: [],
  // Platforms on a graph. The voice turns f(x) into -f(x).
  curves: [
    { x: 29, y: 17, n: 5, gap: 4, amp: 5, kind: 'line' },
    { x: 80, y: 13, n: 7, gap: 3.6, amp: 2.4, kind: 'sine', k: .9, speed: 1.1 },
    { x: 120.8, y: 13, n: 3, gap: 4.6, amp: 4, kind: 'beat', speed: 1.7 },
    { x: 149, y: 9, n: 1, gap: 1, amp: 3, kind: 'flat' },
    { x: 235, y: 13, n: 6, gap: 3, amp: 5, kind: 'steps' },
  ],
  drums: [[179, 14], [183, 14], [187, 14], [191, 14], [195, 14], [199, 14], [203, 14], [207, 14], [211, 14]],
  // The gates: each is shut while the voice stands on one side of the axis.
  walls: [[140, 3, 1, 10, 0], [146, 3, 1, 10, 1], [152, 3, 1, 10, 0], [160, 3, 1, 10, 1], [167, 3, 1, 10, 0]],
  enemies: [
    { type: 'walker', x: 18, y: 19 }, { type: 'walker', x: 57, y: 12 }, { type: 'walker', x: 71, y: 12 },
    { type: 'gull', x: 66, y: 3 }, { type: 'gull', x: 92, y: 5 },
    { type: 'quant', x: 109, y: 3 }, { type: 'walker', x: 114, y: 13 },
    { type: 'walker', x: 156, y: 13 }, { type: 'quant', x: 163, y: 3 }, { type: 'walker', x: 171, y: 13 },
    { type: 'gull', x: 201, y: 4 }, { type: 'walker', x: 226, y: 13 },
  ],
  records: [
    { x: 45, y: 20.4, cover: 'v-mirror', real: 'Blind Guardian · Imaginations From The Other Side' },
    { x: 69, y: 4.6, cover: 'v-wolf', real: 'Moonspell · Wolfheart' },
    { x: 125.4, y: 5.4, cover: 'v-heart', real: 'Nevermore · Dead Heart In A Dead World' },
    { x: 149, y: 4.4, cover: 'v-gate', real: 'At The Gates · Slaughter Of The Soul' },
    { x: 195, y: 7.6, cover: 'v-nine', real: 'Slipknot · Slipknot' },
  ],
  hearts: [[53, 11], [106, 12], [137, 12], [174, 12], [218, 12], [257, 12]],
  checkpoints: [[49, 12], [74, 12], [104, 13], [135, 13], [170, 13], [216, 13]],
  signs: [
    { x: 7, y: 19, text: 'Τρίτος στη λίστα. Χαμένος ανάμεσα σε όρια και συναρτήσεις.' },
    { x: 25.5, y: 19, text: 'Η f(x) κατεβαίνει. Τραγούδα παράφωνα και γίνεται -f(x).' },
    { x: 51, y: 12, text: 'Κάθε σημαία είναι ένα σταθερό σημείο: f(x) = x.' },
    { x: 138, y: 13, text: 'Οι πύλες ακούνε. Άλλη φωνή, άλλη πύλη.' },
    { x: 174.5, y: 13, text: 'Εννιά τύμπανα, από το 0 ως το 8. Μη σταματάς.' },
    { x: 231.5, y: 13, text: 'Πάτα στο χαμηλό σκαλί, τραγούδα και θα σε ανεβάσει.' },
  ],
  carvings: [{ x: 108, y: 7, text: 'ΟΡΙΑ' }, { x: 113, y: 8, text: 'ΚΑΙ' }, { x: 134.5, y: 7, text: 'ΣΥΝΑΡΤΗΣΕΙΣ' }],
  // Quotes are verbatim from his "Τα καλύτερα άλμπουμ του 2026" on Rocking.gr (16/12/2026).
  posters: [
    { x: 14, y: 19, art: 'verses', artist: 'Karnivool', album: 'In Verses', quote: 'φέρνει ξανά τους Karnivool στην κορυφή που τους αξίζει' },
    { x: 22.5, y: 19, art: 'stranger', artist: 'Loathe', album: 'A Stranger To You', quote: 'Το στοίχημα ήταν ζόρικο, η έμπνευση όμως τους δικαίωσε' },
    { x: 60, y: 12, art: 'ritual', artist: 'Warning', album: 'Rituals Of Shame', quote: 'Σπαρακτικές μελωδίες, συγκινητικά φωνητικά, το doom σε όλο του το μεγαλείο' },
    { x: 76, y: 12, art: 'house', artist: 'All Them Witches', album: 'House Of Mirrors', quote: 'παραδίδοντας έναν rock θρίαμβο γεμάτο κομματάρες' },
    { x: 111.5, y: 13, art: 'shadow', artist: 'Cult Of Luna', album: 'In The Shadow Of Your Shadow', quote: 'είναι ξεκάθαρα στα καλύτερα της χρονιάς' },
    { x: 143, y: 13, art: 'love', artist: 'Converge', album: 'Love Is Not Enough', quote: 'τα μεγάλα riff, τα δυνατά grooves, τις ζόρικες ερμηνείες και τα κολλητικά σπασίματα' },
    { x: 164, y: 13, art: 'candle', artist: 'Roman Candle', album: 'Unadulterated', quote: 'ένα από τα κορυφαία ντεμπούτα της χρονιάς' },
    { x: 220.5, y: 13, art: 'colour', artist: 'Unpeople', album: 'We Are Unpeople', quote: 'Το πολύχρωμο, πολυδιάστατο, μοντέρνο ντεμπούτο της χρονιάς' },
    { x: 229, y: 13, art: 'weekend', artist: 'Phoebe Bridgers', album: 'Lost Weekend', quote: 'Όχι γιατί αυτό περνάει αλλά γιατί αυτό δηλώνει η μουσική της' },
    { x: 255.5, y: 13, art: 'company', artist: 'Royal Blood', album: 'Dead Company', quote: 'οι συνθέσεις κολλάνε στο μυαλό από την πρώτη ακρόαση' },
  ],
  props: [
    { x: 10.6, y: 19, kind: 'looking', text: 'Κάποιος από την άλλη πλευρά του καθρέφτη σού κάνει νόημα. Ψάξε χαμηλά.' },
    { x: 65.5, y: 12, kind: 'wolf', text: 'Για το "Wolfheart" έγραψε: «η πανσέληνος και τα πλάσματα που ξυπνάει το γοητευτικό μεγαλείο της»' },
    { x: 54.5, y: 12, kind: 'pine' }, { x: 63, y: 12, kind: 'pine' }, { x: 73, y: 12, kind: 'pine' },
    { x: 107, y: 13, kind: 'pens', text: 'Σπασμένα στυλό. Η στήλη του λέγεται "And I\'m Writing With Broken Pens".' },
    { x: 116.4, y: 13, kind: 'deadheart', text: 'Μια νεκρή καρδιά σε έναν νεκρό κόσμο. Κι όμως, κάτι ανεβοκατεβάζει τα σκαλιά.' },
    { x: 224.2, y: 13, kind: 'choir', text: 'Τραγουδάνε εκτός τόνου. Ο ένας λέει εντελώς άλλο τραγούδι. Στην υγειά τους!' },
  ],
  skies: [{ x0: 46, x1: 101, kind: 'moon' }, { x0: 177, x1: 216, kind: 'crimson' }],
  chaos: ['ΕΚΤΟΣ ΤΟΝΟΥ!', 'ΑΛΛΟ ΤΡΑΓΟΥΔΙ!', 'ΠΑΡΑΦΩΝΙΑ!'],
  cave: [102, 176],
  bass: [20.5, 17.6],
  boss: { x0: 254, x1: 289, floor: 13, name: 'Ο ΜΕΓΑΣ ΚΟΥΡΔΙΣΤΗΣ', kind: 'tuner', acts: ['ΜΙΣΟΣ ΤΟΝΟΣ ΚΑΤΩ', 'ΧΑΝΕΙ ΤΟ ΚΟΥΡΔΙΣΜΑ'] },
  // Lines from his own Rocking.gr profile, not invented dialogue.
  ending: [
    'Από το προφίλ του:\n\n«Χαμένος ανάμεσα σε όρια και συναρτήσεις αναζητά το σταθερό του σημείο στη μουσική που ακούει.»',
    '«Θα τον πετύχεις συνήθως με ποτό στο χέρι υψωμένο δίχως δισταγμούς σ’ αυτούς που τραγουδούν εκτός τόνου ή κι εντελώς διαφορετικά τραγούδια.»',
  ],
}
