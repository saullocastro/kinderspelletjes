// American English. The shape of every part is explained in tools/INHOUD.md; check with: node tools/taalcheck.mjs en-US
INHOUD['en-US'] = {
  reken: { plus: 'plus', min: 'minus', keer: 'times', deel: 'divided by', deelteken: '÷', komma: '.', duizend: ',', procent: 'percent' },
  klok: { t: { 0: '{u} o’clock', 5: '5 past {u}', 10: '10 past {u}', 15: 'quarter past {u}', 20: '20 past {u}', 25: '25 past {u}', 30: 'half past {u}', 35: '25 to {n}', 40: '20 to {n}', 45: 'quarter to {n}', 50: '10 to {n}', 55: '5 to {n}' }, een: {},
    dag: [[0, '{t} at night'], [1, '{t} in the morning'], [12, '{t} in the afternoon'], [18, '{t} in the evening'], [21, '{t} at night']], digi: '{u}:{mm}', digidag: '{u}:{mm} {ap}', ap: ['a.m.', 'p.m.'] },
  geld: { teken: '$', voor: true, spatie: false, heel: ['dollar', 'dollars'], cent: ['cent', 'cents'], en: 'and',
    stuk: { 5: ['munt', '5', '#aeb4b8', '#d9dde0'], 10: ['munt', '10', '#aeb4b8', '#d9dde0'], 25: ['munt', '25', '#aeb4b8', '#d9dde0'], 100: ['biljet', '1', '#b9c9b0'], 500: ['biljet', '5', '#c3b6cf'], 1000: ['biljet', '10', '#e2b98f'], 2000: ['biljet', '20', '#a9cfae'] }, betaal: [500, 1000, 2000],
    prijs: { appel: [50, 150], peer: [50, 150], wortel: [30, 150], ijs: [200, 500], ballon: [100, 300], bloem: [200, 600], bal: [300, 1200], sok: [400, 900], pet: [700, 1800], boot: [900, 1800] },
    niveau: [{ st: 100, max: 1800, g: [100, 500, 1000] }, { st: 25, max: 1500, g: [25, 100, 500, 1000] }, { st: 5, max: 1800, g: [5, 10, 25, 100, 500, 1000] }, { st: 100, max: 500, g: [100, 500] }, { st: 100, max: 1000, g: [100, 500, 1000] }, { st: 100, max: 900, g: [100, 500, 1000] }] },
  maat: { tien: [['m', 'cm', 100, ['meter', 'meters'], ['centimeter', 'centimeters']], ['km', 'm', 1000, ['kilometer', 'kilometers'], ['meter', 'meters']], ['kg', 'g', 1000, ['kilogram', 'kilograms'], ['gram', 'grams']], ['L', 'mL', 1000, ['liter', 'liters'], ['milliliter', 'milliliters']]], stap: [['ft', 'in', 12, ['foot', 'feet'], ['inch', 'inches']], ['yd', 'ft', 3, ['yard', 'yards'], ['foot', 'feet']], ['lb', 'oz', 16, ['pound', 'pounds'], ['ounce', 'ounces']], ['gal', 'qt', 4, ['gallon', 'gallons'], ['quart', 'quarts']]] },
  kleur: { bubbel: ['red', 'yellow', 'blue', 'green', 'purple'], blok: ['red', 'blue', 'green', 'purple', 'orange'], vorm: ['bubbles', 'circles', 'stars', 'squares', 'triangles', 'hearts'], alleen: 'Pop only the {k} {v}!', nu: 'Now the {k} {v}!', kort: 'Pop the {k} {v}' },
  letters: { vul: 'eeeeeeeeaaaaaaiiiiioooootttttnnnnnsssssrrrrrlllldddhhhuuucccmmppggbbffwwyyvk', erbij: 'aeiolmnprstdbg', klank: 'a e i o u ee oo ai ea sh ch th b d g l m n p r s t', groep: 'sh ch th ck ng ee oo ai ea ay oa ow ou ir er ar', een: '', zelfde: 'c/k', jong: 'aiomstbe', cadeau: 'et' },
  spel: {
    'Memory': 'Memory', 'Tellen': 'Counting', 'Schaduw': 'Shadows', 'Bubbels': 'Bubbles', 'Puzzel': 'Swap puzzle', 'Opruimen': 'Clean-up time', 'Kiekeboe': 'Peekaboo', 'Kleuren': 'Coloring', 'Pijlenpad': 'Arrow path', 'Sommen': 'Math practice',
    'Woorden': 'Word builder', 'Klokkijken': 'Telling time', 'Doolhof': 'Maze', 'Verschillen': 'Spot the difference', 'Notenrace': 'Shopping dash', 'Zing na': 'Sing it back', 'Namaken': 'Copycat', 'Mancala': 'Mancala', 'Kruiswoordjes': 'Mini crossword', 'Tafels': 'Times tables',
    'Winkeltje': 'Little store', 'Schuifpuzzel': 'Sliding puzzle', 'Hongerige rups': 'Munchy caterpillar', 'Woordzoeker': 'Word search', 'Tafelbubbels': 'Times table bubbles', 'Wiebelsprong': 'Wobble jump', 'Spiegeltekenen': 'Mirror drawing', 'Dammen': 'Checkers', 'Springstenen': 'Hopping berries', 'Wiebelpad': 'Wobble trail',
    'Breuken': 'Fractions', 'Hoofdsteden': 'Capital cities', 'Raad het woord': 'Guess the word', 'Vier bessen': 'Four berries in a row', 'Vuurvliegjes': 'Fireflies', 'Engels': 'Learn a language', 'Bijenveld': 'Bee meadow', 'Nachtrace': 'Night race', 'Schaken': 'Chess', 'Kruiswoord': 'Crossword',
    'Tekenwiebel': 'Wobble doodle', 'Sudoku': 'Sudoku', 'Code kraken': 'Crack the code', 'Omdraaien': 'Flip the berries', 'Geheimschrift': 'Secret messages', 'Getallenreeks': 'Number patterns', 'Boskrant': 'Forest news', 'Hersenkrakers': 'Brain teasers', 'Donker doolhof': 'Dark maze', 'Priembubbels': 'Prime bubbles',
    'Woordenbos': 'Word forest', 'Japanse puzzel': 'Hidden picture', 'Bessenrobot': 'Berry robot', 'Legpuzzel': 'Jigsaw puzzle', 'Wie hoor je?': 'Listen and find', 'Vissenvijver': 'Fish pond', 'Krasplaat': 'Scratch art', 'Geluidenmemory': 'Sound memory', 'Wat hoort bij elkaar?': 'What goes together?', 'Wat is er anders?': 'What changed?',
    'Wiebelavontuur': 'Wobble adventure', 'Gazellesprong': 'Leaping gazelles', 'Louis de ontsnapper': 'Louis the escape artist', 'Letterregen': 'Letter rain', 'Letterdoolhof': 'Letter maze', 'Boter-kaas-en-eieren': 'Tic-tac-toe', 'Eikelgolf': 'Acorn golf', 'Getallen onthouden': 'Remember the numbers', 'Bessenveld': 'Berry hockey', 'Kaartjes': 'Flash cards',
    'Kastanjeboom': 'Chestnut tree', 'Quiz': 'Quiz', 'Letterwoorden': 'Word starters', 'Draaifles': 'Spin and name', 'Fotoalbum': 'Photo album', 'Dagtraining': 'Daily practice', 'Aankleden': 'Dress-up', 'Stickers': 'Stickers', 'Stickerboek': 'Sticker book'
  },
  plaat: {
    vis: 'fish', zon: 'sun', bal: 'ball', ijs: 'ice cream', sok: 'sock', pet: 'cap', bus: 'bus', maan: 'moon', ster: 'star', boom: 'tree', huis: 'house', boot: 'boat', slak: 'snail', blad: 'leaf', peer: 'pear', appel: 'apple', bloem: 'flower', vlinder: 'butterfly', paddenstoel: 'mushroom', ballon: 'balloon',
    regenboog: 'rainbow', wortel: 'carrot', kat: 'cat', hond: 'dog', konijn: 'rabbit', muis: 'mouse', egel: 'hedgehog', uil: 'owl', kikker: 'frog', schildpad: 'turtle', 'pinguïn': 'penguin', olifant: 'elephant', giraf: 'giraffe', leeuw: 'lion', beer: 'bear', vos: 'fox', koe: 'cow', varken: 'pig', schaap: 'sheep', kip: 'chicken',
    eend: 'duck', paard: 'horse', aap: 'monkey', krab: 'crab', octopus: 'octopus', walvis: 'whale', lieveheersbeestje: 'ladybug', bij: 'bee', rups: 'caterpillar', spin: 'spider', flamingo: 'flamingo', kuiken: 'chick', dino: 'dinosaur', aardbei: 'strawberry', banaan: 'banana', kersen: 'cherries', citroen: 'lemon', druiven: 'grapes', watermeloen: 'watermelon', ananas: 'pineapple',
    taart: 'cake', donut: 'donut', pizza: 'pizza', kaas: 'cheese', ei: 'egg', lolly: 'lollipop', cupcake: 'cupcake', koekje: 'cookie', pannenkoeken: 'pancakes', auto: 'car', trein: 'train', vliegtuig: 'airplane', raket: 'rocket', fiets: 'bike', tractor: 'tractor', brandweerauto: 'fire truck', luchtballon: 'hot-air balloon', helikopter: 'helicopter', 'onderzeeër': 'submarine', cactus: 'cactus',
    tulp: 'tulip', zonnebloem: 'sunflower', wolk: 'cloud', sneeuwvlok: 'snowflake', schelp: 'shell', zeester: 'starfish', vulkaan: 'volcano', eikel: 'acorn', klavertje: 'clover', palmboom: 'palm tree', robot: 'robot', vlieger: 'kite', trommel: 'drum', gitaar: 'guitar', trompet: 'trumpet', paraplu: 'umbrella', sleutel: 'key', boek: 'book', potlood: 'pencil', cadeau: 'present',
    klok: 'clock', kroon: 'crown', diamant: 'diamond', laars: 'boot', toverstaf: 'wand', schatkist: 'treasure chest', molen: 'windmill', klomp: 'wooden shoe', tent: 'tent', kasteel: 'castle', sneeuwpop: 'snowman', spook: 'ghost', draak: 'dragon', eenhoorn: 'unicorn', ufo: 'spaceship', planeet: 'planet'
  },
  achter: { bos: 'forest', zee: 'ocean', boerderij: 'farm', stad: 'city', ruimte: 'outer space', kasteel: 'castle', slaapkamer: 'bedroom', leeg: 'blank page' },
  kleding: { kroon: 'crown', muts: 'winter hat', strik: 'bow', bloemen: 'flowers', punthoed: 'wizard hat', bril: 'glasses', ster: 'star glasses', snor: 'mustache', sproet: 'freckles', sjaal: 'scarf', das: 'necktie', ketting: 'necklace', tutu: 'tutu', ballon: 'balloon', staf: 'magic wand', bloem: 'flower', ijsje: 'ice cream cone' },
  wiebel: ['Moss', 'Plum', 'Honey', 'Apricot', 'Splash'],
  klank: { bel: 'the bell', trommel: 'the drum', fluit: 'the flute', klok: 'the clock', bij: 'the bee', kikker: 'the frog', vogel: 'the bird', sirene: 'the siren', regen: 'the rain', telefoon: 'the telephone', hart: 'the heartbeat', boot: 'the boat', eend: 'the duck', raket: 'the rocket', trompet: 'the trumpet', piano: 'the piano' },
  japans: {
    'een hart': 'a heart', 'een huis': 'a house', 'een zeilboot': 'a sailboat', 'een boom': 'a tree', 'een paddenstoel': 'a mushroom', 'een mok': 'a mug', 'een paraplu': 'an umbrella', 'een kat': 'a cat', 'een eend': 'a duck', 'een bloem': 'a flower', 'een appel': 'an apple', 'een raket': 'a rocket', 'een robot': 'a robot', 'een ijsje': 'an ice cream cone', 'een spook': 'a ghost',
    'een slak': 'a snail', 'een vis': 'a fish', 'een vlinder': 'a butterfly', 'een sleutel': 'a key', 'een auto': 'a car', 'een uil': 'an owl', 'een kikker': 'a frog', 'een konijn': 'a rabbit', 'een aardbei': 'a strawberry', 'een lieveheersbeestje': 'a ladybug', 'een theepot': 'a teapot', 'een dinosaurus': 'a dinosaur', 'een kasteel': 'a castle', 'de maan met een ster': 'the moon and a star',
    'een walvis': 'a whale', 'een luchtballon': 'a hot-air balloon', 'een pinguïn': 'a penguin', 'een cactus': 'a cactus', 'een schildpad': 'a turtle', 'een vuurtoren': 'a lighthouse', 'een verjaardagstaart': 'a birthday cake', 'een stoomtrein': 'a steam train', 'een olifant': 'an elephant', 'een hond': 'a dog', 'een appelboom': 'an apple tree', 'een zeilschip': 'a sailing ship', 'een vulkaan': 'a volcano'
  },
  schaak: { k: 'the king', q: 'the queen', r: 'the rook', b: 'the bishop', n: 'the knight', p: 'the pawn' },
  muziek: {
    'Prelude in C': 'Prelude in C major', 'Menuet in G': 'Minuet in G major', 'Musette': 'Musette', 'Inventie 4': 'Invention 4', 'Inventie 8': 'Invention 8', 'Inventie 10': 'Invention 10', 'Inventie 14': 'Invention 14', 'Prelude in D': 'Prelude in D major', 'Prelude voor luit': 'Prelude for the Lute', 'Air': 'Air', 'Siciliano': 'Siciliano', 'La Réjouissance': 'La Réjouissance', 'Sonatina': 'Sonatina', 'Impertinence': 'Impertinence', 'Tambourin': 'Tambourin',
    'Sonate in C': 'Sonata in C major', 'Polonaise in g': 'Polonaise in G minor', 'Menuet': 'Minuet', 'Presto': 'Presto', 'Turkse mars': 'Turkish March', 'Menuet, geschreven toen hij zes was': 'Minuet, written when he was six', 'Altijd is Kortjakje ziek': 'Twinkle, Twinkle, Little Star', 'Für Elise': 'Für Elise', 'Pathétique': 'Pathétique', 'Menuet uit Sonate 20': 'Minuet from Sonata 20', 'Andante uit Sonate 25': 'Andante from Sonata 25', 'Vivace uit Sonate 25': 'Vivace from Sonata 25',
    'Ode aan de vreugde': 'Ode to Joy', 'Mondscheinsonate': 'Moonlight Sonata', 'Sonatine in C': 'Sonatina in C major', 'Moment musical': 'Moment Musical', 'Impromptu in Ges': 'Impromptu in G-flat major', 'Militaire mars': 'Military March', 'Wiegelied': 'Cradle Song', 'Ave Maria': 'Ave Maria', 'Heideroosje': 'Little Rose on the Heath', 'Polonaise in g, geschreven toen hij zeven was': 'Polonaise in G minor, written when he was seven', 'Polonaise in cis': 'Polonaise in C-sharp minor', 'Militaire polonaise': 'Military Polonaise', 'Heldenpolonaise': 'Heroic Polonaise',
    'Nocturne in bes': 'Nocturne in B-flat minor', 'Nocturne in Es': 'Nocturne in E-flat major', 'Nocturne in Fis': 'Nocturne in F-sharp major', 'Nocturne in Des': 'Nocturne in D-flat major', 'Nocturne in g': 'Nocturne in G minor', 'Nocturne in f': 'Nocturne in F minor', 'Nocturne in e': 'Nocturne in E minor', 'Grande valse brillante': 'Grande valse brillante', 'Wals in a': 'Waltz in A minor', 'Minutenwals': 'Minute Waltz', 'Wals in cis': 'Waltz in C-sharp minor', 'Wals in b': 'Waltz in B minor', 'Wals in e': 'Waltz in E minor',
    'Mazurka in Bes': 'Mazurka in B-flat major', 'Mazurka in a': 'Mazurka in A minor', 'Mazurka in a, opus 68': 'Mazurka in A minor, opus 68', 'Prelude in e': 'Prelude in E minor', 'Prelude in b': 'Prelude in B minor', 'Prelude in A': 'Prelude in A major', 'Regendruppelprelude': 'Raindrop Prelude', 'Prelude in c': 'Prelude in C minor', 'Etude Tristesse': 'Tristesse Etude', 'Etude op de zwarte toetsen': 'Black Key Etude', 'Etude De harp': 'Aeolian Harp Etude', 'Etude De vlinder': 'Butterfly Etude', 'Berceuse': 'Berceuse', 'Fantaisie-Impromptu': 'Fantaisie-Impromptu',
    'Van vreemde landen en mensen': 'Of Foreign Lands and Peoples', 'Gelukkig genoeg': 'Happy Enough', 'Träumerei': 'Träumerei', 'Kinderstuk': 'Children’s Piece', 'Arabesque': 'Arabesque', 'Pastorale': 'Pastorale', 'Het heldere beekje': 'The Clear Stream', 'De kwikstaart': 'The Wagtail', 'Ballade': 'Ballade', 'Wals in As': 'Waltz in A-flat major', 'In de hal van de bergkoning': 'In the Hall of the Mountain King', 'Bruiloft op Troldhaugen': 'Wedding Day at Troldhaugen', 'Mars van de trollen': 'March of the Trolls',
    'Mars van de houten soldaatjes': 'March of the Wooden Soldiers', 'Oud Frans liedje': 'Old French Song', 'Januari': 'January', 'Napolitaanse dans': 'Neapolitan Dance', 'Donder en bliksem': 'Thunder and Lightning', 'Clair de lune': 'Clair de lune', 'Asturias': 'Asturias', 'Rumores de la Caleta': 'Rumores de la Caleta', 'Lágrima': 'Lágrima', 'Claro de luna': 'Claro de luna', 'De dood van Åse': 'Åse’s Death', 'Koeienroep uit de bergen': 'Cow Call from the Mountains', 'Volkslied': 'Folk Song', 'Scherzo in e': 'Scherzo in E minor',
    'Rondo': 'Rondo', 'Ochtendgebed': 'Morning Prayer', 'Voorspel van La traviata': 'Prelude to La traviata', 'The Entertainer': 'The Entertainer', 'Maple Leaf Rag': 'Maple Leaf Rag', 'The Easy Winners': 'The Easy Winners', 'Solace': 'Solace', 'The Stars and Stripes Forever': 'The Stars and Stripes Forever', 'Gymnopédie 1': 'Gymnopédie 1', 'Gymnopédie 2': 'Gymnopédie 2', 'Gymnopédie 3': 'Gymnopédie 3'
  },
  louis: { ijs: 'He wants to go to the ice cream stand.', speelhoek: 'He wants to go to the play area.', vliegtuigen: 'He wants to watch the airplanes.', bagage: 'He wants to go to the baggage belt.', duiven: 'He wants to go to the pigeons.', hond: 'He wants to pet the little dog.', verstoppen: 'He wants to hide.' },
  avontuur: {
    wereld: ['The forest', 'The cave', 'The beach', 'The snow', 'The clouds'],
    baas: ['the Grumble Bear', 'the Mole King', 'the Snippy Crab', 'the Snowy Owl', 'the Rumble Cloud'],
    vriend: ['The Grumble Bear was just hungry. Now you are friends! The hedge is open.', 'All that stomping kept the Mole King awake. Now you are friends! The hedge is open.', 'The Snippy Crab only wanted to play too. Now you are friends! The hedge is open.', 'The Snowy Owl had lost a warm scarf. Now you are friends! The hedge is open.', 'The Rumble Cloud just wanted to come to the party. Now you are friends!'],
    naam: ['A fresh breeze', 'Up in the branches', 'Hollow trees', 'The Grumble Bear', 'The dark hole', 'Drip, drip, drip', 'The climbing wall', 'The Mole King', 'Looking for shells', 'Under the water', 'The pier', 'The Snippy Crab', 'Slippery ice', 'Snowstorm', 'The ice cave', 'The Snowy Owl', 'Above the trees', 'Leaves in the wind', 'Thunder and lights', 'The Rumble Cloud']
  },
  lees: [
    'zon kat hond bus vos pet varken vis sok ei eend tent krab trommel maan bij kuiken ster boom kikker klok koe',
    'blad boot trein regenboog kroon taart vlieger wolk slak robot tulp cactus draak spin raket citroen huis paard muis schaap boek schelp',
    'pinguïn olifant dino paraplu sneeuwpop molen vulkaan zonnebloem sneeuwvlok zeester tractor trompet kasteel flamingo cupcake ananas'
  ],
  hoort: [
    ['bij', 'bloem', 'The bee flies to the flower.'],
    ['aap', 'banaan', 'The monkey loves to eat a banana.'],
    ['muis', 'kaas', 'The mouse in the story loves cheese.'],
    ['konijn', 'wortel', 'The rabbit nibbles on the carrot.'],
    ['maan', 'ster', 'At night you can see the moon and the stars.'],
    ['sok', 'laars', 'First you put on your sock and then your boot.'],
    ['potlood', 'boek', 'You can draw in a sketchbook with a pencil.'],
    ['sleutel', 'huis', 'You open the door of the house with the key.'],
    ['eikel', 'boom', 'An acorn grows on a tree.'],
    ['trommel', 'trompet', 'You make music with a drum and a trumpet.'],
    ['boot', 'vis', 'The boat sails on the water. The fish swims in it.'],
    ['kip', 'ei', 'The chicken lays an egg.'],
    ['kasteel', 'kroon', 'The queen in the castle wears a crown.'],
    ['taart', 'cadeau', 'On your birthday there is cake and a present.']
  ],
  begin: [
    ['bal beer bus boek boot banaan bij', 'varken peer pizza potlood pinguïn'],
    ['maan muis aap'],
    ['zon sok zonnebloem'],
    ['kat koe auto taart wortel pet kasteel vlieger sleutel', 'spook gitaar druiven'],
    ['vis vos bloem kikker'],
    ['huis paard egel helikopter'],
    ['konijn raket robot regenboog'],
    ['hond eend dino donut diamant', 'tent tulp schildpad'],
    ['leeuw blad citroen lolly'],
    ['walvis watermeloen molen toverstaf']
  ],
  geenbegin: 'giraf uil eenhoorn schaap schelp kuiken kip kersen kaas ijs eikel vliegtuig',
  zoek: 'moon star tree leaf apple pear flower butterfly mushroom balloon rainbow carrot owl hedgehog fox bear rabbit mole oak tent cloud rain river forest acorn berry squirrel path nest frog bird pinecone stream feather',
  tegen: 'big/small thick/thin high/low hot/cold day/night fast/slow light/dark wet/dry open/closed full/empty happy/sad old/young hard/soft left/right above/below clean/dirty long/short inside/outside early/late strong/weak near/far up/down loud/quiet push/pull first/last',
  raad: {
    1: [['volcano', 'A mountain that can spit out lava'], ['pirate', 'A robber at sea'], ['compass', 'Shows you which way is north'], ['dolphin', 'A clever sea animal that breathes air'], ['library', 'The place to borrow books'], ['astronaut', 'Travels through space'], ['squirrel', 'Hides nuts for the winter'], ['guitar', 'It has six strings, and a big hole in the middle'], ['desert', 'A dry place where it hardly ever rains'], ['pancake', 'Flat and round, and tasty with syrup'], ['hamster', 'Keeps food in its cheeks'], ['tiger', 'A big cat with stripes'],
      ['suitcase', 'You pack your clothes in it for a trip'], ['trumpet', 'A brass instrument that you blow'], ['jungle', 'A hot, wet forest full of animals'], ['kitchen', 'The room where you cook'], ['palace', 'A very grand home for a king or a queen'], ['blanket', 'Keeps you warm in bed'], ['theater', 'Here you watch a play on a stage'], ['pencil', 'You write and draw with it, and it needs sharpening'], ['castle', 'A strong building with towers and a drawbridge'], ['strawberry', 'A red fruit with its seeds on the outside'], ['riddle', 'A tricky question that makes you think'], ['ocean', 'A huge body of salt water'],
      ['detective', 'Finds out who did it'], ['comet', 'A ball of ice in space with a long tail'], ['lantern', 'A light that you can carry around'], ['crocodile', 'A big reptile. Its teeth show when its mouth is shut'], ['magician', 'Pulls a rabbit out of a hat'], ['telescope', 'You look at the stars through it'], ['conductor', 'Leads an orchestra with a little stick'], ['towel', 'You dry yourself with it'], ['penguin', 'A bird that swims well but cannot fly'], ['treasure', 'What is buried where the map has an X'], ['thunder', 'The rumble that follows lightning'], ['scarecrow', 'A straw figure that guards a field'], ['snowflake', 'A tiny ice star that falls in winter'], ['mermaid', 'Half human and half fish, in stories']],
    2: [['immediately', 'Right now, without waiting'], ['enthusiastic', 'Very excited and eager to join in'], ['subscription', 'You pay for it regularly, such as for a magazine'], ['fascinating', 'So interesting that you want to know more'], ['temperature', 'It tells you how hot or cold something is'], ['scientist', 'Does research and experiments'], ['balance', 'You need it to walk on a tightrope'], ['surprise', 'Something you did not see coming'], ['geometry', 'The part of math about shapes and angles'],
      ['horizon', 'The line where the sky and the earth seem to meet'], ['parachute', 'Lets you float safely down to the ground'], ['electricity', 'It powers lamps and machines'], ['argument', 'A talk between people who do not agree'], ['complicated', 'Not simple, with many parts'], ['invention', 'Something new that someone has thought up'], ['professor', 'Teaches at a university'], ['atmosphere', 'The layer of air around the earth'], ['archaeologist', 'Digs up objects from long ago'], ['curious', 'Eager to find out about things'], ['symmetry', 'When one half is the mirror image of the other'], ['audience', 'The people who watch a show'],
      ['director', 'Tells the actors in a movie what to do'], ['gigantic', 'Very, very big'], ['restaurant', 'A place to eat where someone else cooks'], ['signature', 'Your name, the way only you write it'], ['opponent', 'The one you play against'], ['gravity', 'The force that makes things fall down'], ['cautious', 'Careful not to take a risk'], ['hibernate', 'To sleep through the winter, as some animals do'], ['microscope', 'It makes tiny things look big'], ['encyclopedia', 'A book or website with facts about everything'], ['volunteer', 'Someone who helps without being paid'], ['mysterious', 'Strange and hard to explain'], ['ingredient', 'One of the things in a recipe']]
  },
  kruis: [['anchor', 'Keeps a ship in its place'], ['banana', 'A curved yellow fruit'], ['cactus', 'A prickly desert plant'], ['dragon', 'Breathes fire in fairy tales'], ['island', 'Land with water all around it'], ['flute', 'You blow across it to make music'], ['igloo', 'A round house made of snow'], ['canal', 'A waterway dug by people'], ['spring', 'The season after winter'], ['magnet', 'It pulls iron nails toward it'], ['nose', 'You smell with it'], ['oasis', 'A green place in the desert'], ['robot', 'A machine that can do jobs by itself'], ['storm', 'Very strong wind, often with rain'], ['tunnel', 'A road through a mountain or underground'], ['owl', 'A bird that hunts at night'], ['volcano', 'A mountain that can spit out lava'], ['zebra', 'It looks like a horse with stripes'],
    ['eagle', 'A large bird of prey'], ['doctor', 'Helps you when you are sick'], ['guitar', 'An instrument with six strings'], ['ladder', 'You climb up it, rung by rung'], ['pyramid', 'A huge pointed tomb in Egypt'], ['rocket', 'It flies into space'], ['drum', 'You beat it with two sticks'], ['compass', 'Shows you where north is'], ['pirate', 'A robber at sea'], ['tulip', 'A spring flower that grows from a bulb'], ['dam', 'Beavers build one across a stream'], ['bicycle', 'It has two wheels and pedals'], ['rain', 'It falls from the clouds'], ['honey', 'Bees make it'], ['octopus', 'A sea animal with eight arms'], ['mirror', 'You see yourself in it'], ['camel', 'A desert animal with one or two humps'], ['bridge', 'It takes you across the river'], ['shadow', 'A dark shape that follows you in the sun'], ['winter', 'The coldest season'], ['planet', 'It goes around a star'], ['squirrel', 'Has a bushy tail and hides nuts'],
    ['nest', 'A home of twigs for baby birds'], ['kite', 'It dances in the wind on a string'], ['tent', 'You sleep in it when you go camping'], ['elbow', 'The part in the middle where your arm bends'], ['east', 'The side where the sun comes up'], ['blanket', 'It keeps you warm in bed'], ['feather', 'A light part of a bird’s wing'], ['lantern', 'A light that you can carry'], ['pilot', 'Flies a plane'], ['acorn', 'The nut of an oak tree']],
  post: ['look under the third tree', 'the key is in the shed', 'do not trust the cat', 'meet me at the mill at eight', 'the treasure is not here', 'follow the red lantern', 'the owl knows the answer', 'do not talk to anyone', 'count the castle windows', 'the password is honey', 'knock three times and wait', 'the bridge is not safe', 'read this letter in the dark', 'hide the map in your boot', 'the spy wears a green hat', 'wait until the moon is up', 'take the stairs to the cellar', 'it was not the gardener', 'our boat leaves at high tide', 'throw this note in the pond', 'there is a secret tunnel', 'look behind the painting', 'i hear someone on the stairs', 'the clock is one hour fast', 'the parrot saw everything', 'bring a rope and a lamp', 'turn left at the old well', 'the fox has the other half'],
  maak: [
    'garden basket planets friends blanket feather dragons candles painter stories weather pirates',
    'strawberry rainbows adventure scientist telescope snowflake dinosaurs playground treasure sandcastle breakfast mountains',
    'astronauts crocodiles explorers constellation lighthouse temperature experiment detectives imagination celebration orchestra thunderstorm'
  ],
  woord: { letters: 'abcdefghiklmnoprstuvw', weg: `abattoir abattoirs aborigine abort aborted aborting abortion abortions abortive aborts abuse abused abuser abusers abuses abusing abusive abusively addict addicted addicts adulterer adultery alcohol alcoholic alcohols amatory amputate amputated amputates amputee amputees anthrax arousal arouse aroused arsenic asexual asexually asinine asphyxia autopsied autopsies autopsy ballsier ballsiest ballsy barf barfed barfing barfs barmaid barmaids barroom barrooms bawdier bawdiest bawdily bawdiness bawdy behead beheaded beheading beheads bestial bidet bidets bigamist bigamists bigamous bigamy bimbo bimbos blackball bloodbath bloodied bloodier bloodies bloodiest bloodshed blowsier blowsiest blowsy blowzier blowziest blowzy boner boners bong bongs booty bordello bosom bosoms bourbon brandy brandying brassiere brothel brothels bulimia bulimic bulimics bunghole bungholes buxom cadaver cadavers cannabis cannibal cannibals carcass carcasses carnage carnal carnally carrion castrate castrated castrates celibacy celibate cervical cervices cervix chinked chinking clit clits coed coeds cognac cognacs coital coitus coloreds coloureds concubine coolie coolies cootie cooties copulate copulated copulates coroner coroners cremate cremated cremates cremating cremation crematory creoles cretin cretinous cretins cripples crippling crone crones crotch crotches crucified crucifies crucify crud cruddier cruddiest cruddy cuckold cuckolded cuckolds cumming cums cussed cusses cussing cyanide cybersex deader deadest deadlier deadliest deathbed deathbeds deathly debauch debauched debauches defecate defecated defecates demon demonic demons deprave depraved depraves depraving depravity deviant deviants dope dopey dopier dopiest doping dork dorkier dorkiest dorks dorky douche douched douches dumber dumbest dumbly ejaculate emetic emetics enema enemas erotic erotica eroticism eugenics eunuch eunuchs excreta excrete excreted excretes excreting excretion excretory execution exhume exhumed exhumes exhuming faecal faeces fannies fanny fascism fascist fascists fathead fatheads fatties fecal feces fellatio fetal fetish fetishes fetishism fetishist fetus firebomb firebombs floozies floozy fondle fondled fondles fondling fornicate gassed gassing genocide gigolo gigolos gimpy goddamn goddamned gonad gonads gonorrhea gooks gored gores gorier goriest gory grenade grenades gringo gringos grope groped gropes groping gyp gypping gyps gypsies handgun handguns hangman hangmen hangover hangovers harem harems harlot harlots hashish hearse hearses herpes hick hickey hickeys hicks holocaust homicidal homicide homicides hooch hookah hookahs hookup hookups hooters hornier horniest horny hos hostage hostages hungover hussies hussy hymen hymens imbeciles imbecilic impale impaled impales impaling impotence impotent incest jackass jackasses jackboot jackboots jihad jihadist jihadists jihads junkie junkier junkies junkiest kidnap kidnapped kidnapper kidnaps kink kinked kinkier kinkiest kinks kinky knacker knocker knockers labia labial lagers latrine latrines laxative laxatives lecher lecherous lechers lechery lethal lethally lewd libido libidos lingerie liquor liquored liquoring liquors lube lubed lubes lunatics lusted lustful lustfully lustier lustiest lustily lustiness lusting lynch lynched lynches lynching lynchings machete machetes madman madmen maim maimed maiming mammary marijuana martini martinis masochism masochist massacre massacred massacres mating menses menstrual mescal mescaline mescals mestizo mestizos midgets milf mistress molest molested molester molesters molesting molests moonshine morgue morgues moronic morphine mortuary mulatto mulattoes mutilate mutilated mutilates napalm napalmed napalming napalms narc narcotic narcotics narcs necrosis nipple nipples nonce nonsexist nooses nubile nudism nudist nudists nudity nuke nuked nukes nuking obituary obscene obscenely obscener obscenest obscenity ogle ogled ogles ogling opiate opiates opium ordure oriental orientals ovarian ovaries ovary overdose overdosed overdoses oversexed ovulate ovulated ovulates ovulating ovulation ovum pantie panties pederast pederasts pederasty pees penile perverse pervert perverted perverts peyote phalli phallic phallus pimp pimped pimping pimps pis playboy playboys pogrom pogroms prostate prostates prurience prurient psycho psychos puke puked pukes puking pus pussier pussies pussiest pussy putrefy randier randiest randy rapine raping raunchier raunchy ravish ravished ravishes ravishing rectal rectum rectums redneck rednecks redskin redskins reefer reefers retch retched retches retching ribald ribaldry rogering rummer rummest rutting sadism sadist sadistic sadists satanic satanism savages schmuck schmucks scrota scrotum scum scumbag scumbags scummier scummy scums seduce seduced seducer seducers seduces seducing seduction seductive sensual sensually sensuous shag shagged shagging shags shotgun shotguns shyster shysters sissies sissy skivvied skivvies skivvy skivvying slag slags slain slaughter slay slayer slaying slays sleaze sleazes sleazier sleaziest sleazily sleazy slumdog slumdogs smut smuts smutty sniper snipers snot snots snottier snottiest snotty sodded sodding sodomite sodomites sodomy sot sots spastic spastics sphincter spunk spunky squaw squaws stalker stalkers stoned strangled strangler strangles stripper strippers strumpet strumpets suffocate swastika swastikas swinger swingers syphilis tampon tampons teat teats tequila tequilas testes testicle testicles testis thong threesome throttle thug thugs tipple tippled tippler tipplers tipples titillate toke toked tokes toking topless tortured torturer torturers tortures torturing trollop trollops trump trumped trumps truther truthers tush tushes urethra urethrae urinal urinals urinary urinate urinated urinates urinating urination urine venereal vibrator vibrators violate violated violates violating violation violator violators violence violent violently virginity virile virility voyeur voyeurism voyeurs vulva vulvae wacko wackos warhead warheads weapon weaponry weapons wench wenches wetback wetbacks whoopee whoopees willies wino winos womb wombs zit zits` },
  soort: {
    'dieren': { naam: 'animals', noem: 'Name {n} <em>animals</em> starting with {l}', hoort: 'Does {w} belong with animals?',
      w: `aardvark albatross alligator alpaca anaconda angelfish ant anteater antelope ape armadillo baboon badger barn_owl barracuda bat beagle bear beaver bee beetle beluga bird bison blackbird black_widow blue_jay blue_whale boa bobcat buffalo bull bulldog bullfrog bumblebee bunny butterfly buzzard calf camel canary cardinal caribou carp cat caterpillar catfish centipede chameleon cheetah chick chickadee chicken chimpanzee chinchilla chipmunk cicada clam clownfish cobra cockatoo cockroach cod condor coral cougar cow coyote crab crane crayfish cricket crocodile crow cub cuckoo dalmatian deer dingo dinosaur dodo dog dolphin donkey dormouse dove dragonfly dromedary duck duckling eagle earthworm earwig eel egret elephant elk emu falcon fawn ferret finch firefly fish flamingo flea fly foal fox frog gazelle gecko gerbil gibbon giraffe gnat gnu goat goldfinch goldfish goose gopher gorilla grasshopper grizzly_bear groundhog guinea_pig gull guppy hamster hare hawk hedgehog hen heron herring hippo hippopotamus hornet horse hummingbird humpback_whale hyena ibis iguana impala inchworm insect jackal jaguar jay jellyfish kangaroo killer_whale kingfisher kitten kiwi koala Komodo_dragon krill ladybug lamb lark leech lemming lemur leopard lion lizard llama lobster locust loon lynx macaw mackerel magpie mammoth manatee mantis marmot mice mole mongoose monkey moose mosquito moth mountain_lion mouse mule muskrat narwhal newt nightingale ocelot octopus opossum orangutan orca ostrich otter owl ox oyster panda panther parakeet parrot partridge peacock pelican penguin pheasant pig pigeon piglet pike piranha platypus polar_bear pony poodle porcupine porpoise possum prairie_dog praying_mantis puffer_fish puffin puma puppy python quail quokka rabbit raccoon ram rat rattlesnake raven ray reindeer rhino rhinoceros roadrunner robin rooster salamander salmon sardine scorpion sea_otter seagull seahorse seal sea_lion sea_turtle sea_urchin shark sheep shrew shrimp skunk sloth slug snail snake sparrow spider squid squirrel starfish stingray stork swallow swan swift swordfish tadpole tapir tarantula termite tiger toad tortoise toucan trout tuna turkey turtle vole vulture wallaby walrus warthog wasp weasel whale wildcat wildebeest wolf wolverine wombat woodpecker worm wren yak zebra` },
    'eten en drinken': { naam: 'food and drinks', noem: 'Name {n} <em>things to eat or drink</em> starting with {l}', hoort: 'Does {w} belong with food and drinks?',
      w: `acorn_squash alfalfa almond almonds anchovy apple apple_juice apple_pie applesauce apricot artichoke arugula asparagus avocado bacon bagel baguette baked_beans banana barbecue_sauce barley basil beans beef beef_jerky beet beets berries biscuit black_beans blackberry blueberries blueberry bread breadstick broccoli broth brownie burger burrito butter buttermilk cabbage cake candy cantaloupe caramel carrot carrots cashew casserole cauliflower celery cereal cheese cheeseburger cheesecake cherries cherry chestnut chicken chicken_nuggets chicken_wings chickpeas chili chips chocolate cider cinnamon clementine cocoa coconut cod coffee coleslaw cookie cookies corn cornbread corn_dog cornflakes couscous crab cracker crackers cranberry cream cream_cheese croissant cucumber cupcake currant curry custard date dates dill donut doughnut dressing duck dumpling dumplings edamame egg eggnog eggplant eggroll eggs egg_salad enchilada falafel fennel feta fig figs fish fish_sticks flour fondue french_fries French_toast fries fruit fruit_salad fudge garlic ginger gingerbread graham_cracker granola grape grapefruit grapes gravy green_beans grilled_cheese guacamole guava gumbo haddock ham hamburger hash_browns hazelnut herbs honey honeydew hot_chocolate hot_dog hummus ice_cream iced_tea icing jam jello jelly jelly_beans juice kale kebab ketchup kiwi kohlrabi lamb lasagna leek lemon lemonade lentils lettuce licorice lime lobster lollipop mac_and_cheese macaroni mango maple_syrup margarine marmalade marshmallow mashed_potatoes mayonnaise meat meatball meatballs melon milk milkshake mint muffin mushroom mushrooms mustard nachos nectarine noodles nuggets nutmeg nuts oatmeal okra olive olives omelet onion onion_rings onions orange orange_juice oregano oyster pancake pancakes papaya paprika parsley parsnip passion_fruit pasta pea peach peanut peanut_butter peanuts pear peas pecan pepper peppermint pepperoni pesto pickle pickles pie pineapple pistachio pita pizza plum pomegranate popcorn popsicle pork pork_chop porridge potato potato_chips potatoes pretzel pretzels prune pudding pumpkin pumpkin_pie quesadilla quiche quinoa radish raisin raisins ramen raspberries raspberry ravioli relish rhubarb rice risotto rolls rye_bread salad salami salmon salsa salt sandwich sauce sauerkraut sausage sesame_seeds shrimp smoothie soda soup sour_cream soy_sauce spaghetti spinach sprouts squash steak stew strawberries strawberry sugar sunflower_seeds sushi sweet_corn sweet_potato syrup taco tacos tangerine tea toast toffee tofu tomato tomatoes tomato_soup tortilla trail_mix tuna turkey turnip vanilla veal vegetables vinegar waffle waffles walnut walnuts water watercress watermelon wheat whipped_cream yam yogurt zucchini` },
    'dingen in huis': { naam: 'things at home', noem: 'Name {n} <em>things at home</em> starting with {l}', hoort: 'Does {w} belong with things at home?',
      w: `air_conditioner alarm_clock album answering_machine apron armchair attic baby_monitor backpack balcony ball banister basement basket bath_mat bathroom bathtub battery bean_bag bed bedroom bedspread bell bench bin blanket blender blinds board_game book bookcase bookshelf bottle bowl box bread_box broom brush bucket bulletin_board bunk_bed cabinet calculator calendar camera can candle candlestick can_opener carpet ceiling chair chandelier charger chest chimney china clock closet clothes clothesline coaster coat_rack coffee_maker coffee_table comb comforter computer cookbook cooler corkscrew couch crayon crib cup cupboard curtain curtains cushion cutting_board deck desk detergent dictionary dining_table dish dishes dishwasher doll dollhouse door doorbell doorknob doormat drain drawer dresser drum dryer duster dustpan DVD_player easel elevator envelope eraser extension_cord fan faucet fence figurine fire_alarm fireplace flashlight floor flower_pot flowers folder footstool fork frame freezer fridge frying_pan furniture game garage garbage_can garden_hose gate glass glasses glue grater grill guitar hairbrush hair_dryer hall hammer hammock hamper hand_towel hanger headphones heater high_chair hook hose houseplant ice_cube_tray ink iron ironing_board jar jewelry_box jigsaw jug jump_rope kettle key keyboard keys kitchen kitchen_table knife knob lamp lampshade laptop laundry_basket lawn_mower letter light light_bulb light_switch lock lunch_box magazine magnet mailbox map marker mat matches mattress measuring_cup medicine_cabinet microwave mirror mixer mixing_bowl mop mousepad mousetrap mug nails napkin necklace needle newspaper night_light nightstand notebook notepad nutcracker oven oven_mitt painting pan pantry paper paper_clip paper_towels pen pencil pencil_case phone photo piano piano_bench picture pillow pillowcase pitcher placemat plant plate playpen plug poster pot potholder printer puzzle quilt radiator radio rag rake recliner recycling_bin refrigerator remote_control rocking_chair roof rubber_band rug ruler salt_shaker saucepan saucer scale scarf_rack scissors screen screwdriver sewing_machine sheet sheets shelf shoe_rack shovel shower shower_curtain sink sketchbook soap soap_dish sofa spatula speaker sponge spoon stairs stapler step_stool stool stove strainer suitcase switch table tablecloth tablet tape teapot tea_towel teddy_bear telephone television thermometer thermostat tile tissue_box tissues toaster toilet toilet_brush toilet_paper tongs toolbox toothbrush toothpaste towel towel_rack toy toys trash_can tray tub TV umbrella umbrella_stand vacuum_cleaner vase wall wallet wallpaper wardrobe washcloth washing_machine wastebasket watch watering_can window windowsill yardstick yo-yo zipper` },
    'kleren en schoenen': { naam: 'clothes and shoes', noem: 'Name {n} <em>things to wear</em> starting with {l}', hoort: 'Does {w} belong with clothes and shoes?',
      w: `anklet anorak apron ballet_shoes bandana baseball_cap basketball_shoes bathing_suit bathrobe beanie belt beret bib bikini blazer blouse bonnet boots bow bow_tie boxers bracelet buckle button buttons cap cape cardigan cargo_pants cloak clogs coat collar cowboy_boots cowboy_hat cuff diaper dress dress_shirt dungarees earmuffs earrings fanny_pack flannel_shirt flats fleece flip-flops galoshes glasses glove gloves goggles gown gym_shoes hairband hat headband heels helmet high_heels hiking_boots hood hoodie jacket jeans jersey jogging_pants jumper jumpsuit khakis kilt kimono kneepads knit_hat lab_coat laces leather_jacket leggings leotard loafers long_johns mask mitten mittens moccasins neckerchief necklace necktie nightgown nightshirt overalls overcoat pajamas pants pantyhose parka party_dress patch petticoat pinafore plaid_shirt pocket polo_shirt poncho pullover purse rain_boots raincoat rain_hat ring robe roller_skates romper running_shoes sandal sandals sari sash scarf school_uniform shawl shirt shoe shoelace shoes shorts skirt slacks sleeve slip slippers sneakers snow_boots snow_pants sock socks sombrero stockings suit suit_jacket sundress sunglasses sun_hat suspenders sweater sweatpants sweatshirt swimsuit swim_trunks tank_top tap_shoes tiara tie tights top top_hat tracksuit trench_coat trousers T-shirt tunic turban turtleneck tutu tuxedo underpants undershirt underwear uniform veil vest waders waistcoat watch wedding_dress wetsuit wig windbreaker winter_coat wool_hat wristband` },
    'beroepen': { naam: 'jobs', noem: 'Name {n} <em>jobs</em> starting with {l}', hoort: 'Does {w} belong with jobs?',
      w: `accountant acrobat actor actress ambulance_driver animator archaeologist architect artist astronaut astronomer athlete author babysitter baker ballerina ballet_dancer banker barber barista baseball_player beekeeper biologist blacksmith boat_builder bodyguard bookkeeper bookseller botanist boxer bricklayer broadcaster builder bus_driver businessman businesswoman butcher butler camera_operator candle_maker captain caretaker carpenter cartoonist cashier chauffeur cheerleader chef chemist chimney_sweep choreographer cleaner clerk clown coach coast_guard comedian composer computer_programmer conductor construction_worker cook cowboy crane_operator curator custodian dancer delivery_driver dentist designer detective dietitian director disc_jockey diver doctor dog_groomer dog_trainer dog_walker dressmaker drummer editor electrician engineer explorer exterminator factory_worker farmer farmhand farrier fashion_designer film_director fire_chief firefighter fireman fisher fisherman fitness_instructor flight_attendant florist football_player garbage_collector gardener gas_fitter geologist glassblower goldsmith grocer guard guitarist hairdresser handyman historian horse_trainer hotel_manager housekeeper illustrator inspector instructor interior_designer interpreter inventor janitor jeweler jockey journalist judge juggler kindergarten_teacher king knight laboratory_assistant landscaper language_teacher lawyer librarian lifeguard locksmith lumberjack magician mail_carrier mailman manager marine_biologist mason mathematician mayor mechanic meteorologist midwife miner model musician nanny news_anchor novelist nurse nutritionist office_worker optician optometrist orthodontist painter paleontologist paramedic park_ranger pediatrician personal_trainer pharmacist photographer physicist pianist piano_teacher pilot plumber poet police_officer policeman policewoman politician postal_worker potter president principal producer professor programmer publisher puppeteer queen race_car_driver radio_host rancher ranger real_estate_agent receptionist reporter researcher roofer rower sailor salesperson school_nurse scientist sculptor seamstress secretary security_guard senator server shepherd sheriff shoemaker shopkeeper singer soccer_player social_worker soldier sound_engineer spy stagehand steward store_clerk stunt_performer surgeon surveyor swim_instructor tailor tattoo_artist taxi_driver teacher tennis_player therapist tour_guide toymaker train_conductor train_driver trainer translator travel_agent tree_surgeon truck_driver tutor umpire usher vet veterinarian violinist waiter waitress watchmaker web_designer welder window_washer woodworker writer yoga_teacher youth_worker zookeeper zoologist` },
    'landen': { naam: 'countries', noem: 'Name {n} <em>countries</em> starting with {l}', hoort: 'Does {w} belong with countries?',
      w: `Afghanistan Albania Algeria Andorra Angola Antigua_and_Barbuda Argentina Armenia Australia Austria Azerbaijan Bahamas Bahrain Bangladesh Barbados Belarus Belgium Belize Benin Bhutan Bolivia Botswana Brazil Brunei Bulgaria Burkina_Faso Burundi Cambodia Cameroon Canada Cape_Verde Chad Chile China Colombia Comoros Congo Costa_Rica Croatia Cuba Cyprus Czechia Denmark Djibouti Dominica Dominican_Republic East_Timor Ecuador Egypt El_Salvador Equatorial_Guinea Eritrea Estonia Eswatini Ethiopia Fiji Finland France Gabon Gambia Georgia Germany Ghana Greece Grenada Guatemala Guinea Guinea-Bissau Guyana Haiti Honduras Hungary Iceland India Indonesia Iran Iraq Ireland Israel Italy Ivory_Coast Jamaica Japan Jordan Kazakhstan Kenya Kiribati Kuwait Kyrgyzstan Laos Latvia Lebanon Lesotho Liberia Libya Liechtenstein Lithuania Luxembourg Madagascar Malawi Malaysia Maldives Mali Malta Marshall_Islands Mauritania Mauritius Mexico Micronesia Moldova Monaco Mongolia Montenegro Morocco Mozambique Myanmar Namibia Nauru Nepal Netherlands New_Zealand Nicaragua Niger Nigeria North_Korea North_Macedonia Norway Oman Pakistan Palau Panama Papua_New_Guinea Paraguay Peru Philippines Poland Portugal Qatar Romania Russia Rwanda Saint_Lucia Samoa San_Marino Saudi_Arabia Senegal Serbia Seychelles Sierra_Leone Singapore Slovakia Slovenia Solomon_Islands Somalia South_Africa South_Korea South_Sudan Spain Sri_Lanka Sudan Suriname Sweden Switzerland Syria Tajikistan Tanzania Thailand Togo Tonga Trinidad_and_Tobago Tunisia Turkey Turkmenistan Tuvalu Uganda Ukraine United_Arab_Emirates United_Kingdom United_States Uruguay Uzbekistan Vanuatu Vatican_City Venezuela Vietnam Yemen Zambia Zimbabwe` }
  },
  quiz: {
    Algemeen: { naam: 'General knowledge', v: `1|How many legs does a spider have?|eight|six|ten|four
1|What do bees make in their hive?|honey|milk|cheese|bread
1|In which season do many trees lose their leaves?|fall|spring|summer|winter
1|What can a caterpillar turn into?|a butterfly|a beetle|a bird|a snail
1|How many days are there in a week?|seven|five|ten|twelve
1|What color do you get when you mix blue and yellow paint?|green|purple|orange|pink
1|What does a calf drink from its mother?|milk|juice|honey|tea
1|Which animal has a long trunk?|an elephant|a giraffe|a zebra|a camel
1|What do green plants need to grow?|water and sunlight|sugar and milk|sand and salt|snow and ice
1|How many sides does a triangle have?|three|four|five|six
1|What melts when it gets warm?|ice|wood|stone|glass
1|Which animal sleeps hanging upside down?|a bat|a duck|a rabbit|a horse
1|What part of your body do you use to hear?|your ears|your eyes|your nose|your tongue
1|Which of these is a vegetable?|a carrot|a banana|a strawberry|a pear
1|What do we get from the sun?|light and warmth|rain and snow|wind and fog|sand and dust
1|How many months are there in a year?|twelve|ten|seven|fifteen
1|What do you call a baby cat?|a kitten|a puppy|a calf|a chick
1|What do all birds have, and no other animal today?|feathers|eyes|legs|tails
2|What is the largest animal on Earth?|the blue whale|the African elephant|the great white shark|the giraffe
2|Which planet is closest to the sun?|Mercury|Venus|Mars|Jupiter
2|What do you measure with a thermometer?|temperature|weight|time|distance
2|How many minutes are there in an hour?|sixty|a hundred|thirty|twenty-four
2|What is a young frog with a tail called?|a tadpole|a cub|a caterpillar|a gosling
2|Which gas in the air does your body need all the time?|oxygen|helium|neon|hydrogen
2|What do we call an animal that eats only plants?|a herbivore|a carnivore|an omnivore|a predator
2|Which ocean is the largest?|the Pacific Ocean|the Atlantic Ocean|the Indian Ocean|the Arctic Ocean
2|What pumps blood around your body?|the heart|the lungs|the stomach|the brain
2|What do we call someone who studies stars and planets?|an astronomer|an astronaut|an architect|a geologist
2|Which of these animals is a mammal?|a dolphin|a shark|a penguin|a sea turtle
2|What is a group of wolves called?|a pack|a flock|a swarm|a school
2|What does a compass needle point to?|north|the sun|the sea|the nearest city
2|What do we call the bones in your body all together?|the skeleton|the muscles|the skin|the spine
2|How many legs does an insect have?|six|eight|four|ten
2|What is the hot center of the earth called?|the core|the crust|the shell|the pole
3|What is the highest mountain in the world above sea level?|Mount Everest|Kilimanjaro|Mont Blanc|Mount Fuji
3|What is the largest organ of the human body?|the skin|the heart|the liver|the stomach
3|Which of these metals sticks to a magnet?|iron|gold|copper|aluminum
3|What is the largest planet in our solar system?|Jupiter|Saturn|Neptune|Earth
3|At what temperature does fresh water freeze?|32 degrees Fahrenheit|0 degrees Fahrenheit|100 degrees Fahrenheit|212 degrees Fahrenheit
3|Which two elements make up water?|hydrogen and oxygen|carbon and oxygen|hydrogen and helium|nitrogen and carbon
3|What do we call the path of a planet around the sun?|an orbit|an axis|an eclipse|a galaxy
3|What is the longest bone in the human body?|the thighbone|the shinbone|the collarbone|a rib
3|How many degrees are there in a right angle?|90|45|180|360
3|Which scientist worked out that gravity keeps the moon near the earth?|Isaac Newton|Marie Curie|Charles Darwin|Louis Pasteur
3|What is the smallest prime number?|2|1|3|0
3|What is the main cause of the tides in the sea?|the pull of the moon|the wind|the turning of the clouds|the heat of the sun
3|Which of these animals carries its baby in a pouch?|a kangaroo|a beaver|a seal|a giraffe
3|Who painted the Mona Lisa?|Leonardo da Vinci|Vincent van Gogh|Pablo Picasso|Claude Monet
3|What is hot melted rock called when it flows out of a volcano?|lava|granite|marble|steam
3|How many strings does a violin have?|four|six|eight|five
3|What is the largest hot desert in the world?|the Sahara|the Kalahari|the Arabian Desert|the Mojave Desert
3|What do plants take from the air to make food?|carbon dioxide|oxygen|helium|hydrogen` },
    Geschiedenis: { naam: 'History', v: `1|Who were the first people to live in America?|Native Americans|the Pilgrims|the Vikings|the Romans
1|How did many people travel before there were cars?|by horse and wagon|by airplane|by helicopter|by rocket
1|What did people use for light before there were light bulbs?|candles and oil lamps|flashlights|televisions|traffic lights
1|Which animal lived long ago, in the ice age, and is now gone?|the mammoth|the elephant|the horse|the whale
1|What did many children write on in school long ago?|a slate|a tablet computer|a whiteboard|a keyboard
1|Who was the first president of the United States?|George Washington|Abraham Lincoln|Thomas Jefferson|John Adams
1|What did a knight wear to stay safe?|armor|a raincoat|a swimsuit|a wool sweater
1|Which country had pharaohs and pyramids long ago?|Egypt|Canada|Norway|Ireland
1|How did people send news to faraway friends before there were phones?|by letter|by email|by text message|by video call
1|What did the Wright brothers build and fly?|an airplane|a hot-air balloon|a rocket|a helicopter
1|What was the Mayflower?|a ship|a train|a castle|a bridge
1|Where did people walk for the first time in 1969?|on the moon|on Mars|at the North Pole|on Mount Everest
1|What are the big pyramids of Egypt made of?|stone|wood|glass|steel
1|How did most families wash clothes before washing machines?|by hand|in a dishwasher|at a car wash|in a microwave
1|What did Martin Luther King Junior work for?|equal rights for everyone|faster trains|taller buildings|a trip to the moon
1|What did many pioneers use to cross the prairie?|covered wagons|buses|bicycles|airplanes
2|In which year did America declare its independence?|1776|1492|1865|1912
2|Which country ruled the thirteen colonies?|Great Britain|Spain|France|Russia
2|What did Harriet Tubman help many people do?|escape from slavery|sail to Europe|find gold|build a railroad
2|What did Rosa Parks refuse to give up in 1955?|her seat on a bus|her house|her job|her place in a line
2|Who was president during most of the Civil War?|Abraham Lincoln|George Washington|Theodore Roosevelt|John Adams
2|Which people taught the Pilgrims how to grow corn?|the Wampanoag|the Navajo|the Aztecs|the Vikings
2|What was the Underground Railroad?|secret routes to freedom|a train under New York|a tunnel to a gold mine|a road under a river
2|Who built the Colosseum?|the ancient Romans|the ancient Egyptians|the Vikings|the Incas
2|Where were the first Olympic Games held?|in ancient Greece|in ancient China|in ancient Egypt|in Mexico
2|What were people hoping to find in the California rush of 1849?|gold|oil|diamonds|dinosaur bones
2|Who was the first woman to fly alone across the Atlantic Ocean?|Amelia Earhart|Sally Ride|Clara Barton|Helen Keller
2|Which Shoshone woman traveled with Lewis and Clark?|Sacagawea|Pocahontas|Harriet Tubman|Sojourner Truth
2|What is the ditch around a castle called?|a moat|a tower|a dungeon|a drawbridge
2|What did angry colonists throw into Boston Harbor in 1773?|tea|sugar|cotton|coffee
2|Who was the first person to walk on the moon?|Neil Armstrong|Buzz Aldrin|John Glenn|Yuri Gagarin
2|What did the Vikings use to cross the sea?|longships|steamships|submarines|rafts of ice
3|Which text begins with “We the People”?|the Constitution|the Declaration of Independence|the Gettysburg Address|the national anthem
3|What did the Thirteenth Amendment put an end to?|slavery|the Revolutionary War|the gold rush|the use of kings
3|What did women win with the Nineteenth Amendment in 1920?|the right to vote|the right to read|the right to travel|the right to sing in public
3|What was the Trail of Tears?|a forced march of Native nations|the route of the gold miners|the first road to California|a march for voting rights
3|In which city was the Declaration of Independence signed?|Philadelphia|Boston|New York City|Washington, D.C.
3|Who wrote most of the Declaration of Independence?|Thomas Jefferson|Benjamin Franklin|George Washington|Alexander Hamilton
3|What did the Supreme Court say in 1954 about separate schools by race?|They were against the law.|They were fair.|Each state could choose.|Only big cities needed them.
3|What do we call the 1930s, when many people had no work?|the Great Depression|the Gold Rush|the Ice Age|the Industrial Revolution
3|Which wall was opened in 1989, so that a divided city became one again?|the Berlin Wall|the Great Wall of China|Hadrian’s Wall|the walls of Troy
3|Who was the first human in space?|Yuri Gagarin|Neil Armstrong|John Glenn|Sally Ride
3|What did the ancient Egyptians use as paper?|papyrus|silk|bamboo|birch bark
3|Who led peaceful protests for a free India?|Mahatma Gandhi|Nelson Mandela|Winston Churchill|Simón Bolívar
3|Which Roman town was buried by a volcano in the year 79?|Pompeii|Athens|Carthage|Venice
3|Who built a famous printing press in Europe around 1450?|Johannes Gutenberg|Leonardo da Vinci|Isaac Newton|Galileo Galilei
3|In which year did the Second World War end?|1945|1918|1929|1963
3|What did the Navajo Code Talkers use to keep messages secret?|their own language|invisible ink|carrier pigeons|a machine with wheels
3|Across which ocean were Africans taken into slavery in America by force?|the Atlantic Ocean|the Pacific Ocean|the Arctic Ocean|the Southern Ocean
3|What did Sequoyah create in the 1820s?|a way to write Cherokee|the first telephone|a steam engine|the American flag` },
    Koningshuis: { naam: 'My country', v: `1|What colors are on the American flag?|red, white, and blue|red, white, and green|blue and yellow|black and orange
1|Which small shapes do you see on the American flag?|stars|circles|hearts|triangles
1|What is the national bird of the United States?|the bald eagle|the turkey|the owl|the blue jay
1|In which month is Independence Day?|July|May|October|January
1|Which holiday is on the fourth Thursday of November?|Thanksgiving|Halloween|Valentine’s Day|Labor Day
1|Who leads the government of the United States?|the president|a king|a general|a teacher
1|Where does the president live?|in the White House|in the Capitol|in the Pentagon|in a lighthouse
1|Which number do you call in an emergency?|911|411|123|555
1|What does a red traffic light mean?|stop|go|speed up|turn around
1|Who puts out fires?|firefighters|mail carriers|pilots|dentists
1|Where can you borrow books for free?|at the library|at the bank|at the bakery|at the airport
1|Which coin is worth one cent?|a penny|a nickel|a dime|a quarter
1|What money do people use in the United States?|dollars|euros|pounds|pesos
1|What can you say when you bump into someone by accident?|I’m sorry.|You’re welcome.|Happy birthday.|Good night.
1|What do people do on Election Day?|vote|plant trees|dress up as animals|hide eggs
1|Which color are most school buses?|yellow|purple|white|gray
2|How many states are there in the United States?|50|48|52|13
2|What do the thirteen stripes on the flag stand for?|the first thirteen colonies|thirteen presidents|thirteen rivers|thirteen wars
2|What is the national anthem called?|The Star-Spangled Banner|Yankee Doodle|America the Beautiful|This Land Is Your Land
2|Which statue in New York Harbor was a gift from France?|the Statue of Liberty|the Lincoln Memorial|the Liberty Bell|the Washington Monument
2|Which great river flows past Memphis and New Orleans?|the Mississippi|the Colorado|the Hudson|the Rio Grande
2|How many Great Lakes are there?|five|three|seven|ten
2|What do people celebrate on Juneteenth?|the end of slavery|the first moon landing|the last day of school|the first president
2|For how many years is a president elected?|four|two|six|ten
2|How old must you be to vote for president?|18|16|21|25
2|Which of these states is the largest?|Alaska|Texas|California|Montana
2|Which country lies north of Montana and Minnesota?|Canada|Mexico|Greenland|Iceland
2|How many cents are there in a quarter?|25|4|10|50
2|What is the leader of a city usually called?|the mayor|the governor|the senator|the principal
3|How many senators does each state have?|two|one|four|as many as it needs
3|Which part of the government makes the laws for the whole country?|Congress|the Supreme Court|the president|the army
3|What are the first ten amendments called?|the Bill of Rights|the Ten Rules|the Articles of Peace|the Book of Laws
3|Which right does the First Amendment protect?|freedom of speech|a trial by jury|voting at eighteen|owning a house
3|Whom do we remember on Memorial Day?|soldiers who died in service|the first presidents|the first astronauts|the Pilgrims
3|What does “E pluribus unum” mean?|out of many, one|always be brave|land of the free|peace for all
3|Which mountains stretch from New Mexico to Canada?|the Rocky Mountains|the Appalachian Mountains|the Ozarks|the Smoky Mountains
3|What does a jury do?|It decides a case in court.|It writes new laws.|It chooses the president.|It collects taxes.
3|On which island did millions of immigrants arrive in New York?|Ellis Island|Coney Island|Long Island|Staten Island
3|What do people pay to the government for roads and schools?|taxes|tips|rent|fares
3|Which of these islands is a United States territory?|Puerto Rico|Cuba|Jamaica|Bermuda
3|Who becomes president if the president can no longer do the job?|the vice president|the chief justice|the oldest senator|a governor
3|Who is the head of a state’s government?|the governor|the mayor|the sheriff|the general
3|Which is the highest court in the country?|the Supreme Court|the Night Court|the City Court|the Court of Kings
3|Which people have the largest reservation in the country?|the Navajo Nation|the Seminole Tribe|the Oneida Nation|the Mohegan Tribe` },
    Spreekwoorden: { naam: 'Proverbs', v: `1|An apple a day keeps the…|doctor away|teacher away|rain away|cat away
1|Practice makes…|perfect|noise|dinner|muscles
1|Better late than…|never|early|tired|hungry
1|Look before you…|leap|eat|sleep|sing
1|Two heads are better than…|one|three|five|ten
1|The early bird catches the…|worm|bus|ball|cold
1|Easy come, easy…|go|stay|play|sit
1|Slow and steady wins the…|race|cake|ball|heart
1|All’s well that ends…|well|soon|late|badly
1|As busy as a…|bee|snail|rock|pillow
1|As quiet as a…|mouse|lion|drum|train
1|Home is where the…|heart is|dog is|bed is|fridge is
1|A friend in need is a friend…|indeed|in school|in bed|in town
1|There’s no use crying over spilled…|milk|juice|paint|sand
1|As light as a…|feather|truck|stone|table
1|It’s raining cats and…|dogs|birds|frogs|mice
1|Finders keepers, losers…|weepers|sleepers|sweepers|jumpers
1|The more, the…|merrier|messier|smaller|colder
2|Don’t judge a book by its…|cover|pages|price|author
2|When the cat’s away, the mice will…|play|sleep|cry|read
2|Actions speak louder than…|words|drums|crowds|songs
2|You can’t have your cake and…|eat it too|bake it too|sell it too|draw it too
2|Birds of a feather flock…|together|north|away|home
2|Don’t put all your eggs in one…|basket|nest|box|pan
2|Where there’s smoke, there’s…|fire|fog|a dragon|a train
2|The grass is always greener on the other…|side|hill|farm|street
2|Many hands make light…|work|bulbs|music|bread
2|Too many cooks spoil the…|broth|kitchen|party|cake
2|If at first you don’t succeed, try, try…|again|later|less|to forget
2|Every cloud has a silver…|lining|moon|spoon|raindrop
2|Rome wasn’t built in a…|day|week|hurry|year
2|What does “a piece of cake” mean?|something very easy|a small present|a birthday party|a tiny bit
2|What does it mean to break the ice?|to start a friendly talk|to make a cold drink|to win a contest|to end a friendship
2|What does it mean to let the cat out of the bag?|to tell a secret|to lose a pet|to go shopping|to arrive late
3|A stitch in time saves…|nine|ten|money|thread
3|The pen is mightier than the…|sword|pencil|king|voice
3|Don’t count your chickens before they…|hatch|cluck|grow up|fly away
3|A bird in the hand is worth two in the…|bush|nest|sky|cage
3|People who live in glass houses shouldn’t throw…|stones|parties|balls|plates
3|When in Rome, do as the…|Romans do|tourists do|Greeks do|teachers do
3|You can lead a horse to water, but you can’t make it…|drink|swim|jump|wash
3|A watched pot never…|boils|breaks|burns|leaks
3|Strike while the iron is…|hot|cold|clean|new
3|It never rains but it…|pours|snows|drips|stops
3|What does it mean to bite off more than you can chew?|to take on too much|to eat too fast|to forget your lunch|to talk too much
3|What does it mean to hit the nail on the head?|to be exactly right|to hurt yourself|to build a house|to work too hard
3|What does “once in a blue moon” mean?|very rarely|every month|only at night|very soon
3|What does it mean to beat around the bush?|to avoid the point|to work in the garden|to get lost|to win a race
3|What does “the ball is in your court” mean?|It’s your turn to act.|You lost the game.|You must play outside.|You made a mistake.
3|What does it mean to feel under the weather?|to feel a little sick|to be out in the rain|to feel very happy|to be afraid of storms
3|What does it mean to turn over a new leaf?|to make a fresh start|to read a good book|to rake the garden|to find something lost
3|What does “let sleeping dogs lie” mean?|Don’t stir up old trouble.|Be kind to all animals.|Always get enough sleep.|Never trust a dog.` }
  },
  wijs: { 'Vader Jacob': 'Are You Sleeping?', 'Altijd is Kortjakje ziek': 'Twinkle, Twinkle, Little Star', 'Jingle Bells': 'Jingle Bells', 'Stille nacht': 'Silent Night', 'Happy birthday': 'Happy Birthday', 'O denneboom': 'O Christmas Tree', 'Für Elise': 'Für Elise', 'Ode aan de vreugde': 'Ode to Joy', 'Eine kleine Nachtmusik': 'Eine kleine Nachtmusik', 'De Vijfde van Beethoven': 'Beethoven’s Fifth', 'London Bridge': 'London Bridge', 'When the Saints': 'When the Saints Go Marching In' },
  regio: {
    kies: 'Which state do you live in?', hoofd: 'What is the capital of {v}?', van: '{h} is the capital of…', om: 'What is {v} known for?', welk: 'Which state is known for {b}?', ligt: 'In which state is {s}?',
    r: {
      al: ['Alabama', 'Montgomery', 'the rocket center in Huntsville'], ak: ['Alaska', 'Juneau', 'the Iditarod sled dog race'], az: ['Arizona', 'Phoenix', 'the Grand Canyon'], ar: ['Arkansas', 'Little Rock', 'Hot Springs National Park'], ca: ['California', 'Sacramento', 'the Golden Gate Bridge'],
      co: ['Colorado', 'Denver', 'the cliff homes of Mesa Verde'], ct: ['Connecticut', 'Hartford', 'the old ships of Mystic Seaport'], de: ['Delaware', 'Dover', 'being the first state'], fl: ['Florida', 'Tallahassee', 'the Everglades'], ga: ['Georgia', 'Atlanta', 'the old squares of Savannah'],
      hi: ['Hawaii', 'Honolulu', 'the volcano Kilauea'], id: ['Idaho', 'Boise', 'its famous potatoes'], il: ['Illinois', 'Springfield', 'the shiny Bean sculpture'], in: ['Indiana', 'Indianapolis', 'the Indy 500 car race'], ia: ['Iowa', 'Des Moines', 'growing the most corn'],
      ks: ['Kansas', 'Topeka', 'Dorothy’s home in the Oz books'], ky: ['Kentucky', 'Frankfort', 'Mammoth Cave'], la: ['Louisiana', 'Baton Rouge', 'being the birthplace of jazz'], me: ['Maine', 'Augusta', 'Acadia National Park'], md: ['Maryland', 'Annapolis', 'the fort that inspired the anthem'],
      ma: ['Massachusetts', 'Boston', 'Plymouth Rock'], mi: ['Michigan', 'Lansing', 'the Mackinac Bridge'], mn: ['Minnesota', 'Saint Paul', 'the start of the Mississippi River'], ms: ['Mississippi', 'Jackson', 'being the birthplace of the blues'], mo: ['Missouri', 'Jefferson City', 'the Gateway Arch'],
      mt: ['Montana', 'Helena', 'Glacier National Park'], ne: ['Nebraska', 'Lincoln', 'Chimney Rock'], nv: ['Nevada', 'Carson City', 'the bright lights of Las Vegas'], nh: ['New Hampshire', 'Concord', 'Mount Washington'], nj: ['New Jersey', 'Trenton', 'the Atlantic City boardwalk'],
      nm: ['New Mexico', 'Santa Fe', 'Carlsbad Caverns'], ny: ['New York', 'Albany', 'the Empire State Building'], nc: ['North Carolina', 'Raleigh', 'the first flight at Kitty Hawk'], nd: ['North Dakota', 'Bismarck', 'Theodore Roosevelt National Park'], oh: ['Ohio', 'Columbus', 'the Rock and Roll Hall of Fame'],
      ok: ['Oklahoma', 'Oklahoma City', 'the capital of the Cherokee Nation'], or: ['Oregon', 'Salem', 'Crater Lake'], pa: ['Pennsylvania', 'Harrisburg', 'the Liberty Bell'], ri: ['Rhode Island', 'Providence', 'being the smallest state'], sc: ['South Carolina', 'Columbia', 'Fort Sumter'],
      sd: ['South Dakota', 'Pierre', 'Mount Rushmore'], tn: ['Tennessee', 'Nashville', 'the Country Music Hall of Fame'], tx: ['Texas', 'Austin', 'the Alamo'], ut: ['Utah', 'Salt Lake City', 'Arches National Park'], vt: ['Vermont', 'Montpelier', 'making the most maple syrup'],
      va: ['Virginia', 'Richmond', 'George Washington’s Mount Vernon'], wa: ['Washington', 'Olympia', 'the Space Needle'], wv: ['West Virginia', 'Charleston', 'the New River Gorge Bridge'], wi: ['Wisconsin', 'Madison', 'making the most cheese'], wy: ['Wyoming', 'Cheyenne', 'the geyser Old Faithful']
    },
    plaats: [['Los Angeles', 'ca'], ['San Francisco', 'ca'], ['San Diego', 'ca'], ['Houston', 'tx'], ['Dallas', 'tx'], ['San Antonio', 'tx'], ['El Paso', 'tx'], ['Chicago', 'il'], ['New York City', 'ny'], ['Buffalo', 'ny'], ['Philadelphia', 'pa'], ['Pittsburgh', 'pa'], ['Detroit', 'mi'], ['Grand Rapids', 'mi'], ['Seattle', 'wa'], ['Spokane', 'wa'], ['Miami', 'fl'], ['Orlando', 'fl'], ['Tampa', 'fl'], ['Milwaukee', 'wi'], ['Green Bay', 'wi'], ['Minneapolis', 'mn'],
      ['New Orleans', 'la'], ['Shreveport', 'la'], ['Memphis', 'tn'], ['Knoxville', 'tn'], ['Chattanooga', 'tn'], ['Cincinnati', 'oh'], ['Cleveland', 'oh'], ['Tulsa', 'ok'], ['Omaha', 'ne'], ['Reno', 'nv'], ['Baltimore', 'md'], ['Norfolk', 'va'], ['Charlotte', 'nc'], ['Macon', 'ga'], ['Anchorage', 'ak'], ['Fairbanks', 'ak'], ['Hilo', 'hi'], ['Tucson', 'az'], ['Flagstaff', 'az'], ['Wichita', 'ks'], ['Saint Louis', 'mo'], ['Albuquerque', 'nm'], ['Boulder', 'co'], ['Fargo', 'nd'], ['Sioux Falls', 'sd'], ['Billings', 'mt'], ['New Haven', 'ct'], ['Biloxi', 'ms'], ['Mobile', 'al'], ['Louisville', 'ky'], ['Cedar Rapids', 'ia'], ['Provo', 'ut']]
  },
  land: {
    hoofd: 'What is the capital of {v}?', van: '{h} is the capital of…',
    1: { fr: ['France', 'Paris'], de: ['Germany', 'Berlin'], be: ['Belgium', 'Brussels'], es: ['Spain', 'Madrid'], it: ['Italy', 'Rome'], pt: ['Portugal', 'Lisbon'], at: ['Austria', 'Vienna'], pl: ['Poland', 'Warsaw'], dk: ['Denmark', 'Copenhagen'], se: ['Sweden', 'Stockholm'], no: ['Norway', 'Oslo'], fi: ['Finland', 'Helsinki'], gr: ['Greece', 'Athens'], ie: ['Ireland', 'Dublin'], hu: ['Hungary', 'Budapest'], cz: ['Czechia', 'Prague'], hr: ['Croatia', 'Zagreb'], is: ['Iceland', 'Reykjavik'], nl: ['the Netherlands', 'Amsterdam'],
      gb: ['the United Kingdom', 'London'], ch: ['Switzerland', 'Bern'], sk: ['Slovakia', 'Bratislava'], si: ['Slovenia', 'Ljubljana'], ro: ['Romania', 'Bucharest'], bg: ['Bulgaria', 'Sofia'], rs: ['Serbia', 'Belgrade'], al: ['Albania', 'Tirana'], ee: ['Estonia', 'Tallinn'], lv: ['Latvia', 'Riga'], lt: ['Lithuania', 'Vilnius'], ua: ['Ukraine', 'Kyiv'], mt: ['Malta', 'Valletta'], cy: ['Cyprus', 'Nicosia'], mk: ['North Macedonia', 'Skopje'], me: ['Montenegro', 'Podgorica'], ba: ['Bosnia and Herzegovina', 'Sarajevo'], by: ['Belarus', 'Minsk'], md: ['Moldova', 'Chisinau'] },
    2: { ca: ['Canada', 'Ottawa'], au: ['Australia', 'Canberra'], jp: ['Japan', 'Tokyo'], br: ['Brazil', 'Brasília'], eg: ['Egypt', 'Cairo'], tr: ['Turkey', 'Ankara'], ma: ['Morocco', 'Rabat'], ar: ['Argentina', 'Buenos Aires'], cn: ['China', 'Beijing'], in: ['India', 'New Delhi'], kr: ['South Korea', 'Seoul'], th: ['Thailand', 'Bangkok'], ke: ['Kenya', 'Nairobi'], pe: ['Peru', 'Lima'], nz: ['New Zealand', 'Wellington'], us: ['the United States', 'Washington, D.C.'], cu: ['Cuba', 'Havana'], sr: ['Suriname', 'Paramaribo'], co: ['Colombia', 'Bogotá'], cl: ['Chile', 'Santiago'], ve: ['Venezuela', 'Caracas'], uy: ['Uruguay', 'Montevideo'], ec: ['Ecuador', 'Quito'], py: ['Paraguay', 'Asunción'], jm: ['Jamaica', 'Kingston'],
      ht: ['Haiti', 'Port-au-Prince'], ph: ['the Philippines', 'Manila'], vn: ['Vietnam', 'Hanoi'], my: ['Malaysia', 'Kuala Lumpur'], np: ['Nepal', 'Kathmandu'], pk: ['Pakistan', 'Islamabad'], bd: ['Bangladesh', 'Dhaka'], mn: ['Mongolia', 'Ulaanbaatar'], kp: ['North Korea', 'Pyongyang'], ir: ['Iran', 'Tehran'], iq: ['Iraq', 'Baghdad'], sa: ['Saudi Arabia', 'Riyadh'], lb: ['Lebanon', 'Beirut'], jo: ['Jordan', 'Amman'], et: ['Ethiopia', 'Addis Ababa'], gh: ['Ghana', 'Accra'], ng: ['Nigeria', 'Abuja'], sn: ['Senegal', 'Dakar'], ug: ['Uganda', 'Kampala'], rw: ['Rwanda', 'Kigali'], zw: ['Zimbabwe', 'Harare'], ao: ['Angola', 'Luanda'], mg: ['Madagascar', 'Antananarivo'] }
  },
  leer: { es: {
    naam: 'Spanish', stem: 'es-MX', dit: 'What is this in Spanish?', naar: 'What is {w} in Spanish?', uit: 'What does {w} mean?',
    plaat: { vis: 'pez', zon: 'sol', bal: 'pelota', ijs: 'helado', sok: 'calcetín', pet: 'gorra', bus: 'autobús', maan: 'luna', ster: 'estrella', boom: 'árbol', huis: 'casa', boot: 'barco', slak: 'caracol', blad: 'hoja', peer: 'pera', appel: 'manzana', bloem: 'flor', vlinder: 'mariposa', paddenstoel: 'hongo', ballon: 'globo', regenboog: 'arcoíris', wortel: 'zanahoria', kat: 'gato', hond: 'perro', konijn: 'conejo', muis: 'ratón', egel: 'erizo', uil: 'búho', kikker: 'rana', schildpad: 'tortuga', 'pinguïn': 'pingüino', olifant: 'elefante', giraf: 'jirafa', leeuw: 'león', beer: 'oso', vos: 'zorro', koe: 'vaca', varken: 'cerdo', schaap: 'oveja', kip: 'gallina', eend: 'pato', paard: 'caballo', aap: 'mono', krab: 'cangrejo', octopus: 'pulpo', walvis: 'ballena', bij: 'abeja', rups: 'oruga', spin: 'araña', kuiken: 'pollito', dino: 'dinosaurio',
      aardbei: 'fresa', banaan: 'plátano', kersen: 'cerezas', citroen: 'limón', druiven: 'uvas', watermeloen: 'sandía', ananas: 'piña', taart: 'pastel', kaas: 'queso', ei: 'huevo', lolly: 'paleta', koekje: 'galleta', auto: 'carro', trein: 'tren', vliegtuig: 'avión', raket: 'cohete', fiets: 'bicicleta', helikopter: 'helicóptero', 'onderzeeër': 'submarino', tulp: 'tulipán', zonnebloem: 'girasol', wolk: 'nube', sneeuwvlok: 'copo de nieve', vulkaan: 'volcán', eikel: 'bellota', klavertje: 'trébol', palmboom: 'palmera', vlieger: 'papalote', trommel: 'tambor', gitaar: 'guitarra', trompet: 'trompeta', paraplu: 'paraguas', sleutel: 'llave', boek: 'libro', potlood: 'lápiz', cadeau: 'regalo', klok: 'reloj', kroon: 'corona', diamant: 'diamante', laars: 'bota', molen: 'molino', kasteel: 'castillo', spook: 'fantasma', draak: 'dragón', eenhoorn: 'unicornio', planeet: 'planeta' },
    gewoon: [['kitchen', 'cocina'], ['mirror', 'espejo'], ['bridge', 'puente'], ['school', 'escuela'], ['water', 'agua'], ['milk', 'leche'], ['juice', 'jugo'], ['potato', 'papa'], ['window', 'ventana'], ['door', 'puerta'], ['table', 'mesa'], ['chair', 'silla'], ['bed', 'cama'], ['computer', 'computadora'], ['garden', 'jardín'], ['street', 'calle'], ['city', 'ciudad'], ['river', 'río'], ['beach', 'playa'], ['mountain', 'montaña'], ['island', 'isla'], ['forest', 'bosque'], ['rain', 'lluvia'], ['snow', 'nieve'], ['wind', 'viento'], ['summer', 'verano'], ['winter', 'invierno'], ['tomorrow', 'mañana'], ['yesterday', 'ayer'], ['today', 'hoy'], ['night', 'noche'], ['week', 'semana'], ['head', 'cabeza'], ['hand', 'mano'], ['eye', 'ojo'], ['mouth', 'boca'], ['shirt', 'camisa'], ['shoe', 'zapato'], ['hat', 'sombrero'],
      ['blue', 'azul'], ['green', 'verde'], ['yellow', 'amarillo'], ['big', 'grande'], ['small', 'pequeño'], ['fast', 'rápido'], ['slow', 'lento'], ['happy', 'feliz'], ['easy', 'fácil'], ['difficult', 'difícil'], ['new', 'nuevo'], ['spoon', 'cuchara'], ['fork', 'tenedor'], ['knife', 'cuchillo'], ['birthday', 'cumpleaños'], ['game', 'juego'], ['homework', 'tarea'], ['to sing', 'cantar'], ['to run', 'correr'], ['to eat', 'comer'], ['to sleep', 'dormir'], ['to read', 'leer'], ['to write', 'escribir'], ['to play', 'jugar'], ['always', 'siempre'], ['never', 'nunca']],
    moeilijk: [['éxito', 'success', 'exit'], ['sopa', 'soup', 'soap'], ['ropa', 'clothes', 'rope'], ['pie', 'foot', 'pie'], ['once', 'eleven', 'once'], ['red', 'net', 'red'], ['pan', 'bread', 'pan'], ['carpeta', 'folder', 'carpet'], ['fábrica', 'factory', 'fabric'], ['librería', 'bookstore', 'library'], ['lectura', 'reading', 'lecture'], ['asistir', 'to attend', 'to assist'], ['recordar', 'to remember', 'to record'], ['sensible', 'sensitive', 'sensible'], ['actual', 'current', 'actual'], ['largo', 'long', 'large'], ['nombre', 'name', 'number'], ['idioma', 'language', 'idiom'], ['mayor', 'older', 'mayor'], ['pariente', 'relative', 'parent'], ['ganga', 'bargain', 'gang'], ['contestar', 'to answer', 'to contest'], ['vaso', 'drinking glass', 'vase'], ['sano', 'healthy', 'sane'], ['plata', 'silver', 'plate'], ['dinero', 'money', 'dinner'],
      ['aunque', 'although'], ['sin embargo', 'however'], ['desarrollar', 'to develop'], ['conocimiento', 'knowledge'], ['medio ambiente', 'environment'], ['lograr', 'to achieve'], ['de repente', 'suddenly'], ['evitar', 'to avoid'], ['descubrir', 'to discover'], ['mejorar', 'to improve'], ['creer', 'to believe'], ['viaje', 'journey'], ['libertad', 'freedom'], ['prueba', 'proof'], ['cosecha', 'harvest'], ['quizás', 'perhaps'], ['todavía', 'still'], ['ambos', 'both'], ['mientras', 'while'], ['huella', 'footprint'], ['sombra', 'shadow'], ['orilla', 'shore'], ['semilla', 'seed'], ['ventaja', 'advantage'], ['meta', 'goal'], ['esfuerzo', 'effort'], ['enseñar', 'to teach'], ['esconder', 'to hide'], ['elegir', 'to choose'], ['amanecer', 'dawn'], ['estrecho', 'narrow'], ['profundo', 'deep'], ['trueno', 'thunder'], ['relámpago', 'lightning'], ['ladrillo', 'brick']]
  } },
  krant: {
    soort: {
      e: { naam: 'silent e', tip: 'Say the vowel. Does it say its own name, as in cake, or is it short, as in cat?', regel: { lang: 'The {a} says its own name. The silent e at the end makes it do that: {w}.', kort: 'The {a} is short here, so there is no silent e at the end: {w}.' } },
      ck: { naam: 'ck or k', keuze: 'ck k', tip: 'Look at the letter just before the k sound. Is it one short vowel, as in neck?', regel: { ck: 'Right after one short vowel, the k sound is usually spelled ck: {w}.', k: 'After a consonant or after two vowels, you write just k: {w}.' } },
      ai: { naam: 'ai or ay', keuze: 'ai ay', tip: 'Where do you hear the sound? In the middle of the word or at the end?', regel: { ai: 'In the middle of a word, this sound is often spelled ai: {w}.', ay: 'At the end of a word, this sound is often spelled ay: {w}.' } },
      ee: { naam: 'ee or ea', keuze: 'ee ea', tip: 'Both can make the same sound. Which word looks right to you?', regel: '{W} is spelled with {g}. That is a word to remember.' },
      dub: { naam: 'one letter or two', tip: 'Look at the base word, “{a}”. Does it end in one short vowel and one consonant?', regel: { dubbel: '“{a}” ends in one short vowel and one consonant. Then the {b} doubles: {w}.', e: '“{a}” ends in a silent e. The e goes away, and the {b} stays single: {w}.', twee: '“{a}” has two vowels or two consonants near the end, so nothing doubles: {w}.' } },
      pl: { naam: 's or es', keuze: 's es', tip: 'Say the word for just one. Does it end in s, x, z, ch, or sh?', regel: { es: '“{a}” ends in {b}. After that sound you add es: {w}.', s: '“{a}” does not end in s, x, z, ch, or sh, so you just add s: {w}.' } },
      oi: { naam: 'oi or oy', keuze: 'oi oy', tip: 'Where do you hear the sound? Inside the word or at the end?', regel: { oi: 'Inside a word, this sound is often spelled oi: {w}.', oy: 'At the end of a word, this sound is spelled oy: {w}.' } },
      ou: { naam: 'ou or ow', keuze: 'ou ow', tip: 'Both can make the sound that you hear in now. Which word looks right to you?', regel: '{W} is spelled with {g}. That is a word to remember.' },
      ed: { naam: 'the ending of the past', tip: 'This already happened. Which ending do you often write then, however it sounds?', regel: 'This happened in the past. You hear {a}, but you write ed: {w}.' },
      homo: { naam: 'sound-alike words', lijkt: 1, tip: 'These words sound the same. What does the word mean in this sentence?', regel: 'Here the word means “{a}”. Then you write {w}.' },
      stil: { naam: 'silent letters', tip: 'One letter in this word makes no sound. Which spelling looks right to you?', regel: 'You do not hear the {a} in {w}, but you do write it.' },
      tch: { naam: 'ch or tch', keuze: 'ch tch', tip: { woord: 'This word breaks the rule about short vowels. How have you seen it in books?', anders: 'Listen just before the ch sound. Is there one short vowel, as in match?' }, regel: { tch: 'Right after one short vowel, this sound is usually spelled tch: {w}.', ch: 'After a consonant or after two vowels, you write just ch: {w}.', woord: '{W} is an exception. Remember these with only ch: rich, much, such, and which.' } },
      dge: { naam: 'ge or dge', keuze: 'ge dge', tip: 'Listen just before the j sound. Is there one short vowel, as in ledge?', regel: { dge: 'Right after one short vowel, this sound is usually spelled dge: {w}.', ge: 'There is no short vowel right before this sound, so you write ge: {w}.' } },
      apo: { naam: 'apostrophe or not', lijkt: 1, tip: 'Say it the long way: it is, you are, they are, who is. Does the sentence still work?', regel: { kort: 'You can also say “{a}” here, so it needs an apostrophe: {w}.', lang: 'You cannot say “{a}” here, so there is no apostrophe: {w}.' } },
      ie: { naam: 'ie or ei', keuze: 'ie ei', tip: { woord: 'This word does not follow the usual pattern. How have you seen it in books?', anders: 'Do you hear ee? Then try ie, but ei right after c. Do you hear ay? Then try ei.' }, regel: { ie: 'You hear ee, and it does not come right after a c. Then it is usually ie: {w}.', cei: 'You hear ee right after a c. Then you write ei: {w}.', ay: 'You hear ay, as in day. Here that sound is spelled ei: {w}.', woord: '{W} does not follow the usual pattern. That is a word to remember.' } },
      ing: { naam: 'adding ing', tip: 'Look at the last letters of the base word, “{a}”. Do they stay, go, or change?', regel: { weg: '“{a}” ends in a silent e. Drop it before you add ing: {w}.', ee: '“{a}” ends in ee. You hear that sound, so both letters stay: {w}.', y: 'The y of “{a}” stays when you add ing: {w}.', ie: 'The ie of “{a}” changes to y before ing: {w}.' } },
      y: { naam: 'y at the end', tip: 'Look at the base word, “{a}”. Is there a vowel or a consonant just before the y?', regel: { i: 'There is a consonant before the y in “{a}”, so the y changes to i: {w}.', y: 'There is a vowel before the y in “{a}”, so the y stays: {w}.' } },
      le: { naam: 'le, el, or al', keuze: 'le el al', tip: 'These endings sound almost the same. Which word have you seen before?', regel: { le: '{W} ends in le. That is the most common spelling for this sound.', anders: '{W} ends in {g}. Fewer words do that, so this is one to remember.' } },
      bez: { naam: '’s, s’, or s', keuze: '’s s’ s', lijkt: 1, tip: 'Does something belong to someone here? If so, is it one owner or more?', regel: { '’s': 'Something belongs to one {a}, so you add ’s: {w}.', 's’': 'It belongs to more than one {a}. The s is already there, so only an apostrophe follows: {w}.', s: 'Nothing belongs to anyone here. There is just more than one {a}, so no apostrophe: {w}.', onreg: '“{a}” already means more than one, without an s. Then you add ’s: {w}.' } },
      gr: { naam: 'words from Greek', tip: 'Many words from Greek have ph where you hear f, and ch where you hear k.', regel: '{W} comes from Greek. The {a} sound is spelled {g} here.' },
      or: { naam: 'color and center', lijkt: 1, tip: 'This is a word to remember. How is it spelled in the books you read?', regel: { us: 'In American English you write {g} here: {w}.', uk: 'In British English you write {g} here: {w}.', verb: 'In British English the verb has an s: {w}. The noun has a c: practice.' } },
      tion: { naam: 'tion, sion, or cian', keuze: 'tion sion cian', tip: { ssion: 'You hear sh, but this is not the most common spelling. How have you seen it in books?', anders: 'Is it someone with a job? Then think of cian. If not, do you hear sh or zh?' }, regel: { tion: 'You hear sh here. The most common spelling is tion: {w}.', sion: 'You hear zh here, as in treasure. Then the ending is sion: {w}.', cian: 'It is someone’s job. These words often end in cian: {w}.', ssion: '{W} is spelled with ssion, like mission. That is a word to remember.' } },
      able: { naam: 'able or ible', keuze: 'able ible', tip: 'Take the ending off. Is there still a whole word left?', regel: { able: '“{a}” is a whole word. Then the ending is usually able: {w}.', ible: 'Without the ending, there is no whole word left. Then it is often ible: {w}.' } },
      voor: { naam: 'in, im, ir, or il', keuze: 'in im ir il', tip: 'This little word part means not. Look at the letter that comes right after it.', regel: { in: 'This word part means not. Before most letters it is in: {w}.', im: 'This word part means not. Before m and p, in changes to im: {w}.', ir: 'This word part means not. Before r, in changes to ir: {w}.', il: 'This word part means not. Before l, in changes to il: {w}.' } },
      moei: { naam: 'tricky words', tip: 'Do you see two parts in the word? If not, which spelling looks right to you?', regel: { deel: '{W} is made of {a} and {b}, and every letter stays.', woord: '{W} has {a}. That is a word to remember.' } }
    },
    niveau: [
      { e: `Fox flies a red k[ite] over the lake.|it|i|lang
Bear bakes a c[ake] as big as a wheel.|ak|a|lang
Snail finally won a g[ame] of tag.|am|a|lang
Mole dug a h[ole] under the stage.|ol|o|lang
Owl wears a c[ape] that reaches the floor.|ap|a|lang
Mole likes to h[ide] in a teapot.|id|i|lang
Duck dropped an ice c[ube] in his tea.|ub|u|lang
Frog tied up the boat with a r[ope].|op|o|lang
Five ants share one ripe pl[um].|ume|u|kort
Rabbit fixed the torn map with t[ape].|ap|a|lang
Hedgehog can h[op] over a puddle.|ope|o|kort
The wind blew the c[ap] off Frog’s head.|ape|a|kort
The bats w[ake] up when it gets dark.|ak|a|lang
Turtle rides his b[ike] down the hill.|ik|i|lang
Bee drew a straight l[ine] on the map.|in|i|lang
Badger closed the bag with a p[in].|ine|i|kort
A wh[ale] swam past the old mill.|al|a|lang
The goat ate n[ine] pancakes.|in|i|lang
Skunk h[id] behind the big oak.|ide|i|kort
The kitten r[an] after a leaf.|ane|a|kort
The deer have a new front g[ate].|at|a|lang
Raccoon r[ode] to town on a pony.|od|o|lang`,
      ck: `The du[ck] carries a tiny umbrella.
Fox is wearing just one so[ck].
Goat left his ba[ck]pack on the bus.
Bear drinks warm mil[k] before bed.
The new clo[ck] is ten minutes slow.
Owl reads a boo[k] to the chicks.
A ro[ck] rolled onto the path.
The mice took a loo[k] inside the cave.
Someone painted one bri[ck] pink.
Rabbit had good lu[ck] at the fair.
A par[k] bench is missing.
Three chi[ck]s slept until noon.
Skunk stirs the soup with a sti[ck].
The old boat has a small lea[k].
There is a for[k] in the road.
Hedgehog ate a sta[ck] of pancakes.`,
      ai: `The tr[ai]n stopped for a family of ducks.
More r[ai]n fell on the picnic today.
The otters pl[ay] tag in the river.
A sn[ai]l won the slow race.
Bunny found a n[ai]l on the path.
The bees m[ay] visit the rose garden.
Fox hid his t[ai]l under his coat.
It was a windy d[ay] at the pond.
Mouse knows the w[ay] to the cheese.
“Wet p[ai]nt,” says the sign on the bench.
The goats st[ay] up late on Fridays.
Bear had to w[ai]t two hours for honey.
A tr[ay] of muffins is missing.
Donkey pulls the m[ai]l cart uphill.
Twenty ants formed a ch[ai]n.
Crow will p[ay] for the broken cup.
A str[ay] sock is looking for its owner.`,
      ee: `The bats sl[ee]p in a striped tent.
Frog can r[ea]d the whole menu.
Three sh[ee]p share one scarf.
A gr[ee]n door appeared in the oak.
The mice make t[ea] for the neighbors.
Fox cl[ea]ned his den at last.
Every bird in the tr[ee] is yawning.
Bear had a strange dr[ea]m about soup.
The river is very d[ee]p this spring.
Rabbit planted a row of b[ea]ns.
Crow found a key in the str[ee]t.
Mole cannot r[ea]ch the top shelf.
The ants never skip a m[ea]l.
The queen b[ee] opened the fair.
Parrots can sp[ea]k very clearly.` },
      { dub: `Rabbit is ho[pp]ing over the stream.|p|hop;p|dubbel
Owl is ho[p]ing it will snow.|pp|hope;p|e
Frog is swi[mm]ing with a snorkel.|m|swim;m|dubbel
Bear is ba[k]ing twelve pies.|kk|bake;k|e
The pigs are di[gg]ing for treasure.|g|dig;g|dubbel
Fox stopped ru[nn]ing to smell a rose.|n|run;n|dubbel
Raccoon is wa[v]ing at the train.|vv|wave;v|e
Deer is pla[nn]ing a surprise party.|n|plan;n|dubbel
Mole is clea[n]ing his glasses.|nn|clean;n|twee
Skunk sli[pp]ed on a banana peel.|p|slip;p|dubbel
Beaver is ska[t]ing on the pond.|tt|skate;t|e
The ducks are si[tt]ing on the roof.|t|sit;t|dubbel
Crow is wri[t]ing a long letter.|tt|write;t|e
Hedgehog is wra[pp]ing a present.|p|wrap;p|dubbel
It is rai[n]ing on the parade.|nn|rain;n|twee
Turtle sto[pp]ed for a nap.|p|stop;p|dubbel
The ants are mo[v]ing to a bigger hill.|vv|move;v|e
Goat is hel[p]ing at the bakery.|pp|help;p|twee
The cat is ge[tt]ing sleepy.|t|get;t|dubbel
Squirrel dro[pp]ed her map in the river.|p|drop;p|dubbel
The bus is lea[v]ing without Snail.|vv|leave;v|e
Badger cli[pp]ed the hedge into a swan.|p|clip;p|dubbel
Bee is hu[mm]ing a new song.|m|hum;m|dubbel
Fox is coo[k]ing soup for the choir.|kk|cook;k|twee`,
      pl: `The fox[es] opened a hat shop.||fox;x
Two bus[es] got stuck in the mud.||bus;s
All the sandwich[es] were gone by noon.||sandwich;ch
The frog[s] sang until midnight.||frog
Owl glued the broken dish[es].||dish;sh
The box[es] are full of old letters.||box;x
Bear is wearing three hat[s] at once.||hat
Crow owns ten watch[es] and no clock.||watch;ch
The bench[es] by the lake are new.||bench;ch
Two old map[s] were found in a tree.||map
The duck[s] are learning to dance.||duck
Goat ate all the paintbrush[es].||paintbrush;sh
Swimming class[es] start on Monday.||class;s
The tent[s] look like mushrooms.||tent
The peach[es] are ripe at last.||peach;ch
The old well grants three wish[es].||wish;sh
Moles dig tunnel[s] under the school.||tunnel
Six kitten[s] ride in one basket.||kitten`,
      oi: `Crow found a gold c[oi]n in his shoe.
The b[oy] on the hill feeds the ducks.
The water is about to b[oi]l.
Bear got a t[oy] boat for his birthday.
Who is making that n[oi]se?
Plant the seeds in soft s[oi]l.
The foxes enj[oy] a good puzzle.
Frog shouted with j[oy].
Owl p[oi]nted at the full moon.`,
      ou: `A brown c[ow] is blocking the road.
The m[ou]se lives above the bakery.
A strange s[ou]nd woke the forest.
The cl[ow]n lost his left shoe.
Dark cl[ou]ds hang over the valley.
The t[ow]n band needs a drummer.
Mole dug his way [ou]t of the cellar.
The king lost his cr[ow]n at the lake.
Walk ar[ou]nd the pond, not through it.
A big br[ow]n bear is on the bus.`,
      ed: `The bear jump[ed] over the tiny fence.|t d|a t
Fox knock[ed] on the wrong door.|t d|a t
The frogs play[ed] cards all day.|d t|a d
Goat want[ed] a second dessert.|id it|id
Owl look[ed] at the stars.|t d|a t
It snow[ed] in the middle of May.|d t|a d
The ducks walk[ed] to school.|t d|a t
Beaver paint[ed] the bridge purple.|id it|id
Rain fill[ed] the old boat.|d t|a d
Skunk ask[ed] for more perfume.|t d|a t
Mouse pack[ed] a map and a snack.|t d|a t` },
      { homo: `The gulls live by the s[ea].|ee|a lot of salt water
Owl can s[ee] in the dark.|ea|to notice with your eyes
Fox will m[ee]t his cousin at noon.|ea|to come together
“Come over h[ere]!” calls Turtle.|ear|in this place
Did you h[ear] the new song?|ere|to notice a sound
Rabbit ate the [wh]ole pie.|h|all of it
There is a [h]ole in the boat.|wh|an opening
The [kn]ight lost his horse.|n|a soldier in armor
The stars come out at [n]ight.|kn|the time when it is dark
Bear [won] the pie contest.|one|came first
Only [one] muffin is left.|won|the number 1
The fair lasts a whole w[ee]k.|ea|seven days
Mouse is too w[ea]k to lift the cheese.|ee|not strong
A d[eer] ate all the tulips.|ear|a forest animal
“D[ear] Owl,” the letter begins.|eer|a kind way to greet someone
The wind bl[ew] all the hats away.|ue|pushed with air
The new bridge is bl[ue].|ew|a color
Monkey hangs by her t[ail].|ale|the part that a dog wags
Grandpa Toad told a long t[ale].|ail|a story
Fox r[ode] his bike to the mill.|oad|went by bike
The r[oad] to the lake is closed.|ode|a street
Someone lost a p[air] of boots.|ear|two that belong together
The ripest p[ear] fell on Badger.|air|a fruit
Skunk wants a p[iece] of cake.|eace|a part of something
Owl loves p[eace] and quiet.|iece|no fighting or fuss
Bear is walking [to] the lake.|too two|in the direction of
Hedgehog is hungry [too].|to two|also||too:also
The soup is [too] hot to eat.|to two|more than you want||too:hot
[Two] frogs share a single umbrella.|To Too|the number 2`,
      stil: `The [kn]ot in the rope is too tight.|n|k
Crow can [wr]ite with his left foot.|r|w
The la[mb] is wearing a green scarf.|m|b
Owl [kn]ows every star by name.|n|k
Goat can cli[mb] the steepest hill.|m|b
Put the [kn]ife next to the fork.|n|k
Frog hurt his [kn]ee in the race.|n|k
Bear took the [wr]ong umbrella home.|r|w
The boat sails to the i[sl]and.|l|s
There is not one cru[mb] left.|m|b
A [gn]ome is sitting by the pond.|n|g
Who can an[sw]er the riddle?|s|w
The cas[tl]e has a leaky roof.|l|t
Badger painted his thu[mb] by accident.|m|b
Use a co[mb] for your whiskers.|m|b
Fox will [wr]ap the presents tonight.|r|w
Rabbit ate ha[lf] the carrot cake.|f|l
The parrots ta[lk] all day long.|k|l`,
      tch: `Fox tried to ca[tch] a snowflake.
Goat needs a pa[tch] on his jacket.
The kittens scra[tch] the old chair.
Owl looked at her new wa[tch].
The ki[tch]en smells like cinnamon.
Mouse is sitting on a bran[ch].
The tea[ch]er is a wise old toad.
Raccoon ate far too mu[ch] pie.|||woord
A ri[ch] crow bought the old mill.|||woord
A pea[ch] rolled down the hill.
Bear had lun[ch] under the bridge.
The eggs will ha[tch] any day now.
Who touched the light swi[tch]?
The goats mar[ch] in the parade.`,
      dge: `The bri[dge] creaks when Bear dances.
Mole lives at the e[dge] of town.
A lar[ge] puddle blocks the path.
Squirrel hid her fu[dge] in a boot.
Someone tore a pa[ge] out of the book.
The ju[dge] of the contest fell asleep.
The sta[ge] is made of twigs.
Porcupine trimmed the he[dge].
The oran[ge] hat belongs to Duck.
Otter won a ba[dge] for swimming.` },
      { apo: `The bird sings in it[s] nest.|’s|it is|lang|its:nest
Owl says it[’s] going to rain.|s|it is|kort|it’s:rain
The bear licked it[s] paw.|’s|it is|lang|its:paw
Hurry, it[’s] almost time to go!|s|it is|kort|it’s:time
The tree dropped all it[s] leaves.|’s|it is|lang|its:leaves
We think it[’s] a message from Mole.|s|it is|kort|it’s:message
Is this you[r] scarf, Fox?|’re|you are|lang|your:scarf
Frog says you[’re] the best singer.|r|you are|kort|you’re:singer
Please bring you[r] own spoon.|’re|you are|lang|your:spoon
Come in, you[’re] just in time!|r|you are|kort|you’re:time
The otters lost the[ir] raft.|y’re re|they are|lang|their:raft
I think the[y’re] hiding in the barn.|ir re|they are|kort|they’re:barn
The moles cleaned the[ir] tunnels.|y’re re|they are|lang|their:tunnels
Listen, the[y’re] playing our song!|ir re|they are|kort|they’re:song
Mouse can see who[’s] at the door.|se|who is|kort|who’s:door
Nobody knows who[se] boot this is.|’s|who is|lang|whose:boot
Guess who[’s] coming to dinner.|se|who is|kort|who’s:dinner
The fox who[se] hat blew off is sad.|’s|who is|lang|whose:hat`,
      ie: `The th[ie]f took all the cheese.
Owl is the ch[ie]f of the night watch.
The cows are asleep in the f[ie]ld.
Fox ate a p[ie]ce of blueberry pie.
Bear bumped his head on the c[ei]ling.|||cei
Badger asked for a rec[ei]pt.|||cei
Did you rec[ei]ve my postcard?|||cei
The sl[ei]gh got stuck on the hill.|||ay
The ants are carrying [ei]ght crumbs.|||ay
My n[ei]ghbor is a noisy woodpecker.|||ay
How much does a pumpkin w[ei]gh?|||ay
The storm was br[ie]f but loud.
Rabbit could not bel[ie]ve his ears.
The knight polished his sh[ie]ld.
A w[ei]rd light shone in the mill.|||woord
My fr[ie]nd the toad tells good jokes.|||woord
The r[ei]ndeer missed the last bus.|||ay
Otter tried to s[ei]ze the rope.|||woord
Nobody knows the h[ei]ght of the hill.|||woord
Crow collects for[ei]gn stamps.|||woord
What a rel[ie]f, the bridge held!`,
      ing: `The moose is danc[ing] on the ice.|eing|dance|weg
Goat is invit[ing] the whole valley.|eing|invite|weg
The wind is chang[ing] direction.|eing|change|weg
The twins are finally agr[eeing].|eing eying|agree|ee
Skunk is arriv[ing] by balloon.|eing|arrive|weg
The cat is l[ying] in the sink.|ieing iing|lie|ie
The ants are carr[ying] a melon.|ing iing|carry|y
The kite is fl[ying] very high.|ing iing|fly|y
Beaver keeps tr[ying] new recipes.|ing iing|try|y
Rabbit is t[ying] his shoelaces.|ieing iing|tie|ie
Seal is div[ing] for shells.|eing|dive|weg
Fox is clos[ing] all the windows.|eing|close|weg`,
      y: `The pupp[ies] chew on the newspaper.|ys yes|puppy|i
Three monke[ys] stole the bananas.|ies yes|monkey|y
The firefl[ies] lead the parade.|ys yes|firefly|i
Mole has lost his ke[ys] again.|ies yes|key|y
The hedgehog bab[ies] are yawning.|ys yes|baby|i
Old trees know many stor[ies].|ys yes|story|i
Snail needs two da[ys] to get home.|ies yes|day|y
Crow cop[ies] every joke.|ys yes|copy|i
The valle[ys] are full of fog.|ies yes|valley|y
The cherr[ies] are for everyone.|ys yes|cherry|i
Duck carr[ied] the lantern home.|yed ed|carry|i
Fox enjo[yed] the concert.|ied id|enjoy|y
The turke[ys] are running late.|ies yes|turkey|y
Toad is the happ[iest] singer in town.|yest est|happy|i`,
      le: `A purp[le] cloud hangs over the mill.
The cam[el] is visiting the forest.
Each anim[al] gets one balloon.
Bear hung the kett[le] over the fire.
Who turned off the tunn[el] lights?
The loc[al] band plays on Sunday.
The app[le] tree has a swing now.
A squirr[el] is the new mayor.
Fox won a gold med[al] for napping.
The litt[le] train is running again.
The hospit[al] for toys is open.` },
      { bez: `One bear[’s] hat landed in the soup.||bear
The ten bee[s’] queen wears a crown.||bee
One teacher[’s] whistle was found today.||teacher
Five duck[s] crossed the road.||duck
The three pig[s’] house is for sale.||pig
One snail[’s] trail spells a word.||snail
Those two cat[s’] basket is too small.||cat
The owl[s] meet at midnight.||owl
One goat[’s] bell is ringing.||goat
The children[’s] choir sings at six.||children|onreg
The mice[’s] kitchen is tiny.||mice|onreg
Two turtle[s] raced for an hour.||turtle
The moon[’s] light fell on the pond.||moon
The six ant[s’] picnic was a success.||ant
That frog[’s] voice is very loud.||frog
Those rabbit[s’] garden is full of weeds.||rabbit
Ten mole[s] are digging a tunnel.||mole
One king[’s] crown fell in the pond.||king
These squirrel[s’] tree is the tallest.||squirrel
Hedgehog collects old stamp[s].||stamp
One bird[’s] nest has a skylight.||bird`,
      homo: `Look over th[ere]! A shooting star!|eir|in that place
The br[ake] on the wagon is broken.|eak|something that makes you stop
Beaver needs a short br[eak].|ake|a rest
Fox waded thr[ough] the puddle.|ew|in one side and out the other
Owl thr[ew] the ball to Mole.|ough|tossed
The dress is pl[ain] but pretty.|ane|simple
The old st[air]s creak at night.|are|steps
It is rude to st[are] at an owl.|air|to look for a long time
Goat has a gray h[air] in his beard.|are|a thin thread on your skin
A h[are] is faster than a turtle.|air|an animal like a rabbit
Bad w[ea]ther ruined the picnic.|he|rain, wind, or sun
Ask Owl w[he]ther the shop is open.|ea|if
Rabbit needs fl[our] to bake bread.|ower|a powder made from wheat
Put one fl[ower] in the vase.|our|a blossom
Hang the news on the b[oar]d.|ore|a flat piece of wood
Raccoon was b[ore]d on Sunday.|oar|with nothing fun to do
The boat has a torn s[ail].|ale|cloth that catches the wind
The old mill is for s[ale].|ail|something you can buy
We have to w[ait] for the next train.|eight|to stay until it is time
The w[eight] of a snail is tiny.|ait|how heavy something is
W[hich] path leads to the mill?|itch|what one out of a few
Owl read the letter al[oud].|lowed|so that others can hear it
Skating is al[lowed] on the pond.|oud|okay to do`,
      gr: `The ele[ph]ant does not fit in the bus.|f ff|f
A dol[ph]in waved at the ferry.|f ff|f
Hang the [ph]oto above the fireplace.|f ff|f
The goats sing in the s[ch]ool choir.|k c|k
Shout, and the e[ch]o will answer.|k c|k
The ship dropped its an[ch]or.|k c|k
Crow knows the al[ph]abet backward.|f ff|f
A tele[ph]one is ringing in the oak.|f ff|f
Bear’s stoma[ch] is full of honey.|k ck|k
Owl spoke into the micro[ph]one.|f ff|f
The [ch]orus came in too early.|k c|k
The main [ch]aracter is a brave snail.|k c|k
Toad won a tro[ph]y for jumping.|f ff|f
The gra[ph] shows who ate the most pie.|f ff|f`,
      or: `What col[or] is the new bridge?|our er||us
Berry pie is Bear’s fav[or]ite.|our er||us
My neighb[or] plays the tuba at night.|our er||us
The boats are waiting in the harb[or].|our er||us
The fountain is in the cent[er] of town.|re ar||us
The puppet theat[er] opens tonight.|re or||us
Snail trave[l]ed for nine days.|ll||us
The picnic was cance[l]ed.|ll||us` },
      { tion: `The train sta[tion] has a new roof.
A magi[cian] made the moon disappear.
The explo[sion] was only popcorn.
Please read the direc[tion]s first.
Fox made a wise deci[sion].
The musi[cian]s play on wooden spoons.
The celebra[tion] lasted three days.
Owl got a very good educa[tion].
The old televi[sion] only shows snow.
An electri[cian] fixed the fireflies.
Pay atten[tion] to the wet paint!
The colli[sion] of two snails was slow.
The opti[cian] sells glasses to moles.
Our collec[tion] of hats is growing.
Owl gave us permi[ssion] to stay up.|tion sion||ssion
Toad had a puzzled expre[ssion].|tion sion||ssion
Imagina[tion] helps on rainy days.
What is the solu[tion] to the riddle?`,
      able: `The new chair is very comfort[able].||comfort
It is imposs[ible] to count the stars.
The ink turned invis[ible] overnight.
Is this old soup still drink[able]?||drink
The cave is full of horr[ible] smells.
The end of the story is predict[able].||predict
What an incred[ible] jump by Frog!
Goat thinks that paper is ed[ible].
These muddy boots are wash[able].||wash
It was a remark[able] year for plums.||remark
The prices at the mill are reason[able].||reason
The thunder made a terr[ible] noise.
Fox is wearing a fashion[able] scarf.||fashion
Is it poss[ible] to surprise an owl?
The tower is barely vis[ible] in the fog.
The cricket concert was enjoy[able].||enjoy
Careful, those cups are break[able]!||break`,
      voor: `It is [im]possible to hurry a snail.
The toads were [im]patient to sing.
The [ir]regular steps are hard to climb.
Drawing on the bridge is [il]legal.
The answer on page two is [in]correct.
Without the lake, the map is [in]complete.
Crow’s handwriting is [il]legible.
The cake was [im]perfect but delicious.
Two of the clues are [ir]relevant.
The door in the tree is almost [in]visible.
It is [im]polite to eat the whole pie.
Owl finds that plan [il]logical.
An [in]active volcano is a fine hill.`,
      moei: `Did Fox mi[ss]pell the sign again?|s|mis;spell|deel
All the pies have di[s]appeared.|ss|dis;appeared|deel
It is u[nn]ecessary to shout at owls.|n|un;necessary|deel
The boo[kk]eeper counts the acorns.|k|book;keeper|deel
Snail was di[s]appointed by the rain.|ss|dis;appointed|deel
A helmet is nece[ss]ary on the slide.|s|one c and double s|woord
The parade starts tomo[rr]ow.|r|one m and double r|woord
We reco[mm]end the mushroom soup.|m|one c and double m|woord
The party was a great su[cc]ess.|c|double c and double s|woord
Write your a[dd]ress on the box.|d|double d and double s|woord
Skunk felt very emba[rr]assed.|r|double r and double s|woord
The begi[nn]ing of the book is funny.|n|one g and double n|woord
The inn has a[cc]ommodations for bears.|c|double c and double m|woord
Mole is a profe[ss]ional digger.|s|one f and double s|woord
It was an o[cc]asion for new hats.|c|double c and one s|woord
Can you spot the di[ff]erence?|f|a double f|woord
Come home i[mm]ediately, Duckling.|m|double m and one d|woord` }
    ]
  }
};
