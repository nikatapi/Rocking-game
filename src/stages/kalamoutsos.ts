import type { StageData } from './types'

export const kalamoutsos: StageData = {
  id: 'kalamoutsos', editor: 'Αντώνης Καλαμούτσος', title: 'ΠΑΝΩ ΣΤΟΝ ΑΤΛΑΝΤΙΚΟ',
  width: 274, height: 26, sea: 24, start: [4, 18],
  skin: { walker: 'walker', gull: 'gull', quant: 'quant', heavy: 'mirror', npc: 'bassist', power: 'bass', terrain: 'basalt', sky: 'sky', far: 'far', mid: 'mid', sea: 'sea', cloudTint: 0xffffff, rain: true },
  power: { kind: 'bass', button: 'ΜΠΑΣΟ', found: 'ΤΟ ΜΠΑΣΟ!' },
  assist: 'ΜΠΑΣΟ ΤΟΥ ΑΤΛΑΝΤΙΚΟΥ',
  solids: [
    // 1. Shore
    [0, 19, 23, 7], [23, 17, 8, 9], [34, 18, 15, 8], [53, 16, 36, 10],
    // 2. First river, then the plateau
    [100, 9, 19, 17], [119, 13, 12, 13], [131, 16, 8, 10],
    // 3. Cave: ceiling, floor
    [126, 0, 38, 6], [142, 17, 22, 9],
    // 4. Landing after the second river, then the arena
    [186, 17, 15, 9], [222, 16, 20, 10], [242, 18, 32, 8],
  ],
  slabs: [[38, 15, 4], [56, 13, 3], [60, 10, 3], [150, 14, 4], [155, 13, 5], [230, 13, 4]],
  breaks: [[79, 7, 2, 9], [155, 11, 1, 2], [159, 11, 1, 2], [155, 10, 5, 1], [161, 6, 2, 11]],
  rivers: [
    { x: 89, w: 11, water: 21, head: [93, 16], to: [93, 8],
      lines: ['Σε άκουσα από το βουνό. Ανέβα στο κεφάλι μου.', 'Τώρα παίξε μια χαμηλή νότα και θα σηκωθώ.'] },
    { x: 164, w: 22, water: 21, head: [165, 17], to: [181, 17],
      lines: ['Εδώ κάνω στροφή. Στα αγγλικά τη λένε oxbow. Ναι, σαν τους Oxbow.', 'Παίξε. Τα ποτάμια δεν κρατάνε τέμπο.'] },
  ],
  dice: [[204, 16], [210, 16], [216, 16]],
  enemies: [
    { type: 'walker', x: 43, y: 18 }, { type: 'gull', x: 66, y: 11 },
    { type: 'walker', x: 84, y: 16 },
    { type: 'walker', x: 106, y: 9 }, { type: 'gull', x: 112, y: 4 }, { type: 'walker', x: 125, y: 13 },
    { type: 'quant', x: 134, y: 7, mirror: 'THIS MIRROR WEIGHS A TON' }, { type: 'quant', x: 145, y: 7 }, { type: 'quant', x: 148, y: 7 },
    { type: 'gull', x: 178, y: 10 },
    { type: 'walker', x: 196, y: 17 }, { type: 'gull', x: 220, y: 9 },
    { type: 'walker', x: 231, y: 16 }, { type: 'walker', x: 236, y: 16 },
  ],
  records: [
    { x: 61.5, y: 8.7, cover: 'face', real: 'King Crimson · In The Court Of The Crimson King' },
    { x: 94.5, y: 4.6, cover: 'ship', real: 'Bathory · Twilight Of The Gods' },
    { x: 157.5, y: 12, cover: 'lane', real: 'Pain Of Salvation · Remedy Lane' },
    { x: 174, y: 13.8, cover: 'duke', real: 'Oxbow · Thin Black Duke' },
    { x: 211.5, y: 9, cover: 'folk', real: 'Lankum · False Lankum' },
  ],
  hearts: [[87, 15], [136, 15], [193, 16], [239, 15]],
  checkpoints: [[70, 16], [103, 9], [152, 17], [188, 17], [227, 16]],
  signs: [
    { x: 8, y: 19, text: 'Η Τάξη έκλεψε το Top 30. Ό,τι δεν χωράει στο πλέγμα της, το κόβει.' },
    { x: 27, y: 17, text: 'Πέτα βινύλια στους μετρονόμους. Ή πήδα πάνω τους.' },
    { x: 77, y: 16, text: 'Μπλοκ σε τέλειο πλέγμα. Μόνο το μπάσο τα ραγίζει.' },
    { x: 129, y: 13, text: 'Προσοχή: εδώ κάτω γίνεται κβαντισμός.' },
    { x: 199, y: 17, text: 'Τα ζάρια αποφασίζουν μόνα τους. Παίξε μπάσο για να τα πείσεις.' },
  ],
  // Quotes are verbatim from his "Τα καλύτερα άλμπουμ του 2026" on Rocking.gr (14/12/2026).
  posters: [
    { x: 14, y: 19, art: 'verses', artist: 'Karnivool', album: 'In Verses', quote: 'η επιστροφή των Karnivool άργησε αλλά έφερε όσα επιθυμούσαμε' },
    { x: 46, y: 18, art: 'noise', artist: 'Gilla Band', album: 'Pugnello', quote: 'εξακολουθούν να ανοίγουν τους noise rock δρόμους που άλλοι θα ανακαλύψουν στο μέλλον' },
    { x: 55, y: 16, art: 'wall', artist: 'Trá Pháidín', album: "Cloch 's Clai", quote: 'Οι Can ζουν κρυμμένοι μέσα στην kraut/folk μιας "μικρής" ιρλανδικής κολεκτίβας' },
    { x: 82.5, y: 16, art: 'water', artist: 'Diles Que No Me Maten', album: 'Escrito En Agua', quote: 'μια νέα μαγεία μέσα σε έναν ήχο ζεστό, αληθινό, οικείο' },
    { x: 106.5, y: 9, art: 'mountain', artist: 'Gorillaz', album: 'The Mountain', quote: 'καρφώνουν την σημαία τους σε νέες κορυφές' },
    { x: 122, y: 13, art: 'space', artist: 'Cryptic Shift', album: 'Overspace & Supertime', quote: 'Μια διαστημική extreme tech metal όπερα' },
    { x: 132.6, y: 16, art: 'mirror', artist: 'Interpol', album: 'This Mirror Weighs A Ton', quote: 'η ψυχή που κουβαλάει το άλμπουμ ζυγίζει πολύ περισσότερο από έναν τόνο' },
    { x: 157, y: 17, art: 'fire', artist: 'Neurosis', album: 'An Undying Love For A Burning World', quote: 'έναν δίσκο που άπλωσε τα χέρια του να μας θεραπεύσει' },
    { x: 194, y: 17, art: 'psych', artist: 'Slift', album: 'Fantasia', quote: 'η πιο καυτή heavy psych μπάντα των καιρών μας' },
    { x: 234, y: 16, art: 'nail', artist: 'YHWH Nailgun', album: 'Magazine', quote: 'Η τέχνη του να λες περισσότερα, μειώνοντας και αφαιρώντας' },
  ],
  props: [
    { x: 60.6, y: 10, kind: 'banner' }, { x: 62.7, y: 10, kind: 'throne' },
    { x: 112, y: 9, kind: 'longship', text: 'Ένα πλοίο που περίμενε το λυκόφως των θεών. Κάπου ακούγονται Bathory.' },
    { x: 143.5, y: 17, kind: 'lamp' }, { x: 149.6, y: 17, kind: 'lane', text: 'Οδός Remedy Lane. Pain Of Salvation, δεύτερη πόρτα δεξιά.' }, { x: 154, y: 17, kind: 'lamp' },
    { x: 190, y: 17, kind: 'duke', text: 'Ένας λεπτός, μαύρος δούκας. Σε χαιρετά και δεν εξηγεί τίποτα.' },
    { x: 224, y: 16, kind: 'stone', text: 'Χαραγμένο στην πέτρα: «No Human Tongue Can Tell». Της Radie Peat, από τους Lankum.' },
  ],
  skies: [{ x0: 52, x1: 70, kind: 'crimson' }, { x0: 97, x1: 125, kind: 'aurora' }],
  chaos: ['PUGNELLO!', 'OVERSPACE!', 'ΕΓΙΝΕ ΔΙΣΚΟΙ'],
  carvings: [
    { x: 133, y: 10, text: 'ΔΕΝ ΧΩΡΑΩ' }, { x: 143, y: 12, text: 'ΠΟΥΘΕΝΑ' },
    { x: 151, y: 8, text: 'ΜΟΝΟ ΣΤΑ ΚΕΙΜΕΝΑ' },
  ],
  cave: [126, 164],
  bass: [74, 14.6],
  boss: { x0: 243, x1: 273, floor: 18, name: 'Ο ΜΕΓΑΣ ΜΕΤΡΟΝΟΜΟΣ', kind: 'metronome', acts: ['ΧΑΝΕΙ ΤΟ ΜΕΤΡΟ: 7/8', 'ΚΑΝΕΝΑ ΜΕΤΡΟ'] },
  // Lines from his own Rocking.gr profile, not invented dialogue.
  ending: [
    'Από το προφίλ του:\n\n«Αναζητά την ουσία της ανθρώπινης έκφρασης πίσω από τον ήχο και πιστεύει ότι οι δυνάμεις του χάους και της τυχαιότητας (θα έπρεπε να) εξουσιάζουν την Τέχνη.»',
    '«Ζει πάνω στον Ατλαντικό, μιλάει με ποτάμια και γενικώς πιστεύει ότι δεν χωράει πουθενά παρά μόνο στα κείμενα και το μπάσο του.»',
  ],}
