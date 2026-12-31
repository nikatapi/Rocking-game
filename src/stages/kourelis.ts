import type { StageData } from './types'

export const kourelis: StageData = {
  id: 'kourelis', editor: 'Παντελής Κουρέλης', title: 'ΚΑΘΕ ΒΡΑΔΥ ΣΥΝΑΥΛΙΑ',
  width: 266, height: 26, sea: 22, start: [4, 11],
  skin: { walker: 'combo', gull: 'setlist', quant: 'gigspot', heavy: 'gigspot', npc: 'reporter', power: 'jack', terrain: 'venue', sky: 'r-sky', far: 'r-far', mid: 'r-mid', sea: 'crowd', clouds: 'r-beams', heal: 'plugs', cloudTint: 0xffffff, rain: false },
  power: { kind: 'cable', button: 'ΚΑΛΩΔΙΟ', found: 'ΕΝΑ ΚΑΛΩΔΙΟ!' },
  assist: 'ΕΝΑ ENCORE',
  solids: [
    [0, 12, 16, 2], [0, 17, 20, 9], [20, 12, 10, 14], [40, 17, 26, 9], [57, 10, 4, 7], [92, 17, 8, 9], [114, 17, 16, 9],
    [138, 12, 4, 14], [149, 10, 4, 16], [160, 17, 10, 9], [180, 17, 24, 9], [214, 17, 52, 9],
  ],
  slabs: [[18, 14.6, 2], [102, 11.5, 4], [118, 13.4, 4], [189, 4.4, 5]],
  breaks: [], rivers: [], dice: [],
  // x, y, rope length in tiles, sideways sway.
  sockets: [
    [35, 6.5, 4.5, 0], [53.8, 8.5, 3.4, 0], [71, 8.5, 4.6, 0], [79, 8, 4.6, 1.3], [87, 8.5, 4.6, 0], [107.5, 8.4, 10.4, 0],
    [134, 8.4, 4, 0], [145.4, 6, 3.6, 0], [156.5, 7.5, 4.4, 0], [175, 9, 5, 0], [181.5, 5.6, 3, 0], [186.5, 2.4, 2, 0], [209, 9, 4.8, 0],
    [230, 8, 4.4, 0], [239, 7.6, 4.4, 0], [248, 8, 4.4, 0],
  ],
  raven: { record: 4, at: [[125, 17], [140, 12], [151, 10]] },
  enemies: [
    { type: 'walker', x: 25, y: 12 }, { type: 'walker', x: 48, y: 17 }, { type: 'quant', x: 64, y: 7 }, { type: 'gull', x: 75, y: 7 }, { type: 'walker', x: 96, y: 17 }, { type: 'gull', x: 112, y: 9 },
    { type: 'walker', x: 121, y: 17 }, { type: 'gull', x: 146, y: 9 }, { type: 'walker', x: 166, y: 17 }, { type: 'walker', x: 185, y: 17 }, { type: 'quant', x: 194, y: 8 }, { type: 'walker', x: 199, y: 17 }, { type: 'gull', x: 210, y: 8 },
  ],
  records: [
    { x: 3, y: 15.6, cover: 'k-exile', real: 'The Rolling Stones · Exile On Main St.' },
    { x: 83, y: 9.2, cover: 'k-master', real: 'Metallica · Master Of Puppets' },
    { x: 107.5, y: 18.6, cover: 'k-nola', real: 'Down · Nola' },
    { x: 191.5, y: 2.8, cover: 'k-later', real: 'Tool · Lateralus' },
    { x: 151, y: 8.4, cover: 'k-raven', real: 'Steven Wilson · The Raven That Refused To Sing (And Other Stories)' },
  ],
  hearts: [[27.5, 11], [64.5, 16], [98, 16], [128.5, 16], [162, 16], [202.5, 16], [216, 16]],
  checkpoints: [[41, 17], [93, 17], [115, 17], [161, 17], [181, 17], [215, 17]],
  signs: [
    { x: 7, y: 12, text: 'Όγδοη στη λίστα. Στο προφίλ του δεν έχει βιογραφικό. Έχει σαράντα σελίδες κείμενα.' },
    { x: 22, y: 12, text: 'Ρίξε το καλώδιο στην πρίζα που ανάβει. Κρατήσου, πάρε φόρα και πήδα.' },
    { x: 51, y: 17, text: 'Αριστερά και δεξιά για φόρα. Όσο πιο ψηλά αφήσεις, τόσο πιο μακριά πας.' },
    { x: 94.5, y: 17, text: 'Τα πράγματα που αξίζουν στη Νέα Ορλεάνη είναι χαμηλά, πάνω από τον βάλτο.' },
    { x: 117, y: 17, text: 'Το κοράκι δεν τραγουδάει. Πήγαινε από κοντά, μέχρι να μην έχει πού να πάει.' },
    { x: 163, y: 17, text: 'Πέντε, τρία, δύο. Το καλώδιο μικραίνει όσο πλησιάζεις το κέντρο.' },
    { x: 219, y: 17, text: 'Πέσε του από ψηλά με το καλώδιο. Με δίσκους μόνο όταν παίρνει ανάσα.' },
  ],
  carvings: [],
  // Quotes are verbatim from his "Τα καλύτερα άλμπουμ του 2026" on Rocking.gr (18/12/2026).
  posters: [
    { x: 11, y: 12, art: 'rverses', artist: 'Karnivool', album: 'In Verses', quote: 'Οι Αυστραλοί είχαν δεκατρία ολόκληρα χρόνια να βγάλουν δίσκο, αλλά η ποιότητά τους παραμένει απαράλλακτη.' },
    { x: 44.5, y: 17, art: 'necro', artist: 'Green Lung', album: 'Necropolitan', quote: 'Κορυφαία και πολύ προσεγμένη δουλειά και πάλι από τους Λονδρέζους.' },
    { x: 63, y: 17, art: 'racid', artist: 'Uncle Acid And The Deadbeats', album: 'Shapes Of Midnight', quote: 'φέτος η παρέα του Kevin Starrs πετυχαίνει διάνα' },
    { x: 97, y: 17, art: 'whigs', artist: 'The Afghan Whigs', album: 'Soft Control', quote: 'έχουν τη μαεστρία να ακούγονται ταυτόχρονα και ώριμοι και τραχείς' },
    { x: 123.5, y: 17, art: 'rmarrow', artist: 'Mastodon', album: 'Marrow Deep', quote: 'Αυτή η μπάντα παραμένει εκπληκτική στις studio δουλειές της, μην έχοντας λαθέψει ποτέ.' },
    { x: 127, y: 17, art: 'dots', artist: 'Angine De Poitrine', album: 'Vol.II', quote: 'η μουσική τους είναι τέτοια που είναι πολύ εύκολο να κολλήσεις μαζί τους' },
    { x: 167.5, y: 17, art: 'fantasia', artist: 'Slift', album: 'Fantasia', quote: 'Παίζουν μεγάλη μπάλα στο ψυχεδελικό hard rock.' },
    { x: 188, y: 17, art: 'liminal', artist: 'Liminal Sky', album: "All Tomorrow's Darkness", quote: 'Απολαύστε υπεύθυνα.' },
    { x: 197, y: 17, art: 'rfrozen', artist: 'Jack White', album: 'Frozen Charlotte', quote: 'ένας από τους τελευταίους rock stars να κρατάει το rock ζωντανό' },
    { x: 200.5, y: 17, art: 'farewell', artist: 'Megadeth', album: 'Megadeth', quote: 'αυτός είναι ένας άξιος αποχαιρετισμός' },
  ],
  props: [
    { x: 14, y: 12, kind: 'mainst', text: 'Το υπόγειο είναι από κάτω. Εκεί ηχογραφούνται τα καλύτερα.' },
    { x: 48, y: 17, kind: 'venuesign', text: '«Εδώ χτυπήθηκαν μέχρι και οι τοίχοι»' },
    { x: 79, y: 10, kind: 'puppeteer' },
    { x: 104, y: 22.1, kind: 'cypress' }, { x: 111.5, y: 22.1, kind: 'cypress' },
    { x: 104, y: 11.5, kind: 'balcony' },
    { x: 164.5, y: 17, kind: 'venuesign', text: '«Ο κόσμος γουστάρει Goat!»' },
    { x: 183, y: 13, kind: 'fibonacci' },
    { x: 223, y: 17, kind: 'riser', text: '«Πρέπει να ήταν όλα καρφωμένα στο πάτωμα, δεν μπορεί να εξηγηθεί αλλιώς.»' },
  ],
  skies: [],
  chaos: ['ΤΕΛΟΣ SET', 'STAGE DIVE', 'ΜΙΚΡΟΦΩΝΙΣΜΟΣ'],
  cave: [40, 66],
  bass: [17.2, 10.4],
  boss: { x0: 219, x1: 259, floor: 17, name: 'ΤΟ ΞΕΚΑΡΦΩΤΟ DRUMKIT', kind: 'kit', acts: ['ΞΕΚΑΡΦΩΘΗΚΕ', 'ΠΕΤΑΕΙ ΠΙΑΤΙΝΙΑ'] },
  // No bio on his profile, so these are lines from his own live report of Goat @ Gazarte, 31/10/26.
  ending: [
    'Από ανταπόκρισή του:\n\n«...δικαιώνοντας τους πιο φανατικούς που βρέθηκαν στο Gazarte και τις δύο βραδιές. Τι εννοείται αν υπήρξαν τέτοιοι – φυσικά και υπήρξαν, πάντα υπάρχουν!»',
    '«...δεν είχε κάποια συγκεκριμένη κορύφωση, αλλά ήταν όλη μια κορύφωση.»',
  ],
}
