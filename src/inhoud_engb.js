// British English: only what is different from American English. See tools/INHOUD.md; check with: node tools/taalcheck.mjs en-GB
INHOUD['en-GB'] = {
  // American word>British word, for every whole word that is taken over
  anders: 'color>colour colors>colours colored>coloured colorful>colourful gray>grey favorite>favourite neighbor>neighbour neighbors>neighbours center>centre theater>theatre jewelry>jewellery pajamas>pyjamas mom>mum moms>mums math>maths airplane>aeroplane',
  klok: { t: { 0: '{u} o’clock', 5: '5 past {u}', 10: '10 past {u}', 15: 'quarter past {u}', 20: '20 past {u}', 25: '25 past {u}', 30: 'half past {u}', 35: '25 to {n}', 40: '20 to {n}', 45: 'quarter to {n}', 50: '10 to {n}', 55: '5 to {n}' }, een: {},
    dag: [[0, '{t} at night'], [6, '{t} in the morning'], [12, '{t} in the afternoon'], [18, '{t} in the evening']], digi: '{u}:{mm}', digidag: '{HH}:{mm}', ap: [] },
  geld: { teken: '£', voor: true, spatie: false, heel: ['pound', 'pounds'], cent: ['penny', 'pence'], en: 'and',
    stuk: { 5: ['munt', '5', '#aeb4b8', '#d9dde0'], 10: ['munt', '10', '#aeb4b8', '#d9dde0'], 20: ['munt', '20', '#aeb4b8', '#d9dde0'], 50: ['munt', '50', '#aeb4b8', '#d9dde0'], 100: ['munt', '1', '#e0b84e', '#d9dde0'], 200: ['munt', '2', '#e0b84e', '#d9dde0'], 500: ['biljet', '5', '#8fc9c4'], 1000: ['biljet', '10', '#eab277'], 2000: ['biljet', '20', '#b7a2d0'] }, betaal: [500, 1000, 2000],
    prijs: { appel: [30, 150], peer: [30, 150], wortel: [30, 150], ijs: [150, 400], ballon: [100, 300], bloem: [200, 600], bal: [300, 1200], sok: [400, 900], pet: [700, 1800], boot: [900, 1800] },
    niveau: [{ st: 100, max: 1800, g: [100, 200, 500, 1000] }, { st: 10, max: 1500, g: [10, 20, 50, 100, 200, 500, 1000] }, { st: 5, max: 1800, g: [5, 10, 20, 50, 100, 200, 500, 1000] }, { st: 100, max: 500, g: [100, 200, 500] }, { st: 100, max: 1000, g: [100, 200, 500, 1000] }, { st: 100, max: 900, g: [100, 200, 500, 1000] }] },
  maat: { tien: [['m', 'cm', 100, ['metre', 'metres'], ['centimetre', 'centimetres']], ['km', 'm', 1000, ['kilometre', 'kilometres'], ['metre', 'metres']], ['kg', 'g', 1000, ['kilogram', 'kilograms'], ['gram', 'grams']], ['l', 'ml', 1000, ['litre', 'litres'], ['millilitre', 'millilitres']]], stap: [] }
};
