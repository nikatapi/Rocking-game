import type { StageData } from './types'

export const tatsi: StageData = {
  id: 'tatsi', editor: 'Ειρήνη Τάτση', title: 'ΣΑΝΙΔΑ ΣΩΤΗΡΙΑΣ',
  width: 282, height: 26, sea: 23, start: [4, 14],
  skin: { walker: 'hiss', gull: 'shriek', quant: 'anchor', heavy: 'anchor', npc: 'keeper', power: 'plankicon', terrain: 'reef', sky: 't-sky', far: 't-far', mid: 't-mid', sea: 'sea', clouds: 't-clouds', heal: 'mug', cloudTint: 0xffffff, rain: true },
  power: { kind: 'raft', button: 'ΣΑΝΙΔΑ', found: 'ΜΙΑ ΣΑΝΙΔΑ!' },
  assist: 'ΚΑΦΕΣ ΣΚΕΤΟΣ',
  five: 'Το top 5 της για το 2026',
  // Four quiet bars, four loud ones; the sea goes with them.
  swell: { calm: 21, loud: 17 },
  solids: [
    [0, 15, 30, 11], [52, 15, 12, 11], [72, 8, 12, 9.5], [92, 15, 12, 11], [112, 14, 6, 12],
    [134, 15, 26, 11], [184, 15, 32, 11], [226, 7, 6, 10.5], [240, 15, 13, 11], [271, 15, 11, 11],
  ],
  slabs: [[167, 14, 9], [169.5, 10.8, 4], [173, 7.6, 4], [199, 11.6, 4], [204, 8.2, 4]],
  breaks: [], rivers: [], dice: [],
  souls: { record: 2, at: [41, 125, 164] },
  tears: [[142, 7, 15, 0], [145.5, 7, 15, .33], [149, 7, 15, .66], [152.5, 7, 15, 0]],
  shades: { x0: 188, x1: 213 },
  enemies: [
    { type: 'walker', x: 13, y: 15 }, { type: 'gull', x: 47, y: 10 }, { type: 'walker', x: 59, y: 15 }, { type: 'gull', x: 88, y: 10 }, { type: 'quant', x: 98, y: 5 }, { type: 'gull', x: 122, y: 9 },
    { type: 'walker', x: 156, y: 15 }, { type: 'gull', x: 180, y: 9 }, { type: 'walker', x: 194, y: 15 }, { type: 'gull', x: 221, y: 10 }, { type: 'gull', x: 236, y: 9 },
  ],
  records: [
    { x: 115, y: 10.6, cover: 't-burn', real: 'Neurosis · An Undying Love For A Burning World' },
    { x: 78, y: 19.6, cover: 't-verse', real: 'Karnivool · In Verses' },
    { x: 175, y: 5.8, cover: 't-love', real: 'Converge · Love Is Not Enough' },
    { x: 147.3, y: 11.8, cover: 't-hurt', real: 'Teardrinker · I Hope This Hurts' },
    { x: 206, y: 6.4, cover: 't-shadow', real: 'Cult Of Luna · In The Shadow Of Your Shadow' },
  ],
  hearts: [[28, 14], [62.5, 14], [103, 14], [158.5, 14], [214.5, 14], [244, 14]],
  checkpoints: [[53, 15], [93, 15], [135, 15], [185, 15], [241.2, 15]],
  signs: [
    { x: 7, y: 15, text: 'Έβδομη στη λίστα. Όταν η μουσική ησυχάζει, η θάλασσα πέφτει. Όταν ξεσπάει, φουσκώνει.' },
    { x: 24, y: 15, text: 'Ρίξε τη σανίδα στο νερό και ανέβα. Αριστερά και δεξιά για τιμόνι.' },
    { x: 56, y: 15, text: 'Η σπηλιά ανοίγει μόνο όσο κρατάει η ησυχία.' },
    { x: 94.5, y: 15, text: 'Ψηλά βράχια; Περίμενε τον θόρυβο να σε σηκώσει.' },
    { x: 187.5, y: 15, text: 'Οι σκιές σου κάνουν ό,τι έκανες. Στην επιστροφή, πήδα από πάνω τους.' },
    { x: 246.5, y: 15, text: 'Στον θόρυβο, σπάσε τις κραυγές με δίσκους. Στην ησυχία, πάνω του με τη σανίδα.' },
  ],
  carvings: [],
  // Quotes are verbatim from her "Τα καλύτερα άλμπουμ του 2026" on Rocking.gr (14/12/2026).
  posters: [
    { x: 10.5, y: 15, art: 'chatpile', artist: 'Chat Pile', album: 'Who Loves The Sun', quote: 'θέματα και μουσικές ζοφερές κι ανήλιαγες' },
    { x: 27, y: 15, art: 'vane', artist: 'Truck Violence', album: 'The Weathervane Is My Body', quote: 'μεταφράζει την στενάχωρη επαρχία σε πονεμένα ουρλιαχτά' },
    { x: 60.5, y: 15, art: 'linen', artist: 'Piss', album: 'You Made Me / Skin On Linen', quote: 'μερικές φορές η φεμινιστική οργή χρειάζεται λίγη λιγότερη μελωδία' },
    { x: 100.5, y: 15, art: 'idol', artist: 'Fvneral Fvkk', album: 'Indecent Idols', quote: 'κάτι σαν να ξόρκιζε το διάβολο με το μανιασμένο doom' },
    { x: 138, y: 15, art: 'brick', artist: 'Throwing Bricks & Ontaard', album: 'Something To Lose', quote: 'Πολύ post metal έχει τούτη η λίστα και μάλλον υπάρχει λόγος.' },
    { x: 156, y: 15, art: 'tea', artist: 'Movements', album: 'Happier Now', quote: 'Χωρίς λίγο emo στο τσαγάκι σου δεν πας πουθενά.' },
    { x: 191, y: 15, art: 'lute', artist: 'Emma Ruth Rundle', album: 'These Killing Times', quote: 'Η τροβαδούρος των ονείρων επιστρέφει' },
    { x: 197, y: 15, art: 'horns', artist: 'Hellripper', album: 'Coronach', quote: 'Μεταλ. Αγνό, ευθύ, διασκεδαστικό. Προσωπική υπόθεση.' },
    { x: 212, y: 15, art: 'injury', artist: 'Static Dress', album: 'Injury Episode', quote: 'μια ενέργεια που δεν σβήνει ούτε με πυροσβεστήρα' },
    { x: 250, y: 15, art: 'barsign', artist: 'Joyce Manor', album: 'I Used To Go To This Bar', quote: 'χρειάζεσαι τα είκοσι λεπτά που θα σε γεμίσουν λίγη χαρά' },
  ],
  props: [
    { x: 15.8, y: 15, kind: 'beacon' },
    { x: 21.4, y: 15, kind: 'coffee', text: 'Καφές σκέτος. Εδώ μετράει για ζωή.' },
    { x: 115, y: 14, kind: 'burning', text: '«Μέσα σε όλη την κατήφεια, κάπως, θα αντέξουμε.»' },
    { x: 147.3, y: 15, kind: 'weeper' },
    { x: 171.5, y: 14, kind: 'mast', text: 'Η αγάπη δεν αρκεί. Μάζεψε πρώτα και τους τρεις ναυαγούς.' },
    { x: 206, y: 15, kind: 'twomoons' },
  ],
  skies: [],
  chaos: ['ΗΣΥΧΙΑ', 'ΣΤΑ ΒΑΘΙΑ', 'ΠΑΡΑΣΙΤΑ'],
  cave: [72, 84],
  bass: [18.6, 13.6],
  boss: { x0: 245, x1: 281, floor: 15, name: 'Ο ΕΝΟΧΛΗΤΙΚΟΣ ΘΟΡΥΒΟΣ', kind: 'noise', acts: ['ΔΥΝΑΜΩΝΕΙ', 'ΔΕΝ ΣΤΑΜΑΤΑΕΙ'] },
  // Lines from her own Rocking.gr profile, not invented dialogue.
  ending: [
    'Από το προφίλ της:\n\n«Από την πιο συγκινητική μελωδία έως τον πιο ενοχλητικό θόρυβο, πιστεύει βαθύτατα στην θεραπευτική ιδιότητα της μουσικής ως βιωμένη εμπειρία.»',
    '«...με την ελπίδα ότι έστω και για ένα άτομο, κάπου κάποτε, θα αποτελέσουν σανίδα σωτηρίας. Λειτουργεί με καφέ σκέτο και συναυλίες.»',
  ],
}
