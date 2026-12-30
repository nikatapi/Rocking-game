import type { StageData } from './types'

export const karadimitris: StageData = {
  id: 'karadimitris', editor: 'Χρήστος Καραδημήτρης', title: 'ΤΟ ΘΕΑΤΡΟ ΤΩΝ ΟΝΕΙΡΩΝ',
  width: 290, height: 26, sea: 24, start: [4, 18],
  skin: { walker: 'usher', gull: 'carnival', quant: 'spot', heavy: 'hand', npc: 'patron', power: 'lantern', terrain: 'theatre', sky: 'k-sky', far: 'k-far', mid: 'k-mid', sea: 'k-pit', cloudTint: 0x6a6f94, rain: false },
  power: { kind: 'light', button: 'ΦΩΣ', found: 'ΤΟ ΦΩΣ ΤΗΣ ΣΚΗΝΗΣ!' },
  assist: 'ΦΩΣ ΤΟΥ ΘΕΑΤΡΟΥ',
  solids: [
    // 1. The street, then the foyer (with ceiling)
    [0, 19, 30, 7], [33, 18, 29, 8], [46, 0, 71, 6],
    // 2. Hall of Justice, after the alternating bridge
    [87, 18, 30, 8],
    // 3. Backstage: Remedy Lane
    [126, 10, 24, 16], [126, 0, 24, 2], [139, 7, 5, 1],
    // 4. After the whirlwind, then after the blackbird
    [175, 12, 14, 14], [214, 12, 10, 14],
    // 5. The stage itself
    [254, 14, 36, 12],
  ],
  slabs: [[12, 16, 4], [17, 13, 4], [22, 10, 5], [107, 9, 5], [135, 7, 3], [157, 12, 2], [165, 10, 2]],
  breaks: [],
  planks: [
    [63, 18, 4, 1], [68, 18, 4, 0], [73, 18, 4, 1], [78, 18, 4, 0], [83, 18, 3, 1],
    // Seven steps, alternating worlds
    [225, 11, 2, 1], [229, 10, 2, 0], [233, 9, 2, 1], [237, 8, 2, 0], [241, 7, 2, 1], [245, 6, 2, 0], [249, 5, 3, 1],
  ],
  walls: [[50, 6, 2, 12, 0], [139, 3, 1, 4, 1], [143, 3, 1, 4, 1], [140, 2, 3, 1, 1]],
  winds: [[152, 6, 4, 18], [160, 4, 4, 20], [168, 6, 4, 18]],
  scales: [{ left: 97, right: 103, y: 15, range: 3 }],
  rivers: [
    { x: 117, w: 9, water: 24, head: [120, 18], to: [120, 9], skin: 'lift',
      lines: ['Ανελκυστήρας σκηνής. Στάση: L.I.F.T.', 'Άλλαξε το φως και ανεβαίνουμε.'] },
    { x: 189, w: 25, water: 24, head: [190, 12], to: [209, 11], skin: 'bird',
      lines: ['Ένα κοτσύφι στο μέγεθος γέφυρας. Περιμένει κάποιον να πετάξει.', 'Άλλαξε το φως για να ανοίξει τα φτερά του.'] },
  ],
  dice: [],
  enemies: [
    { type: 'walker', x: 24, y: 19 }, { type: 'walker', x: 55, y: 18 },
    { type: 'gull', x: 76, y: 11 },
    { type: 'quant', x: 90, y: 6, mirror: 'ΣΦΑΛΙΑΡΑ ΑΠΟ ΤΟ ΠΟΥΘΕΝΑ' }, { type: 'walker', x: 111, y: 18 },
    { type: 'quant', x: 134, y: 2 }, { type: 'walker', x: 145, y: 10 }, { type: 'quant', x: 147, y: 2 },
    { type: 'gull', x: 172, y: 5 }, { type: 'walker', x: 183, y: 12 },
    { type: 'gull', x: 201, y: 5 }, { type: 'gull', x: 239, y: 2 },
  ],
  records: [
    { x: 24.5, y: 8.7, cover: 'k-bird', real: 'Alter Bridge · Blackbird' },
    { x: 109.5, y: 7.7, cover: 'k-scales', real: 'Metallica · ...And Justice For All' },
    { x: 141.5, y: 5.6, cover: 'lane', real: 'Pain Of Salvation · Remedy Lane' },
    { x: 162, y: 3.4, cover: 'k-whirl', real: 'Transatlantic · The Whirlwind' },
    { x: 250.5, y: 3.4, cover: 'k-seven', real: 'Iron Maiden · Seventh Son Of A Seventh Son' },
  ],
  hearts: [[57, 17], [115, 17], [148.5, 9], [186, 11], [220, 11], [258, 13]],
  checkpoints: [[47, 18], [88, 18], [128, 10], [177, 12], [216, 12]],
  signs: [
    { x: 8, y: 19, text: 'Δεύτερος στη λίστα. Τον κρατάνε στο Θέατρο των Ονείρων.' },
    { x: 41, y: 18, text: 'Μέσα στο θέατρο υπάρχουν δύο κόσμοι: ο γκρι και αυτός που τον χρωματίζει.' },
    { x: 61, y: 18, text: 'Μια γέφυρα που αλλάζει. Πήδα και γύρνα το φως στον αέρα.' },
    { x: 94.5, y: 18, text: 'Ανέβα στον δεξιό δίσκο και πέτα βινύλια στον αριστερό.' },
    { x: 149, y: 10, text: 'Ο ανεμοστρόβιλος φυσάει μόνο στο όνειρο.' },
    { x: 223, y: 12, text: 'Επτά σκαλιά. Κάθε δεύτερο ανήκει στον άλλο κόσμο.' },
  ],
  carvings: [{ x: 52.5, y: 9, text: 'ΕΥΧΑΡΙΣΤΕΣ' }, { x: 52.5, y: 10, text: 'ΑΠΟΧΡΩΣΕΙΣ' }, { x: 52.5, y: 11, text: 'ΤΟΥ ΓΚΡΙ' }],
  // Quotes are verbatim from his "Τα καλύτερα άλμπουμ του 2026" on Rocking.gr (22/12/2026).
  posters: [
    { x: 14, y: 19, art: 'verses', artist: 'Karnivool', album: 'In Verses', quote: 'Η υπόσχεση που άφησαν κάποτε με το "Sound Awake" άργησε, αλλά εκπληρώθηκε' },
    { x: 28, y: 19, art: 'lavender', artist: 'inner:i', album: 'Lavender', quote: 'Η έκπληξη της χρονιάς; Το ντεμπούτο άλμπουμ της χρονιάς; Πείτε το όπως θέλετε' },
    { x: 53.5, y: 18, art: 'fever', artist: 'Haken', album: 'In A Fever Dream', quote: 'είναι απλά υπέροχο και καθηλωτικό' },
    { x: 58.3, y: 18, art: 'bridge', artist: 'Alter Bridge', album: 'Alter Bridge', quote: 'Το δίδυμο των Myles Kennedy και Mark Tremonti παραμένει φωτιά' },
    { x: 91.5, y: 18, art: 'slap', artist: 'Down', album: 'Volume V', quote: 'ήρθε σαν μια απολαυστική σφαλιάρα από το πουθενά' },
    { x: 114, y: 18, art: 'lift', artist: 'The Neal Morse Band', album: 'L.I.F.T.', quote: 'συνεχίζει να έχει την έμπνευση, τη χημεία και το ταλέντο' },
    { x: 137, y: 10, art: 'tee', artist: 'Mother Of Millions', album: 'T', quote: 'έχουν μάθει να θριαμβεύουν μέσα από δυσκολίες και εμπόδια' },
    { x: 180, y: 12, art: 'polka', artist: 'Angine De Poitrine', album: 'Vol.II', quote: 'με εκνευρίζουν τα κουστούμια που θυμίζουν Πατρινό Καρναβάλι' },
    { x: 218.5, y: 12, art: 'crown', artist: 'Crown Lands', album: 'Apocalypse', quote: 'εκτός από αδιανόητο μουσικό ταλέντο, διαθέτουν νεανική ορμή και φιλοδοξία' },
    { x: 256.5, y: 14, art: 'acid', artist: 'Uncle Acid And The Deadbeats', album: 'Shapes Of Midnight', quote: 'Με πλήκτρα, ακόμα και με σαξόφωνο. Με occult θεματολογία και με κάμποσο fuzz.' },
  ],
  props: [
    { x: 37, y: 18, kind: 'marquee', label: 'ΘΕΑΤΡΟ\nΤΩΝ ΟΝΕΙΡΩΝ', dy: 70 },
    { x: 100.5, y: 18, kind: 'justice', text: 'Η Δικαιοσύνη έχει δεμένα μάτια. Και, αν κρίνεις από το mix, δεν άκουσε ποτέ το μπάσο.' },
    { x: 127.2, y: 10, kind: 'lamp' }, { x: 131, y: 10, kind: 'lane', text: 'Η Remedy Lane ξανά. Την έχει στους πέντε του και ο Καλαμούτσος.' }, { x: 143, y: 10, kind: 'lamp' },
    { x: 184.5, y: 12, kind: 'polka' },
    { x: 264, y: 14, kind: 'seats' }, { x: 279, y: 14, kind: 'seats' },
  ],
  skies: [{ x0: 212, x1: 254, kind: 'aurora' }],
  chaos: ['ΤΡΑΚ!', 'ΤΡΑΚ!', 'ΤΡΑΚ!'],
  cave: [42, 150],
  bass: [44, 16.6],
  boss: { x0: 256, x1: 289, floor: 14, name: 'Ο ΜΕΓΑΣ ΥΠΟΒΟΛΕΑΣ', kind: 'prompter', acts: ['ΠΡΑΞΗ ΔΕΥΤΕΡΗ', 'ΠΡΑΞΗ ΤΡΙΤΗ'] },
  // Lines from his own Rocking.gr profile, not invented dialogue.
  ending: [
    'Από το προφίλ του:\n\n«Αντιλαμβάνεται τη μουσική άλλοτε ως μια εναλλακτική γέφυρα επικοινωνίας, άλλοτε ως ένα θέαμα βγαλμένο από το θέατρο των ονείρων»',
    '«Σαν έναν παράλληλο κόσμο που συντροφεύει και χρωματίζει τον πραγματικό, συνήθως με ευχάριστες αποχρώσεις του γκρι.»',
  ],
}
