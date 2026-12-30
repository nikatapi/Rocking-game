import type { StageData } from './types'

export const marinis: StageData = {
  id: 'marinis', editor: 'Αντώνης Μαρίνης', title: 'ΣΥΝΟΔΕΙΑ BOOKLET',
  width: 290, height: 26, sea: 24, start: [4, 18],
  skin: { walker: 'bug', gull: 'cursor', quant: 'error', heavy: 'error', npc: 'reader', power: 'booklet', terrain: 'circuit', sky: 'm-sky', far: 'm-far', mid: 'm-mid', sea: 'm-bits', cloudTint: 0xffffff, rain: false },
  power: { kind: 'paste', button: 'ΣΕΛΙΔΑ', found: 'ΤΟ BOOKLET!' },
  assist: 'ΔΙΠΛΟ ΣΑΛΟΝΙ',
  solids: [
    // 1. Desktop, 2. the wall of Justice
    [0, 19, 30, 7], [41, 18, 30, 8], [53, 11, 7, 7],
    // 3. After the pop-ups: the server room (with ceiling)
    [98, 14, 50, 12], [98, 0, 50, 4],
    // 4. The two slashes, 5. the piano
    [155, 12, 3, 14], [165, 10, 3, 16], [176, 12, 26, 14],
    // 6. Last stop and the hall
    [216, 12, 20, 14], [240, 13, 50, 13],
  ],
  slabs: [[141, 6, 6]],
  breaks: [], rivers: [], dice: [],
  popups: [[74, 17], [79, 15], [84, 13], [89, 15], [94, 14]],
  // No beat: always on, so only a page can stop it. Beat 0 and 1 take turns.
  lasers: [{ x: 106, y0: 4, y1: 14 }, { x: 113, y0: 4, y1: 14, beat: 0 }, { x: 116.5, y0: 4, y1: 14, beat: 1 }, { x: 120, y0: 4, y1: 14, beat: 0 }, { x: 126, y0: 4, y1: 14 }],
  doors: [{ x: 131, y: 14 }, { x: 134.5, y: 14 }, { x: 138, y: 14, to: [142.5, 6] }],
  piano: { x: 180, y: 12, n: 12, record: 4 },
  enemies: [
    { type: 'walker', x: 17, y: 19 }, { type: 'gull', x: 44, y: 11 }, { type: 'walker', x: 65, y: 18 }, { type: 'gull', x: 68, y: 9 },
    { type: 'walker', x: 110, y: 14 }, { type: 'quant', x: 123, y: 4 }, { type: 'walker', x: 129, y: 14 }, { type: 'quant', x: 145, y: 7 },
    { type: 'gull', x: 171, y: 3 }, { type: 'walker', x: 198, y: 12 }, { type: 'gull', x: 210, y: 4 }, { type: 'walker', x: 228, y: 12 }, { type: 'walker', x: 246, y: 13 },
  ],
  records: [
    { x: 48, y: 6.6, cover: 'k-scales', real: 'Metallica · ...And Justice For All' },
    { x: 84, y: 6.8, cover: 'm-ok', real: 'Radiohead · OK Computer' },
    { x: 145.5, y: 4.9, cover: 'm-door', real: 'Evanescence · The Open Door' },
    { x: 161.5, y: 5.2, cover: 'm-slash', real: 'Architects · Lost Forever // Lost Together' },
    { x: 195.5, y: 10.7, cover: 'm-member', real: 'Olafur Arnalds · Re:member' },
  ],
  hearts: [[56, 10], [103, 13], [147, 13], [178, 11], [219, 11], [252, 12]],
  checkpoints: [[42.5, 18], [70, 18], [100, 14], [147.2, 14], [177, 12], [217, 12], [241.5, 13]],
  signs: [
    { x: 7, y: 19, text: 'Τέταρτος στη λίστα. Κομπιούτερς, αριθμοί και μουσικές.' },
    { x: 26.5, y: 19, text: 'Στον αέρα, κόλλα μια σελίδα κάτω από τα πόδια σου και ξαναπήδα. Έχεις δύο.' },
    { x: 51.5, y: 18, text: 'Πολύ ψηλό για ένα άλμα. Όχι για ένα άλμα και μια σελίδα.' },
    { x: 102, y: 14, text: 'Η σελίδα κόβει την ακτίνα. Πήδα, κόλλα την από πάνω και πέρνα από κάτω.' },
    { x: 200.5, y: 12, text: 'Μεγάλο κενό. Θα χρειαστείς και τις δύο σελίδες.' },
  ],
  carvings: [{ x: 108, y: 7, text: '01001111 01001011' }, { x: 128, y: 7, text: 'SHUFFLE: ON' }],
  // Quotes are verbatim from his "Τα καλύτερα άλμπουμ του 2026" on Rocking.gr (15/12/2026).
  posters: [
    { x: 13, y: 19, art: 'verses', artist: 'Karnivool', album: 'In Verses', quote: 'το standing ovation είναι μόνο δίκαιο' },
    { x: 23, y: 19, art: 'falling', artist: 'The Warning', album: "Everything's Falling", quote: 'Η μία χιτάρα μετά την άλλη. Φρέσκο μέχρι εκεί που δεν πάει.' },
    { x: 62.5, y: 18, art: 'frozen', artist: 'Jack White', album: 'Frozen Charlotte', quote: 'Λευκές ρίγες σε μαυρομπλέ καμβά' },
    { x: 110, y: 14, art: 'nine', artist: 'Russian Circles', album: 'Nine', quote: 'Είναι απλά λίγο πάνω από τα δυσθεώρητα στάνταρ τους' },
    { x: 128.3, y: 14, art: 'sanctuary', artist: 'Evanescence', album: 'Sanctuary', quote: 'Ψηλά στη λίστα με τις πιο εμφατικές επιστροφές στις νίκες στην πρόσφατη μνήμη' },
    { x: 198, y: 12, art: 'killing', artist: 'Emma Ruth Rundle', album: 'These Killing Times', quote: 'Ειλικρινές, ατμοσφαιρικό, φορτισμένο, χωρίς ίχνος υπερβολής' },
    { x: 221.5, y: 12, art: 'dopamine', artist: 'Fontaines D.C.', album: 'Dopamine Chamber', quote: 'με λόγο και ουσία, και την ιρλανδική σημαία να κυματίζει περήφανα στο βάθος' },
    { x: 225.5, y: 12, art: 'cannonball', artist: 'Man/Woman/Chainsaw', album: 'Cannonball', quote: 'Τόσο παράξενο που γίνεται κουλ ή τόσο κουλ που γίνεται παράξενο;' },
    { x: 233, y: 12, art: 'broco', artist: 'Don Broco', album: 'Nightmare Tripping', quote: 'Γνήσια μοντέρνο, ακομπλεξάριστα εκκεντρικό, αναπάντεχα πιασάρικο' },
    { x: 249, y: 13, art: 'weekend', artist: 'Phoebe Bridgers', album: 'Lost Weekend', quote: 'Ένας σύγχρονος εναλλακτικός θρίαμβος' },
  ],
  props: [
    { x: 10, y: 19, kind: 'booklets', text: 'Στοίβα από booklet. Στίχοι, credits, ευχαριστίες. Κανείς δεν πρόλαβε να τα διαβάσει στο shuffle.' },
    { x: 48, y: 18, kind: 'justice', text: 'Η Δικαιοσύνη ξανά. Την έχουν στους πέντε τους και ο Μαρίνης και ο Καραδημήτρης.' },
    { x: 68, y: 18, kind: 'crt', text: 'Ο υπολογιστής λέει ΟΚ. Τα παράθυρα κλείνουν μόλις τα πατήσεις.' },
    { x: 161.5, y: 23, kind: 'slashes' },
    { x: 157, y: 12, kind: 'comment', text: 'Lost Forever // Lost Together. Ανάμεσα στις δύο γραμμές, κάτι γυαλίζει.' },
    { x: 178.6, y: 12, kind: 'upright', text: 'Ένα πιάνο που παίζει μόνο του. Πάτα και τα δώδεκα πλήκτρα για να θυμηθεί.' },
  ],
  skies: [],
  chaos: ['ΔΙΟΡΘΩΘΗΚΕ!', '404', 'CTRL+Z'],
  cave: [97, 148],
  bass: [20, 17.6],
  boss: { x0: 254, x1: 289, floor: 13, name: 'Ο ΜΕΓΑΣ ΑΛΓΟΡΙΘΜΟΣ', kind: 'algorithm', acts: ['ΤΥΧΑΙΑ ΣΕΙΡΑ', 'ΣΟΥ ΠΡΟΤΕΙΝΩ ΤΑ ΙΔΙΑ'] },
  // Lines from his own Rocking.gr profile, not invented dialogue.
  ending: [
    'Από το προφίλ του:\n\n«Κομπιούτερς, αριθμοί και μουσικές. Προτιμά το ροκ του σκοτεινό και έξυπνο. (Συνήθως.)»',
    '«Εκτιμά εξίσου ιδιότροπες και πιασάρικες μελωδίες. Πιστεύει ότι η ιδανική ακρόαση δίσκου γίνεται συνοδεία booklet.»',
  ],
}
