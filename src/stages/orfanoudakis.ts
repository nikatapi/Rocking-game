import type { StageData } from './types'

export const orfanoudakis: StageData = {
  id: 'orfanoudakis', editor: 'Μάνος Κορνηλάκης - Ορφανουδάκης', title: 'Ο ΧΑΡΤΗΣ ΔΕΝ ΕΙΝΑΙ Ο ΤΟΠΟΣ',
  width: 268, height: 26, sea: 24, start: [4, 18],
  skin: { walker: 'legs', gull: 'zephyr', quant: 'pin', heavy: 'pin', npc: 'mapper', power: 'map', terrain: 'parchment', sky: 'c-sky', far: 'c-far', mid: 'c-mid', sea: 'c-sea', clouds: 'c-clouds', popup: 'sketch', cloudTint: 0xffffff, rain: false },
  power: { kind: 'fold', button: 'ΔΙΠΛΩΣΗ', found: 'Ο ΧΑΡΤΗΣ!' },
  assist: 'ΣΥΝΤΟΜΟΣ ΔΡΟΜΟΣ',
  solids: [
    // 1. The coast, 2. the lane with the tall house
    [0, 19, 28, 7], [50, 19, 24, 7], [60, 14, 5, 5],
    // 3. After the mid-air crease, 4. the tree and the hollow under it
    [90, 12, 14, 14], [131, 12, 20, 3], [131, 15, 2, 6], [149, 15, 2, 6], [131, 21, 20, 5],
    // 5. Under the cracked sky, 6. seven candles, 7. the study
    [160, 13, 16, 13], [198, 13, 24, 13], [226, 13, 42, 13],
  ],
  slabs: [[116, 9, 3], [165, 6, 6], [180, 15, 3], [186, 13, 3], [192, 14, 3]],
  breaks: [], rivers: [], dice: [],
  popups: [[108, 11], [112.5, 10], [122.5, 10], [127.3, 11]],
  // Same letter, same fold. Height above (or below) the crease carries over.
  folds: [
    { a: [26, 19], b: [53, 19] }, { a: [57, 19], b: [62, 14] }, { a: [77.5, 19], b: [92.5, 12] },
    { a: [146, 12], b: [136, 21] }, { a: [154.5, 12], b: [161.5, 13] }, { a: [174, 13], b: [166.2, 6] },
    { a: [234, 13], b: [262, 13] },
  ],
  fakes: [[177.5, 12, 4], [190, 10.5, 4], [183.5, 9.5, 3]],
  piano: { x: 201, y: 13, n: 7, record: 4, step: 2 },
  enemies: [
    { type: 'walker', x: 14, y: 19 }, { type: 'gull', x: 24, y: 12 }, { type: 'walker', x: 71, y: 19 }, { type: 'walker', x: 98, y: 12 }, { type: 'gull', x: 111, y: 5 },
    { type: 'walker', x: 141, y: 12 }, { type: 'walker', x: 142, y: 21 }, { type: 'quant', x: 170, y: 4 }, { type: 'gull', x: 189, y: 6 },
    { type: 'walker', x: 209, y: 13 }, { type: 'quant', x: 218, y: 3 },
  ],
  records: [
    { x: 63.5, y: 10.8, cover: 'lane', real: 'Pain Of Salvation · Remedy Lane' },
    { x: 117.5, y: 5.8, cover: 'c-hand', real: 'Steven Wilson · Hand.Cannot.Erase' },
    { x: 143.5, y: 19.7, cover: 'c-tree', real: 'Opeth · Heritage' },
    { x: 169.5, y: 4.8, cover: 'c-crack', real: 'Mastodon · Crack The Skye' },
    { x: 217, y: 11.7, cover: 'c-seven', real: 'Iron Maiden · Seventh Son Of A Seventh Son' },
  ],
  hearts: [[55, 18], [96, 11], [134.5, 20], [164, 12], [200, 12], [229, 12]],
  checkpoints: [[51.4, 19], [67.5, 19], [94.5, 12], [133, 12], [163, 13], [199.5, 13], [227.5, 13]],
  signs: [
    { x: 7, y: 19, text: 'Πέμπτος στη λίστα. Ο χάρτης λέει ότι ο δρόμος συνεχίζει. Ο τόπος διαφωνεί.' },
    { x: 23.5, y: 19, text: 'Η κόκκινη γραμμή είναι τσάκιση. Δίπλωσε τον χάρτη πάνω της και βγαίνεις στην άλλη με το ίδιο γράμμα.' },
    { x: 55.3, y: 19, text: 'Οι τσακίσεις δεν χρειάζεται να είναι στο ίδιο ύψος.' },
    { x: 72.4, y: 19, text: 'Αυτή η τσάκιση είναι στον αέρα. Πήδα και δίπλωσε εκεί.' },
    { x: 175, y: 13, text: 'Ό,τι είναι σχεδιασμένο με διακεκομμένη υπάρχει μόνο στον χάρτη.' },
  ],
  carvings: [],
  // Quotes are verbatim from his "Τα καλύτερα άλμπουμ του 2026" on Rocking.gr (18/12/2026).
  posters: [
    { x: 10.5, y: 19, art: 'verses', artist: 'Karnivool', album: 'In Verses', quote: 'Το πιο όμορφο, εντυπωσιακό, και πλήρες άλμπουμ της χρονιάς αποφασίστηκε στην αρχή της' },
    { x: 17.5, y: 19, art: 'wulyf', artist: 'Wu Lyf', album: 'A Wave That Will Never Break', quote: 'μία προσωπική κατάθεση, βαπτισμένη στην πνευματικότητα και το ροκ λυρισμό' },
    { x: 101.5, y: 12, art: 'ogledd', artist: 'Hen Ogledd', album: 'Discombobulated', quote: 'νιώθεις ότι κάποιος γελάει μαζί σου. Κι ωστόσο πείθουν όσο λίγοι.' },
    { x: 98, y: 12, art: 'memorials', artist: 'Memorials', album: 'All Clouds Bring Not Rain', quote: "το ένα κομμάτι είναι καλύτερο απ' το επόμενο (ή το προηγούμενο)" },
    { x: 142.5, y: 12, art: 'modern', artist: 'Modern Woman', album: "Johnny's Dreamworld", quote: 'παράδοξες μουσικές, αλλόκοτες ιστορίες, μπόλικο συναίσθημα και πολύ ταλέντο' },
    { x: 139.5, y: 21, art: 'exxul', artist: 'Exxûl', album: 'Sealed Into None', quote: 'Δέος και ατμόσφαιρα' },
    { x: 171.5, y: 13, art: 'marrow', artist: 'Mastodon', album: 'Marrow Deep', quote: 'ξεπετάχτηκε ως ένα προσωπικό safe-place' },
    { x: 220, y: 13, art: 'dja', artist: 'Marina Herlop', album: 'Dja Dja', quote: 'Μυστήριο, σκοτεινό, άγριο και ολοσδιόλου σαγηνευτικό' },
    { x: 230.6, y: 13, art: 'deface', artist: 'The Messthetics And James Brandon Lewis', album: 'Deface The Currency', quote: 'Δηλώνω ανυποψίαστος ακροατής που παρασύρθηκε στη jazz παρά τη θέλησή του' },
    { x: 148.5, y: 12, art: 'tar', artist: 'Mother Of Millions', album: 'T', quote: 'έναν δίσκο γεμάτο ποιητική και πόνο' },
  ],
  props: [
    { x: 69.8, y: 19, kind: 'lane', text: 'Remedy Lane. Ο δρόμος υπάρχει και στον χάρτη του Καλαμούτσου.' },
    { x: 62.5, y: 19, kind: 'house' },
    { x: 105.2, y: 12, kind: 'eraser', text: 'Η γόμα σβήνει ό,τι πατάς. Το κομμάτι με το χέρι δεν σβήνεται.' },
    { x: 117.5, y: 9, kind: 'hand' },
    { x: 138, y: 12, kind: 'heritage', text: 'Οι ρίζες πάνε πιο βαθιά από το δέντρο. Κάπου υπάρχει τσάκιση για κάτω.' },
    { x: 141, y: 21, kind: 'roots' },
    { x: 147.2, y: 21, kind: 'chest', text: 'Σεντούκι. «Ανέκδοτο έπος του Don Rosa», γράφει. Κλειδωμένο. Φυσικά.' },
    { x: 168, y: 9.6, kind: 'skycrack' },
    { x: 200, y: 13, kind: 'crystal', text: 'Επτά κεριά. Άναψέ τα όλα και το έβδομο θα φέρει το έβδομο.' },
  ],
  skies: [],
  chaos: ['ΤΣΑΚ!', 'ΕΚΤΟΣ ΧΑΡΤΗ', 'ΔΙΠΛΩΘΗΚΕ'],
  cave: [131, 151],
  bass: [20, 17.6],
  boss: { x0: 231, x1: 267, floor: 13, name: 'Ο ΜΕΓΑΣ ΔΙΑΒΗΤΗΣ', kind: 'dividers', acts: ['ΝΕΑ ΚΛΙΜΑΚΑ', 'ΕΔΩ ΔΡΑΚΟΝΤΕΣ'] },
  // Lines from his own Rocking.gr profile, not invented dialogue.
  ending: [
    'Από το προφίλ του:\n\n«Υπαρξιακά δεμένος με την λογοτεχνία και τη μουσική, χαρτογραφεί και τις δύο με την υπενθύμιση ότι οι χάρτες δεν είναι ποτέ ο τόπος ο ίδιος.»',
    '«Του αρέσει ό,τι μπορεί να περιγράψει ως πολύχρωμο, παραμυθικό, μυστηριακό, και ανατρεπτικό.»',
  ],
}
