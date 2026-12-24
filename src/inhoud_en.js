// American English. The shape of every part is explained in tools/INHOUD.md; check with: node tools/taalcheck.mjs en-US
INHOUD['en-US'] = {
  reken: { plus: 'plus', min: 'minus', keer: 'times', deel: 'divided by', deelteken: '÷', komma: '.', duizend: ',', procent: 'percent' },
  klok: { t: { 0: '{u} o’clock', 5: '5 past {u}', 10: '10 past {u}', 15: 'quarter past {u}', 20: '20 past {u}', 25: '25 past {u}', 30: 'half past {u}', 35: '25 to {n}', 40: '20 to {n}', 45: 'quarter to {n}', 50: '10 to {n}', 55: '5 to {n}' }, een: {},
    dag: [[0, '{t} at night'], [6, '{t} in the morning'], [12, '{t} in the afternoon'], [18, '{t} in the evening']], digi: '{u}:{mm}', digidag: '{u}:{mm} {ap}', ap: ['a.m.', 'p.m.'] },
  geld: { teken: '$', voor: true, spatie: false, heel: ['dollar', 'dollars'], cent: ['cent', 'cents'], en: 'and',
    stuk: { 5: ['munt', '5', '#aeb4b8', '#d9dde0'], 10: ['munt', '10', '#aeb4b8', '#d9dde0'], 25: ['munt', '25', '#aeb4b8', '#d9dde0'], 100: ['biljet', '1', '#b9c9b0'], 500: ['biljet', '5', '#c3b6cf'], 1000: ['biljet', '10', '#e2b98f'], 2000: ['biljet', '20', '#a9cfae'] }, betaal: [500, 1000, 2000],
    prijs: { appel: [50, 150], peer: [50, 150], wortel: [30, 150], ijs: [200, 500], ballon: [100, 300], bloem: [200, 600], bal: [300, 1200], sok: [400, 900], pet: [700, 1800], boot: [900, 1800] },
    niveau: [{ st: 100, max: 1800, g: [100, 500, 1000] }, { st: 25, max: 1500, g: [25, 100, 500, 1000] }, { st: 5, max: 1800, g: [5, 10, 25, 100, 500, 1000] }, { st: 100, max: 500, g: [100, 500] }, { st: 100, max: 1000, g: [100, 500, 1000] }, { st: 100, max: 900, g: [100, 500, 1000] }] },
  maat: { tien: [['m', 'cm', 100, ['meter', 'meters'], ['centimeter', 'centimeters']], ['l', 'ml', 1000, ['liter', 'liters'], ['milliliter', 'milliliters']]], stap: [['ft', 'in', 12, ['foot', 'feet'], ['inch', 'inches']], ['yd', 'ft', 3, ['yard', 'yards'], ['foot', 'feet']], ['lb', 'oz', 16, ['pound', 'pounds'], ['ounce', 'ounces']]] },
  kleur: { bubbel: ['red', 'yellow', 'blue', 'green', 'purple'], blok: ['red', 'blue', 'green', 'purple', 'orange'], vorm: ['bubbles', 'circles', 'stars', 'squares', 'triangles', 'hearts'], alleen: 'Pop only the {k} {v}!', nu: 'Now the {k} {v}!', kort: 'Pop the {k} {v}' },
  letters: { vul: 'eeeeeeeeaaaaaaiiiiioooootttttnnnnnsssssrrrrrlllldddhhhuuucccmmppggbbffwwyyvk', erbij: 'aeiolmnprstdbg', klank: 'a e i o u ee oo ai ea sh ch th b d g l m n p r s t', groep: 'sh ch th ck ng ee oo ai ea ay oa ow ou ir er ar', een: '', zelfde: 'c/k', jong: 'aiomstbe', cadeau: 'et' }
};
