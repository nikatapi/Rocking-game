import type { StageData } from './types'

export const antoniadis: StageData = {
  id: 'antoniadis', editor: 'Αντώνης Αντωνιάδης', title: 'Ο ΘΟΡΥΒΟΣ ΧΟΡΕΥΕΤΑΙ',
  width: 276, height: 26, sea: 24, start: [4, 18],
  skin: { walker: 'mech', gull: 'drone', quant: 'anvil', heavy: 'anvil', npc: 'raver', power: 'mirrorball', terrain: 'plant', sky: 'f-sky', far: 'f-far', mid: 'f-mid', sea: 'f-sea', clouds: 'f-clouds', cloudTint: 0xffffff, rain: false },
  power: { kind: 'dash', button: 'ΧΟΡΟΣ', found: 'Η ΝΤΙΣΚΟΜΠΑΛΑ!' },
  assist: 'ΝΤΙΣΚΟΜΠΑΛΑ',
  solids: [
    // 1. The gate, 2. the line, 4. the pressing room
    [0, 19, 30, 7], [39, 19, 26, 7], [92, 16, 20, 10],
    // 5. After the clock, the way down and out
    [126, 14, 10, 12], [136, 22, 22, 4], [158, 19, 5, 7], [163, 16, 21, 10],
    // 7. The dance floor, 8. the hall
    [206, 16, 24, 10], [234, 16, 42, 10],
  ],
  slabs: [
    // 3. Three routes, all of them right
    [69, 18, 4], [77, 18, 4], [85, 18, 4], [69, 14.5, 4], [77, 14.5, 4], [85, 14.5, 4], [69, 11, 4], [77, 11, 4], [85, 11, 4],
    [139, 16.5, 4], [145, 19, 4], [187, 15, 16],
  ],
  breaks: [[26, 13, 2, 6]], rivers: [], dice: [],
  // Half a bar each; the beat says which half.
  presses: [{ x: 47, y0: 11, y1: 19, beat: 0 }, { x: 52, y0: 11, y1: 19, beat: 4 }, { x: 57, y0: 11, y1: 19, beat: 0 }, { x: 98, y0: 8, y1: 16, beat: 0 }, { x: 102, y0: 8, y1: 16, beat: 4 }, { x: 106, y0: 8, y1: 16, beat: 0 }, { x: 152, y0: 14, y1: 22, beat: 4 }],
  belts: [{ x: 44, y: 19, w: 16, v: -46 }, { x: 187, y: 15, w: 16, v: 62, crowd: true }],
  wheels: [{ x: 119, y: 13, r: 4, n: 4 }],
  heat: { record: 4 },
  enemies: [
    { type: 'walker', x: 13, y: 19 }, { type: 'gull', x: 34, y: 12 }, { type: 'walker', x: 63, y: 19 }, { type: 'gull', x: 75, y: 9 }, { type: 'quant', x: 95, y: 6 }, { type: 'walker', x: 110, y: 16 },
    { type: 'walker', x: 132, y: 14 }, { type: 'walker', x: 143, y: 22 }, { type: 'gull', x: 172, y: 8 }, { type: 'walker', x: 176, y: 16 }, { type: 'gull', x: 200, y: 8 }, { type: 'walker', x: 214, y: 16 }, { type: 'walker', x: 225, y: 16 },
  ],
  records: [
    { x: 65.6, y: 8.6, cover: 'f-options', real: 'The Dillinger Escape Plan · Option Paralysis' },
    { x: 119, y: 5.8, cover: 'f-clock', real: 'Queens Of The Stone Age · ...Like Clockwork' },
    { x: 137.4, y: 20.7, cover: 'f-spiral', real: 'Nine Inch Nails · The Downward Spiral' },
    { x: 196, y: 11.7, cover: 'f-joy', real: 'Idles · Joy As An Act Of Resistance' },
    { x: 218, y: 13.8, cover: 'f-dream', real: 'LCD Soundsystem · American Dream' },
  ],
  hearts: [[62, 18], [109, 15], [133, 13], [155, 21], [180, 15], [226, 15], [237.4, 15]],
  checkpoints: [[41, 19], [94, 16], [128, 14], [156.5, 22], [165, 16], [207.5, 16], [235.4, 16]],
  signs: [
    { x: 7, y: 19, text: 'Έκτος στη λίστα. Εδώ φτιάχνουν θόρυβο. Μέχρι σήμερα κανείς δεν τον χόρεψε.' },
    { x: 23.4, y: 19, text: 'Χόρεψε μέσα από το εμπόδιο. Όσο κρατάει η φιγούρα, δεν σε αγγίζει τίποτα.' },
    { x: 28.8, y: 19, text: 'Πήδα και χόρεψε στον αέρα. Πάνω στο beat η φιγούρα ξαναγεμίζει αμέσως.' },
    { x: 43, y: 19, text: 'Οι πρέσες χτυπάνε στον ρυθμό. Πέρνα στο κενό του.' },
    { x: 168, y: 16, text: 'Το πλήθος σε κρατάει. Αφέσου.' },
    { x: 211, y: 16, text: 'Κράτα τον ρυθμό μέχρι να ανάψει όλο το εργοστάσιο.' },
  ],
  carvings: [],
  // Quotes are verbatim from his "Τα καλύτερα άλμπουμ του 2026" on Rocking.gr (24/12/2026).
  posters: [
    { x: 10, y: 19, art: 'chatpile', artist: 'Chat Pile', album: 'Who Loves The Sun', quote: 'Μια συντριπτική κατάθεση που δεν αφήνει κανένα περιθώριο αμφισβήτησης' },
    { x: 17, y: 19, art: 'noise', artist: 'Gilla Band', album: 'Pugnello', quote: 'Αν αναρωτιέστε αν ο θόρυβος χορεύεται, απλά ακούστε αυτόν τον δίσκο' },
    { x: 60.8, y: 19, art: 'nail', artist: 'YHWH Nailgun', album: 'Magazine', quote: 'Αλλόκοτο και συναρπαστικό' },
    { x: 100, y: 16, art: 'backen', artist: 'Backengrillen', album: 'Backengrillen', quote: 'Οι βασιλιάδες πέθαναν, ζήτω οι βασιλιάδες!' },
    { x: 130.3, y: 14, art: 'vince', artist: 'Vince Staples', album: 'Cry Baby', quote: 'Hip hop με rock νεύρο και κινηματογραφική ατμόσφαιρα' },
    { x: 148.5, y: 22, art: 'ostraca', artist: 'Ostraca', album: 'Thread', quote: 'Βίαιο, λυρικό, συναισθηματικά σαρωτικό, και βαθιά ανθρώπινο' },
    { x: 171.5, y: 16, art: 'gurriers', artist: 'Gurriers', album: "Nobody's Coming To Save You", quote: 'ισορροπεί ιδανικά ανάμεσα στην οργή και τα πιασάρικα ρεφρέν' },
    { x: 182, y: 16, art: 'pioneers', artist: 'Dead Pioneers', album: 'Wagon Burner', quote: 'το punk μπορεί ακόμη να ακούγεται συναρπαστικό' },
    { x: 222.5, y: 16, art: 'skiving', artist: 'Skiving', album: 'The Family Computer', quote: 'Krautrock, post-punk και χορευτικός παροξυσμός' },
    { x: 228.5, y: 16, art: 'dopamine', artist: 'Fontaines D.C.', album: 'Dopamine Chamber', quote: 'είναι το σημαντικότερο rock σχήμα της γενιάς τους' },
  ],
  props: [
    { x: 21.6, y: 19, kind: 'counter', text: 'Μετρητής: «το καλύτερο τραγούδι όλων των εποχών». Σταματάει στο 97. Περίπου.' },
    { x: 63.6, y: 19, kind: 'arrows', text: 'Option Paralysis. Όλα τα βέλη είναι σωστά. Εκτός από αυτό που λείπει.' },
    { x: 119, y: 19.4, kind: 'clockface' },
    { x: 147, y: 22, kind: 'spiral' },
    { x: 178.5, y: 16, kind: 'joy', text: 'Μοιάζουν άγριοι. Σε σηκώνουν μόλις πέσεις. Αυτή είναι η αντίσταση.' },
    { x: 218, y: 11.6, kind: 'discoball' },
  ],
  skies: [],
  chaos: ['ΧΟΡΕΨΕ!', 'ΕΚΤΟΣ ΓΡΑΜΜΗΣ', 'ΞΕΔΙΑΝΤΡΟΠΑ'],
  cave: [92, 112],
  bass: [19.4, 17.6],
  boss: { x0: 239, x1: 275, floor: 16, name: 'Η ΜΕΓΑΛΗ ΠΡΕΣΑ', kind: 'press', acts: ['ΚΑΤΙ ΓΥΑΛΙΖΕΙ', 'ΔΕΝ ΚΡΑΤΙΕΤΑΙ ΑΛΛΟ'] },
  // Lines from his own Rocking.gr profile, not invented dialogue.
  ending: [
    'Από το προφίλ του:\n\n«Μανιακός ακροατής, με αδυναμίες που ξεκινάνε από το ακραίο metal και καταλήγουν σε ξεδιάντροπα χορευτικά άσματα»',
    '«Φήμες ότι έχει ακουστεί να φωνάζει "αυτό πρέπει να είναι το καλύτερο τραγούδι όλων των εποχών" σε 97, περίπου, διαφορετικές περιπτώσεις ελέγχονται ως ανακριβείς.»',
  ],
}
