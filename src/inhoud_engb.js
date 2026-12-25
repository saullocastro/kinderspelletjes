// British English: only what is different from American English. See tools/INHOUD.md; check with: node tools/taalcheck.mjs en-GB
INHOUD['en-GB'] = {
  // American word>British word, for every whole word that is taken over. In the forest news, animals that live in Britain take the place of some American ones
  anders: 'color>colour turtles>tortoises colors>colours colored>coloured colorful>colourful coloring>colouring gray>grey favorite>favourite neighbor>neighbour neighbors>neighbours center>centre theater>theatre jewelry>jewellery pajamas>pyjamas mom>mum moms>mums math>maths airplane>aeroplane airplanes>aeroplanes armor>armour harbor>harbour traveled>travelled traveler>traveller travelers>travellers mustache>moustache cookie>biscuit cookies>biscuits ladybug>ladybird turtle>tortoise movie>film sick>ill toward>towards backward>backwards grandpa>grandad raccoon>stoat skunk>weasel moose>stag porcupine>pheasant pinecone>conker percents>percentages meter>metre meters>metres centimeters>centimetres parentheses>brackets baggage>luggage practiced>practised fourths>quarters dollar>pound dollars>pounds cents>pence chestnut>conker chestnuts>conkers mail>post vacation>holiday midair>mid-air licenses>licences bills>notes smart>clever',
  reken: { procent: 'per cent' },
  spel: { 'Opruimen': 'Tidy-up time', 'Kleuren': 'Colouring', 'Sommen': 'Sums', 'Klokkijken': 'Telling the time', 'Winkeltje': 'Little shop', 'Woordzoeker': 'Wordsearch', 'Dammen': 'Draughts', 'Hersenkrakers': 'Brain-teasers', 'Wat is er anders?': 'What has changed?', 'Boter-kaas-en-eieren': 'Noughts and crosses', 'Kaartjes': 'Flashcards', 'Kastanjeboom': 'Conker tree', 'Aankleden': 'Dressing up' },
  plaat: { paddenstoel: 'toadstool', schildpad: 'tortoise', lieveheersbeestje: 'ladybird', koekje: 'biscuit', donut: 'doughnut', vliegtuig: 'aeroplane', brandweerauto: 'fire engine', klomp: 'clog' },
  achter: { zee: 'sea', ruimte: 'space' },
  kleding: { muts: 'bobble hat', snor: 'moustache', das: 'tie', ijsje: 'ice cream', punthoed: 'wizard’s hat' },
  japans: { 'een paddenstoel': 'a toadstool', 'een zeilboot': 'a sailing boat', 'een ijsje': 'an ice cream' },
  louis: { ijs: 'He wants to go to the ice cream stall.', vliegtuigen: 'He wants to watch the planes.', bagage: 'He wants to go to the luggage belt.', hond: 'He wants to stroke the little dog.' },
  muziek: { 'Impromptu in Ges': 'Impromptu in G flat major', 'Polonaise in cis': 'Polonaise in C sharp minor', 'Nocturne in bes': 'Nocturne in B flat minor', 'Nocturne in Es': 'Nocturne in E flat major', 'Nocturne in Fis': 'Nocturne in F sharp major', 'Nocturne in Des': 'Nocturne in D flat major', 'Wals in cis': 'Waltz in C sharp minor', 'Mazurka in Bes': 'Mazurka in B flat major', 'Wals in As': 'Waltz in A flat major' },
  klok: { t: { 0: '{u} o’clock', 5: '5 past {u}', 10: '10 past {u}', 15: 'quarter past {u}', 20: '20 past {u}', 25: '25 past {u}', 30: 'half past {u}', 35: '25 to {n}', 40: '20 to {n}', 45: 'quarter to {n}', 50: '10 to {n}', 55: '5 to {n}' }, een: {},
    dag: [[0, '{t} at night'], [1, '{t} in the morning'], [12, '{t} in the afternoon'], [18, '{t} in the evening'], [21, '{t} at night']], vast: { '0:00': 'midnight', '12:00': 'noon' }, digi: '{u}:{mm}', digidag: '{HH}:{mm}', ap: [] },
  geld: { teken: '£', voor: true, spatie: false, heel: ['pound', 'pounds'], cent: ['penny', 'pence'], en: 'and',
    stuk: { 5: ['munt', '5', '#aeb4b8', '#d9dde0'], 10: ['munt', '10', '#aeb4b8', '#d9dde0'], 20: ['munt', '20', '#aeb4b8', '#d9dde0', 7], 50: ['munt', '50', '#aeb4b8', '#d9dde0', 7], 100: ['munt', '1', '#e0b84e', '#d9dde0'], 200: ['munt', '2', '#e0b84e', '#d9dde0'], 500: ['biljet', '5', '#8fc9c4'], 1000: ['biljet', '10', '#eab277'], 2000: ['biljet', '20', '#b7a2d0'] }, betaal: [500, 1000, 2000],
    prijs: { appel: [30, 150], peer: [30, 150], wortel: [30, 150], ijs: [150, 400], ballon: [100, 300], bloem: [200, 600], bal: [300, 1200], sok: [400, 900], pet: [700, 1800], boot: [900, 1800] },
    niveau: [{ st: 100, max: 1800, g: [100, 200, 500, 1000] }, { st: 10, max: 1500, g: [10, 20, 50, 100, 200, 500, 1000] }, { st: 5, max: 1800, g: [5, 10, 20, 50, 100, 200, 500, 1000] }, { st: 100, max: 500, g: [100, 200, 500] }, { st: 100, max: 1000, g: [100, 200, 500, 1000] }, { st: 100, max: 900, g: [100, 200, 500, 1000] }] },
  maat: { tien: [['m', 'cm', 100, ['metre', 'metres'], ['centimetre', 'centimetres']], ['km', 'm', 1000, ['kilometre', 'kilometres'], ['metre', 'metres']], ['kg', 'g', 1000, ['kilogram', 'kilograms'], ['gram', 'grams']], ['l', 'ml', 1000, ['litre', 'litres'], ['millilitre', 'millilitres']]], stap: [] },
  soort: {
    'dieren': { naam: 'animals', noem: 'Name {n} <em>animals</em> starting with {l}', hoort: 'Does {w} belong with animals?',
      w: `aardvark adder albatross alligator alpaca anaconda angelfish ant anteater antelope ape armadillo baboon badger barn_owl barracuda bat beagle bear beaver bee beetle beluga bird bison blackbird black_widow blue_jay blue_whale boa bobcat budgerigar budgie buffalo bull bulldog bullfrog bumblebee butterfly buzzard calf camel canary cardinal caribou carp cat caterpillar catfish centipede chameleon cheetah chick chickadee chicken chimpanzee chinchilla chipmunk clam clownfish cobra cockatoo cockerel cockroach cod condor coral corgi cow coyote crab crane crane_fly crayfish cricket crocodile crow cub cuckoo dalmatian deer dingo dinosaur dodo dog dolphin donkey dormouse dove dragonfly dromedary duck duckling eagle earthworm earwig eel egret elephant elk emu falcon fawn ferret finch firefly fish flamingo flea fly foal fox frog gazelle gecko gerbil gibbon giraffe gnat gnu goat goldfinch goldfish goose gopher gorilla grasshopper greyhound grizzly_bear groundhog guinea_fowl guinea_pig gull guppy hamster hare hawk hedgehog hedge_sparrow hen heron herring hippo hippopotamus hornet horse hummingbird humpback_whale hyena ibis iguana impala inchworm insect jackal jackdaw jaguar jay jellyfish kangaroo kestrel killer_whale kingfisher kite kitten kiwi koala Komodo_dragon krill ladybird lamb lapwing lark leech lemming lemur leopard lion lizard llama lobster locust loon lynx macaw mackerel magpie mammoth manatee mantis marmot mice mole mongoose monkey moorhen moose mosquito moth mouse mule muskrat narwhal newt nightingale ocelot octopus opossum orangutan orca osprey ostrich otter owl ox oyster panda panther parakeet parrot partridge peacock pelican penguin pheasant pig pigeon piglet pike pine_marten piranha platypus polar_bear polecat pony poodle porcupine porpoise possum prairie_dog praying_mantis puffer_fish puffin puma puppy python quail quokka rabbit raccoon ram rat rattlesnake raven ray red_squirrel reindeer rhino rhinoceros roadrunner robin rook rooster salamander salmon sardine scorpion sea_otter seagull seahorse seal sea_lion sea_turtle sea_urchin shark sheep shrew shrimp skunk sloth slow_worm slug snail snake song_thrush sparrow spider squid squirrel stag starfish stickleback stingray stoat stork swallow swan swift swordfish tadpole tapir tarantula tawny_owl termite tiger toad tortoise toucan trout tuna turkey turtle vole vulture wallaby walrus warthog wasp weasel whale wildcat wildebeest wolf wolverine wombat wood_pigeon woodlouse woodpecker worm wren yak zebra` },
    'eten en drinken': { naam: 'food and drinks', noem: 'Name {n} <em>things to eat or drink</em> starting with {l}', hoort: 'Does {w} belong with food and drinks?',
      w: `alfalfa almond almonds anchovy apple apple_juice apple_pie apricot artichoke asparagus aubergine avocado bacon bagel baguette baked_beans baked_potato banana barbecue_sauce barley basil beans beef beetroot berries biscuit biscuits black_beans blackberry blueberries blueberry bread breadstick broccoli broth brownie burger burrito butter buttermilk cabbage cake candyfloss caramel carrot carrots cashew casserole cauliflower celery cereal cheese cheeseburger cheesecake cherries cherry cherry_tomato chestnut chicken chicken_nuggets chickpeas chilli chips chocolate chutney cider cinnamon clementine cocoa coconut cod coffee cola coleslaw coriander corn cornbread cornflakes cottage_pie courgette couscous crab cracker crackers cranberry cream cream_cheese crisps croissant crumble crumpet crumpets cucumber cupcake currant curry custard date dates dill doughnut doughnuts dressing duck dumpling dumplings edamame egg eggnog eggs egg_salad enchilada falafel fennel feta fig figs fish fish_and_chips fishcake fish_fingers flapjack flour fondue fries fruit fruit_salad fudge gammon garlic gherkin ginger gingerbread granola grape grapefruit grapes gravy guacamole guava haddock haggis ham hamburger hazelnut herbs honey honeydew hot_chocolate hot_cross_bun hot_dog hummus ice_cream iced_tea ice_lolly icing jacket_potato jam jam_tart jelly jelly_babies juice kale kebab ketchup kiwi kohlrabi lamb lasagne leek lemon lemonade lentils lettuce lime liquorice lobster lollipop macaroni mango maple_syrup margarine marmalade marshmallow mashed_potatoes mayonnaise meat meatball meatballs melon milk milkshake mince_pie mint muesli muffin mushroom mushrooms mustard nachos nectarine noodles nuggets nutmeg nuts oatmeal okra olive olives omelette onion onion_rings onions orange orange_juice oregano oyster pancake pancakes papaya paprika parsley parsnip passion_fruit pasta pasty pea peach peanut peanut_butter peanuts pear peas pecan pepper peppermint pepperoni pesto pickle pickles pie pineapple pistachio pita pizza plum pomegranate popcorn pork porridge porridge_oats potato potatoes prawn prawns pretzel prune pudding pumpkin pumpkin_pie quesadilla quiche quinoa radish raisin raisins raspberries raspberry ravioli relish rhubarb rice risotto roast_potatoes rocket rolls runner_beans rye_bread salad salami salmon salsa salt sandwich satsuma sauce sauerkraut sausage sausage_roll sausages scone scones sesame_seeds shepherd’s_pie shortbread smoothie soup sour_cream soy_sauce spaghetti spinach sprats sprouts squash steak stew strawberries strawberry sugar sunflower_seeds sushi swede sweetcorn sweet_potato sweets syrup taco tacos tangerine tea toast toastie toffee tofu tomato tomatoes tomato_soup tortilla treacle_tart trifle tuna turkey turnip vanilla veal vegetables Victoria_sponge vinegar waffle waffles walnut walnuts water watercress watermelon wheat whipped_cream yam yoghurt Yorkshire_pudding` },
    'dingen in huis': { naam: 'things at home', noem: 'Name {n} <em>things at home</em> starting with {l}', hoort: 'Does {w} belong with things at home?',
      w: `airing_cupboard alarm_clock album answering_machine apron armchair attic baby_monitor backpack balcony ball banister basket bath bath_mat bathroom battery bean_bag bed bedroom bedside_table bedspread bell bench bin bin_bag blanket blender blinds board_game book bookcase bookshelf bottle bowl box bread_bin broom brush bucket bunk_bed cabinet calculator calendar camera candle candlestick carpet ceiling cellar chair chandelier charger chest chest_of_drawers chimney china chopping_board clock clothes coaster coffee_table comb computer cookbook cooker corkscrew cot cotton_wool couch crayon cup cupboard curtain curtains cushion cutlery desk detergent dictionary dining_table dinner_table dish dishes dishwasher doll doll’s_house door doorbell doorknob doormat drain drawer drawing_pin dressing_table drum dryer duster dustpan duvet DVD_player easel egg_cup egg_timer envelope fan fence figurine fire_alarm fire_guard fireplace flannel floor flower_pot flowers folder footstool fork frame freezer fridge frying_pan furniture game garage gate glass glasses glue grater grill guitar hairbrush hairdryer hall hammer hammock hand_towel hanger headphones heater high_chair hob hook hoover hose hot_water_bottle houseplant ink iron ironing_board jar jewellery_box jigsaw jug kettle key keyboard keys kitchen kitchen_roll kitchen_table knife ladle lamp lampshade laptop larder laundry_basket lawnmower letter letterbox lift light light_bulb light_shade light_switch lock loo lunchbox magazine magnet map marker mat matches mattress measuring_cup medicine_cabinet microwave mirror mixer mixing_bowl mop mousetrap mug napkin necklace needle newspaper night_light notebook notepad noticeboard nutcracker oven oven_glove painting pan pantry paper paper_clip patio pegs pen pencil pencil_case pet_bowl phone photo piano picture pillow pillowcase placemat plant plate plug plug_socket poster pot printer puzzle quilt quilt_cover radiator radio rag rake recliner recycling_bin refrigerator remote_control rocking_chair rolling_pin roof rubber rubber_band rubbish_bin rug ruler saucepan saucer scales scissors screen screwdriver settee sewing_box sewing_machine shed sheet sheets shelf shoe_rack shower shower_curtain sideboard sink sketchbook skipping_rope soap socket sofa sofa_bed spatula speaker sponge spoon stairs stapler stool strainer suitcase switch table tablecloth tablet tap tape teapot tea_towel teddy_bear telephone television thermometer thermostat tile tin tin_opener tissues toaster toilet toilet_brush toilet_paper tongs toolbox toothbrush toothpaste torch towel toy toy_box toys tray tumble_dryer TV tweezers umbrella umbrella_stand utility_room vacuum_cleaner vase vegetable_peeler wall wallet wallpaper wardrobe washing_line washing_machine washing-up_bowl watch watering_can wheelie_bin window windowsill worktop yo-yo zip` },
    'kleren en schoenen': { naam: 'clothes and shoes', noem: 'Name {n} <em>things to wear</em> starting with {l}', hoort: 'Does {w} belong with clothes and shoes?',
      w: `ankle_boots anklet anorak apron balaclava ballet_shoes bandana baseball_cap beanie belt beret bib bikini blazer blouse bobble_hat body_warmer bonnet boots bow bow_tie boxers bracelet braces bridesmaid_dress buckle button buttons cap cape cardigan cloak clogs coat collar combat_trousers cords cowboy_boots cowboy_hat cuff cufflinks deerstalker dinner_jacket dress dressing_gown dress_shirt duffel_coat dungarees earmuffs earrings fancy_dress fascinator flats fleece flip-flops football_boots football_kit football_shirt gilet glasses glove gloves goggles gown gym_kit hairband handbag hat headband heels helmet high_heels hiking_boots hood hoodie jacket jeans jersey jodhpurs jogging_bottoms jumper jumpsuit kagoule kilt kimono kneepads knee_socks lab_coat laces leather_jacket leggings leg_warmers leotard loafers long_johns mac mask mitten mittens moccasins nappy neckerchief necklace nightdress nightie nightshirt onesie overcoat pants parka party_dress patch petticoat pinafore plimsolls pocket polo_neck polo_shirt poncho pullover pumps pyjamas raincoat rain_hat ring robe roller_skates romper rucksack rugby_shirt running_shoes sandal sandals sari sash scarf school_tie school_uniform shawl shirt shoe shoelace shoes shorts skirt sleeve slip slippers snow_boots sock socks sombrero stockings suit suit_jacket sundress sunglasses sun_hat sweater sweatshirt swimming_costume swimming_trunks swimsuit tank_top tap_shoes tennis_shoes tiara tie tights top top_hat tracksuit trainers trench_coat trousers trouser_suit T-shirt tunic turban tutu underpants underwear uniform veil vest waders waistcoat watch waterproofs wedding_dress wellies wellingtons wetsuit wig winter_coat woolly_hat woolly_jumper wristband` },
    'beroepen': { naam: 'jobs', noem: 'Name {n} <em>jobs</em> starting with {l}', hoort: 'Does {w} belong with jobs?',
      w: `accountant acrobat actor actress ambulance_driver animator archaeologist architect artist astronaut astronomer athlete author babysitter baker ballerina ballet_dancer banker barber barista barrister bin_collector bin_man biologist blacksmith boat_builder bodyguard bookkeeper bookseller botanist boxer bricklayer broadcaster builder bus_driver businessman businesswoman butcher butler call_handler camera_operator candle_maker captain caretaker car_mechanic carpenter cartoonist cashier chauffeur cheerleader chef chemist childminder chimney_sweep choreographer cleaner clerk clown coach coast_guard comedian composer computer_programmer conductor cook cowboy crane_operator cricketer curator dancer delivery_driver dentist designer detective dietitian dinner_lady director disc_jockey diver doctor dog_groomer dog_trainer dog_walker dressmaker drummer editor electrician engineer estate_agent explorer factory_worker farmer farmhand farrier fashion_designer film_director fire_chief firefighter fireman fisher fisherman fishmonger fitness_instructor flight_attendant florist footballer football_player fruit_picker gamekeeper gardener gas_fitter geologist glassblower goldsmith greengrocer grocer groundskeeper guard guitarist hairdresser headteacher historian horse_trainer hotel_manager housekeeper ice_cream_seller illustrator inspector instructor interior_designer interpreter inventor jeweller jockey joiner journalist judge juggler king knight laboratory_assistant language_teacher lawyer lecturer librarian lifeguard locksmith lollipop_lady lorry_driver magician manager marine_biologist mason mathematician mayor mechanic meteorologist midwife milkman milliner miner model musician nanny newsagent newsreader novelist nurse nursery_teacher nutritionist office_worker optician optometrist orthodontist paediatrician painter palaeontologist paramedic park_ranger personal_trainer pharmacist photographer physicist pianist piano_teacher pilot plasterer plumber poet police_officer policeman policewoman politician postal_worker postman postwoman potter president prime_minister producer professor programmer publisher puppeteer queen quilt_maker racing_driver radio_host ranger receptionist refuse_collector reporter researcher roofer rower rugby_player sailor salesperson school_nurse scientist sculptor seamstress secretary security_guard shepherd shoemaker shop_assistant shopkeeper singer social_worker soldier solicitor sound_engineer spy stagehand steward stonemason stunt_performer surgeon surveyor swimming_teacher tailor tattoo_artist taxi_driver teacher teaching_assistant tennis_player thatcher therapist tour_guide toymaker traffic_warden train_driver trainer translator travel_agent tree_surgeon tutor umpire usher vet violinist waiter waitress watchmaker weather_presenter web_designer welder window_cleaner woodworker writer yoga_teacher youth_worker zookeeper zoologist` },
    'landen': { naam: 'countries', noem: 'Name {n} <em>countries</em> starting with {l}', ook: 'Taiwan Palestine Kosovo Türkiye Bosnia=Bosnia_and_Herzegovina Central_African_Republic Central_Africa=Central_African_Republic', hoort: 'Does {w} belong with countries?',
      w: `Afghanistan Albania Algeria Andorra Angola Antigua_and_Barbuda Argentina Armenia Australia Austria Azerbaijan Bahamas Bahrain Bangladesh Barbados Belarus Belgium Belize Benin Bhutan Bolivia Botswana Brazil Brunei Bulgaria Burkina_Faso Burundi Cambodia Cameroon Canada Cape_Verde Chad Chile China Colombia Comoros Congo Costa_Rica Croatia Cuba Cyprus Czechia Denmark Djibouti Dominica Dominican_Republic East_Timor Ecuador Egypt El_Salvador England Equatorial_Guinea Eritrea Estonia Eswatini Ethiopia Fiji Finland France Gabon Gambia Georgia Germany Ghana Greece Grenada Guatemala Guinea Guinea-Bissau Guyana Haiti Honduras Hungary Iceland India Indonesia Iran Iraq Ireland Israel Italy Ivory_Coast Jamaica Japan Jordan Kazakhstan Kenya Kiribati Kuwait Kyrgyzstan Laos Latvia Lebanon Lesotho Liberia Libya Liechtenstein Lithuania Luxembourg Madagascar Malawi Malaysia Maldives Mali Malta Marshall_Islands Mauritania Mauritius Mexico Micronesia Moldova Monaco Mongolia Montenegro Morocco Mozambique Myanmar Namibia Nauru Nepal Netherlands New_Zealand Nicaragua Niger Nigeria Northern_Ireland North_Korea North_Macedonia Norway Oman Pakistan Palau Panama Papua_New_Guinea Paraguay Peru Philippines Poland Portugal Qatar Romania Russia Rwanda Saint_Lucia Samoa San_Marino Saudi_Arabia Scotland Senegal Serbia Seychelles Sierra_Leone Singapore Slovakia Slovenia Solomon_Islands Somalia South_Africa South_Korea South_Sudan Spain Sri_Lanka Sudan Suriname Sweden Switzerland Syria Tajikistan Tanzania Thailand Togo Tonga Trinidad_and_Tobago Tunisia Turkey Turkmenistan Tuvalu Uganda Ukraine United_Arab_Emirates United_Kingdom United_States Uruguay Uzbekistan Vanuatu Vatican_City Venezuela Vietnam Wales Yemen Zambia Zimbabwe` }
  },
  quiz: {
    Algemeen: { naam: 'General knowledge', v: `1|How many legs does a spider have?|eight|six|ten|four
1|What do bees make in their hive?|honey|milk|cheese|bread
1|In which season do many trees lose their leaves?|autumn|spring|summer|winter
1|What can a caterpillar turn into?|a butterfly|a beetle|a bird|a snail
1|How many days are there in a week?|seven|five|ten|twelve
1|What colour do you get when you mix blue and yellow paint?|green|purple|orange|pink
1|What does a calf drink from its mother?|milk|juice|honey|tea
1|Which animal has a long trunk?|an elephant|a giraffe|a zebra|a camel
1|What do green plants need to grow?|water and sunlight|sugar and milk|sand and salt|snow and ice
1|How many sides does a triangle have?|three|four|five|six
1|What melts when it gets warm?|ice|wood|stone|glass
1|Which animal sleeps hanging upside down?|a bat|a duck|a rabbit|a horse
1|What part of your body do you use to hear?|your ears|your eyes|your nose|your tongue
1|Which of these is a vegetable?|a carrot|a banana|a strawberry|a pear
1|What do we get from the Sun?|light and warmth|rain and snow|wind and fog|sand and dust
1|How many months are there in a year?|twelve|ten|seven|fifteen
1|What do you call a baby cat?|a kitten|a puppy|a calf|a chick
1|What do all birds have, and no other animal today?|feathers|eyes|legs|tails
2|What is the largest animal on Earth?|the blue whale|the African elephant|the great white shark|the giraffe
2|Which planet is closest to the Sun?|Mercury|Venus|Mars|Jupiter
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
2|What does a compass needle point to?|north|the Sun|the sea|the nearest city
2|What do we call the bones in your body all together?|the skeleton|the muscles|the skin|the spine
2|How many legs does an insect have?|six|eight|four|ten
2|What is the hot centre of the Earth called?|the core|the crust|the shell|the pole
3|What is the highest mountain in the world above sea level?|Mount Everest|Kilimanjaro|Mont Blanc|Mount Fuji
3|What is the largest organ of the human body?|the skin|the heart|the liver|the stomach
3|Which of these metals sticks to a magnet?|iron|gold|copper|aluminium
3|What is the largest planet in our solar system?|Jupiter|Saturn|Neptune|Earth
3|At what temperature does fresh water freeze?|0 degrees Celsius|10 degrees Celsius|37 degrees Celsius|100 degrees Celsius
3|Which two elements make up water?|hydrogen and oxygen|carbon and oxygen|hydrogen and helium|nitrogen and carbon
3|What do we call the path of a planet around the Sun?|an orbit|an axis|an eclipse|a galaxy
3|What is the longest bone in the human body?|the thighbone|the shinbone|the collarbone|a rib
3|How many degrees are there in a right angle?|90|45|180|360
3|Which scientist worked out that gravity keeps the Moon near the Earth?|Isaac Newton|Marie Curie|Charles Darwin|Louis Pasteur
3|What is the smallest prime number?|2|1|3|0
3|What is the main cause of the tides in the sea?|the pull of the Moon|the wind|the turning of the clouds|the heat of the Sun
3|Which of these animals carries its baby in a pouch?|a kangaroo|a beaver|a seal|a giraffe
3|Who painted the Mona Lisa?|Leonardo da Vinci|Vincent van Gogh|Pablo Picasso|Claude Monet
3|What is hot melted rock called when it flows out of a volcano?|lava|granite|marble|steam
3|How many strings does a violin have?|four|six|eight|five
3|What is the largest hot desert in the world?|the Sahara|the Kalahari|the Arabian Desert|the Mojave Desert
3|What do plants take from the air to make food?|carbon dioxide|oxygen|helium|hydrogen` },
    Geschiedenis: { naam: 'History', v: `1|Which people from Italy built long, straight roads in Britain?|the Romans|the Vikings|the Normans|the Tudors
1|How did many people travel before there were cars?|by horse and cart|by aeroplane|by helicopter|by rocket
1|What did people use for light before there were light bulbs?|candles and oil lamps|torches with batteries|televisions|traffic lights
1|Which animal lived long ago, in the Ice Age, and is now gone?|the mammoth|the elephant|the horse|the whale
1|What did many children write on in Victorian schools?|a slate|a tablet computer|a whiteboard|a keyboard
1|What did a knight wear to stay safe?|armour|a raincoat|a swimming costume|a woolly jumper
1|How did the Vikings come to Britain?|in longships|by train|in submarines|by aeroplane
1|Which city had a Great Fire in 1666?|London|Cardiff|Paris|New York
1|Where did the Great Fire of 1666 start?|in a bakery|in a castle|in a school|on a farm
1|Which country had pharaohs and pyramids long ago?|Egypt|Canada|Norway|Ireland
1|How did people send news to faraway friends before there were phones?|by letter|by email|by text message|by video call
1|What was Florence Nightingale’s job?|She was a nurse.|She was a pilot.|She was a painter.|She was a farmer.
1|Where did people walk for the first time in 1969?|on the Moon|on Mars|at the North Pole|on Mount Everest
1|What did old steam trains burn to make steam?|coal|petrol|bread|sand
1|What were many tools made of in the Stone Age?|stone and bone|plastic|steel|rubber
1|How did most families wash clothes before washing machines?|by hand|in a dishwasher|at a car wash|in a microwave
2|In which year was the Battle of Hastings?|1066|1666|1945|1805
2|Who won the Battle of Hastings?|William of Normandy|King Harold|Julius Caesar|Alfred the Great
2|Which wall did the Romans build across the north of England?|Hadrian’s Wall|the Great Wall|the Berlin Wall|Offa’s Wall
2|How many wives did Henry VIII have?|six|four|eight|two
2|Which family did Henry VIII and Elizabeth I belong to?|the Tudors|the Stuarts|the Normans|the Windsors
2|Which plot do people in Britain remember on 5 November?|the Gunpowder Plot|the Pudding Lane Plot|the Hastings Plot|the Windsor Plot
2|What did Mary Seacole do in the Crimean War?|She looked after soldiers.|She drew maps.|She built ships.|She wrote songs.
2|Who came to Britain on the ship Empire Windrush in 1948?|people from the Caribbean|people from Iceland|people from Australia|people from Japan
2|Why did many city children move to the countryside in 1939?|to be safe from bombs|to go on holiday|to build new farms|to find better schools
2|What did George Stephenson build?|steam locomotives|castles|aeroplanes|telescopes
2|What is the ditch around a castle called?|a moat|a tower|a dungeon|a drawbridge
2|Who built the Colosseum?|the ancient Romans|the ancient Egyptians|the Vikings|the Incas
2|Where were the first Olympic Games held?|in ancient Greece|in ancient China|in ancient Egypt|in Mexico
2|What did Rosa Parks refuse to give up in America in 1955?|her seat on a bus|her house|her job|her place in a queue
2|Who was the first person to walk on the Moon?|Neil Armstrong|Buzz Aldrin|Tim Peake|Yuri Gagarin
2|Who was Boudicca?|a queen who fought the Romans|a Roman empress|a Viking explorer|a Tudor princess
3|Which king put his seal on Magna Carta in 1215?|King John|Henry VIII|William I|Richard III
3|What was written down in the Domesday Book of 1086?|who owned which land|the best recipes|songs for the king|a map of the stars
3|What did Parliament vote to end in most of the British Empire in 1833?|slavery|taxes|the monarchy|the railways
3|What did Olaudah Equiano write a famous book about?|his life and slavery|the stars at night|the kings of England|ships and sailing
3|Across which ocean did British ships take millions of Africans into slavery?|the Atlantic Ocean|the Pacific Ocean|the Arctic Ocean|the Southern Ocean
3|In which year did India become free from British rule?|1947|1847|1914|1997
3|Who led peaceful protests for a free India?|Mahatma Gandhi|Nelson Mandela|Winston Churchill|Martin Luther King
3|What did the suffragettes fight for?|votes for women|free schools|better trains|lower taxes
3|In which year did the First World War end?|1918|1914|1939|1945
3|Who wrote Romeo and Juliet?|William Shakespeare|Charles Dickens|Jane Austen|Geoffrey Chaucer
3|Which scientist sailed on the Beagle and wrote about evolution?|Charles Darwin|Isaac Newton|Michael Faraday|Edward Jenner
3|What do we call the time when factories and machines changed Britain?|the Industrial Revolution|the Bronze Age|the Restoration|the Middle Ages
3|Which secret code did Alan Turing help to break?|Enigma|Morse|Braille|Domesday
3|Which country joined with England in 1707 to form Great Britain?|Scotland|Ireland|France|the Netherlands
3|Which wall was opened in 1989, so that a divided city became one again?|the Berlin Wall|the Great Wall of China|Hadrian’s Wall|the walls of Troy
3|Which Roman town was buried by a volcano in the year 79?|Pompeii|Athens|Carthage|Venice
3|Who became president of South Africa after 27 years in prison?|Nelson Mandela|Mahatma Gandhi|Rosa Parks|Desmond Tutu` },
    Koningshuis: { naam: 'Our country', v: `1|What colours are on the Union Flag?|red, white and blue|red, white and green|blue and yellow|black and orange
1|What does a king wear on his head on very special days?|a crown|a helmet|a sun hat|a feather
1|What is the big chair of a king or queen called?|a throne|a stool|a bench|a sofa
1|Which number do you call in an emergency?|999|123|555|100
1|What does a red traffic light mean?|stop|go|speed up|turn around
1|Who puts out fires?|firefighters|postal workers|pilots|dentists
1|Where can you borrow books for free?|at the library|at the bank|at the bakery|at the airport
1|What colour are the famous double-decker buses in London?|red|green|yellow|blue
1|What money do people use in the United Kingdom?|pounds and pence|euros and cents|dollars and cents|yen
1|What do you do when other people are already waiting?|join the end of the queue|push to the front|sit on the counter|shout until it’s your turn
1|On which side of the road do cars drive in the UK?|on the left|on the right|in the middle|on both sides
1|What do you do with a letter at a red pillar box?|post it|read it|weigh it|paint it
1|What can you say when you bump into someone by accident?|I’m sorry.|You’re welcome.|Happy birthday.|Good night.
1|Which of these is a good place to cross the road?|a zebra crossing|a sharp bend|between parked cars|a roundabout
1|What do people light on the evening of 5 November?|a bonfire|a birthday cake|a lighthouse|a Christmas tree
1|What is the famous big bell at the Houses of Parliament called?|Big Ben|Tall Tom|Little John|Loud Lily
2|How many countries make up the United Kingdom?|four|three|two|five
2|Which of these countries is not part of the United Kingdom?|the Republic of Ireland|Wales|Scotland|Northern Ireland
2|Which animal is on the flag of Wales?|a red dragon|a golden lion|a white horse|a black bear
2|Which flower is a symbol of Wales?|the daffodil|the thistle|the tulip|the sunflower
2|Which prickly plant is a symbol of Scotland?|the thistle|the cactus|the holly|the bramble
2|What is the highest mountain in the United Kingdom?|Ben Nevis|Scafell Pike|Snowdon|Slieve Donard
2|Which river flows through the middle of London?|the Thames|the Severn|the Mersey|the Tyne
2|How many pence are there in a pound?|100|10|50|20
2|Who became king in 2022?|Charles III|George VI|William IV|Edward VII
2|Which palace in London is famous for the Changing of the Guard?|Buckingham Palace|Hampton Court Palace|Kensington Palace|the Palace of Holyroodhouse
2|Which language do many people in Wales speak as well as English?|Welsh|Danish|Cornish|Dutch
2|Which instrument is Scotland famous for?|the bagpipes|the banjo|the accordion|the trombone
2|Which paper flower do many people wear in November?|a poppy|a rose|a daisy|a bluebell
2|What do a king’s guards at the palace wear on their heads?|tall bearskin hats|straw hats|top hats|baseball caps
3|Who sits in the House of Commons?|Members of Parliament|judges|princes and princesses|police officers
3|What is the head of the government called?|the Prime Minister|the Lord Mayor|the Speaker|the Chief Judge
3|At which address does the Prime Minister work?|10 Downing Street|221B Baker Street|1 Trafalgar Square|5 Pudding Lane
3|What do we call a country with a king or queen and an elected parliament?|a constitutional monarchy|a republic|an empire|a colony
3|Which country has no pattern of its own in the Union Flag?|Wales|England|Scotland|Northern Ireland
3|Which monarch reigned for seventy years?|Elizabeth II|Victoria|George VI|Elizabeth I
3|What does NHS stand for?|National Health Service|New Hospital System|Nurses’ Help Society|National Home School
3|Which sea lies between Great Britain and Ireland?|the Irish Sea|the North Sea|the Baltic Sea|the Black Sea
3|What links England and France under the sea?|the Channel Tunnel|the Severn Bridge|the Thames Barrier|the Clifton Bridge
3|Which lake is the largest in the United Kingdom?|Lough Neagh|Loch Ness|Windermere|Loch Lomond
3|What is the Commonwealth?|a group of many countries|a royal palace|a football cup|a law about money
3|Which Scottish poet do people celebrate on 25 January?|Robert Burns|William Shakespeare|Dylan Thomas|Lewis Carroll
3|What do people pay to the government for schools and hospitals?|taxes|tips|rent|fares
3|Which imaginary line runs through Greenwich in London?|the prime meridian|the equator|the Arctic Circle|the horizon
3|What does a jury do?|It decides a case in court.|It writes new laws.|It chooses the king.|It collects taxes.
3|Which county is at the far south-west tip of England?|Cornwall|Kent|Norfolk|Cumbria` },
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
1|It’s no use crying over spilt…|milk|juice|paint|sand
1|As light as a…|feather|lorry|stone|table
1|It’s raining cats and…|dogs|birds|frogs|mice
1|Finders keepers, losers…|weepers|sleepers|sweepers|jumpers
1|The more, the…|merrier|messier|smaller|colder
1|As cool as a…|cucumber|kettle|jumper|campfire
2|Don’t judge a book by its…|cover|pages|price|author
2|When the cat’s away, the mice will…|play|sleep|cry|read
2|Actions speak louder than…|words|drums|crowds|songs
2|You can’t have your cake and…|eat it|bake it|sell it|draw it
2|Birds of a feather flock…|together|north|away|home
2|Don’t put all your eggs in one…|basket|nest|box|pan
2|There’s no smoke without…|fire|fog|a chimney|a dragon
2|The grass is always greener on the other…|side|hill|farm|street
2|Many hands make light…|work|bulbs|music|bread
2|Too many cooks spoil the…|broth|kitchen|party|cake
2|If at first you don’t succeed, try, try…|again|later|less|to forget
2|Every cloud has a silver…|lining|moon|spoon|raindrop
2|Rome wasn’t built in a…|day|week|hurry|year
2|Don’t make a mountain out of a…|molehill|sandcastle|pillow|haystack
2|What does it mean to mind your Ps and Qs?|to be polite|to learn to spell|to be very quiet|to tidy your desk
2|What does “a piece of cake” mean?|something very easy|a small present|a birthday party|a tiny bit
2|What does it mean to break the ice?|to start a friendly talk|to make a cold drink|to win a contest|to end a friendship
2|What does it mean to let the cat out of the bag?|to tell a secret|to lose a pet|to go shopping|to arrive late
3|A stitch in time saves…|nine|ten|money|thread
3|The pen is mightier than the…|sword|pencil|king|voice
3|Don’t count your chickens before they’re…|hatched|painted|hungry|asleep
3|A bird in the hand is worth two in the…|bush|nest|sky|cage
3|People who live in glass houses shouldn’t throw…|stones|parties|balls|plates
3|When in Rome, do as the…|Romans do|tourists do|Greeks do|teachers do
3|You can lead a horse to water, but you can’t make it…|drink|swim|jump|wash
3|A watched pot never…|boils|breaks|burns|leaks
3|Look after the pennies, and the pounds will look after…|themselves|the shops|your purse|the bank
3|It’s too late to shut the stable door after the horse has…|bolted|eaten|slept|sneezed
3|Strike while the iron is…|hot|cold|clean|new
3|It never rains but it…|pours|snows|drips|stops
3|What does it mean to bite off more than you can chew?|to take on too much|to eat too fast|to forget your lunch|to talk too much
3|What does it mean to hit the nail on the head?|to be exactly right|to hurt yourself|to build a house|to work too hard
3|What does “once in a blue moon” mean?|very rarely|every month|only at night|very soon
3|What does it mean to beat about the bush?|to avoid the point|to work in the garden|to get lost|to win a race
3|What does “the ball is in your court” mean?|It’s your turn to act.|You lost the game.|You must play outside.|You made a mistake.
3|What does it mean to feel under the weather?|to feel a bit poorly|to be out in the rain|to feel very happy|to be afraid of storms
3|What does it mean to turn over a new leaf?|to make a fresh start|to read a good book|to rake the garden|to find something lost
3|What does “let sleeping dogs lie” mean?|Don’t stir up old trouble.|Be kind to all animals.|Always get enough sleep.|Never trust a dog.` }
  },
  wijs: { 'Vader Jacob': 'Frère Jacques', 'London Bridge': 'London Bridge Is Falling Down' },
  regio: {
    kies: 'Which part of the UK do you live in?', hoofd: 'What is the capital of {v}?', van: '{h} is the capital of…', om: 'What is {v} known for?', welk: 'Which part of the UK is known for {b}?', ligt: 'Which part of the UK is {s} in?', waar: 'Where is {v}?',
    r: {
      sc: ['Scotland', 'Edinburgh', 'Loch Ness'], wa: ['Wales', 'Cardiff', 'the mountain Snowdon (Yr Wyddfa)'], ni: ['Northern Ireland', 'Belfast', 'the Giant’s Causeway'],
      ne: ['the North East', '', 'the Tyne Bridge'], nw: ['the North West', '', 'the Lake District'], yh: ['Yorkshire and the Humber', '', 'Whitby Abbey'], em: ['the East Midlands', '', 'Sherwood Forest'], wm: ['the West Midlands', '', 'Shakespeare’s birthplace'],
      ea: ['the East of England', '', 'the Broads, a maze of waterways'], ld: ['London', '', 'Tower Bridge'], se: ['the South East', '', 'the White Cliffs of Dover'], sw: ['the South West', '', 'Stonehenge']
    },
    plaats: [['Glasgow', 'sc'], ['Aberdeen', 'sc'], ['Dundee', 'sc'], ['Inverness', 'sc'], ['Swansea', 'wa'], ['Wrexham', 'wa'], ['Aberystwyth', 'wa'], ['Llandudno', 'wa'], ['Lisburn', 'ni'], ['Newry', 'ni'], ['Omagh', 'ni'], ['Newcastle upon Tyne', 'ne'], ['Sunderland', 'ne'], ['Durham', 'ne'], ['Middlesbrough', 'ne'], ['Manchester', 'nw'], ['Liverpool', 'nw'], ['Blackpool', 'nw'], ['Carlisle', 'nw'], ['Leeds', 'yh'], ['Sheffield', 'yh'], ['Bradford', 'yh'], ['Scarborough', 'yh'],
      ['Nottingham', 'em'], ['Leicester', 'em'], ['Derby', 'em'], ['Lincoln', 'em'], ['Birmingham', 'wm'], ['Coventry', 'wm'], ['Stoke-on-Trent', 'wm'], ['Shrewsbury', 'wm'], ['Norwich', 'ea'], ['Cambridge', 'ea'], ['Ipswich', 'ea'], ['Wembley', 'ld'], ['Greenwich', 'ld'], ['Brighton', 'se'], ['Oxford', 'se'], ['Southampton', 'se'], ['Canterbury', 'se'], ['Bristol', 'sw'], ['Plymouth', 'sw'], ['Exeter', 'sw'], ['Truro', 'sw']]
  },
  leer: { es: {
    naam: 'Spanish', stem: 'es-ES', dit: 'What is this in Spanish?', naar: 'What is {w} in Spanish?', uit: 'What does {w} mean?',
    plaat: { vis: 'pez', zon: 'sol', bal: 'pelota', ijs: 'helado', sok: 'calcetín', pet: 'gorra', bus: 'autobús', maan: 'luna', ster: 'estrella', boom: 'árbol', huis: 'casa', boot: 'barco', slak: 'caracol', blad: 'hoja', peer: 'pera', appel: 'manzana', bloem: 'flor', vlinder: 'mariposa', paddenstoel: 'seta', ballon: 'globo', regenboog: 'arcoíris', wortel: 'zanahoria', kat: 'gato', hond: 'perro', konijn: 'conejo', muis: 'ratón', egel: 'erizo', uil: 'búho', kikker: 'rana', schildpad: 'tortuga', 'pinguïn': 'pingüino', olifant: 'elefante', giraf: 'jirafa', leeuw: 'león', beer: 'oso', vos: 'zorro', koe: 'vaca', varken: 'cerdo', schaap: 'oveja', kip: 'gallina', eend: 'pato', paard: 'caballo', aap: 'mono', krab: 'cangrejo', octopus: 'pulpo', walvis: 'ballena', bij: 'abeja', rups: 'oruga', spin: 'araña', kuiken: 'pollito', dino: 'dinosaurio',
      aardbei: 'fresa', banaan: 'plátano', kersen: 'cerezas', citroen: 'limón', druiven: 'uvas', watermeloen: 'sandía', ananas: 'piña', taart: 'tarta', kaas: 'queso', ei: 'huevo', lolly: 'piruleta', koekje: 'galleta', auto: 'coche', trein: 'tren', vliegtuig: 'avión', raket: 'cohete', fiets: 'bicicleta', helikopter: 'helicóptero', 'onderzeeër': 'submarino', tulp: 'tulipán', zonnebloem: 'girasol', wolk: 'nube', sneeuwvlok: 'copo de nieve', vulkaan: 'volcán', eikel: 'bellota', klavertje: 'trébol', palmboom: 'palmera', vlieger: 'cometa', trommel: 'tambor', gitaar: 'guitarra', trompet: 'trompeta', paraplu: 'paraguas', sleutel: 'llave', boek: 'libro', potlood: 'lápiz', cadeau: 'regalo', klok: 'reloj', kroon: 'corona', diamant: 'diamante', laars: 'bota', molen: 'molino', kasteel: 'castillo', spook: 'fantasma', draak: 'dragón', eenhoorn: 'unicornio', planeet: 'planeta' },
    lid: { el: 'pez sol helado calcetín autobús árbol barco caracol globo arcoíris gato perro conejo ratón erizo búho pingüino elefante león oso zorro cerdo pato caballo mono cangrejo pulpo pollito dinosaurio plátano limón queso huevo tren avión cohete helicóptero submarino tulipán girasol copo_de_nieve volcán trébol tambor paraguas libro lápiz regalo reloj diamante molino castillo fantasma dragón unicornio planeta espejo puente agua jardín río bosque viento verano invierno ojo zapato sombrero tenedor cuchillo cumpleaños juego éxito pie pan idioma nombre pariente vaso dinero conocimiento medio_ambiente viaje esfuerzo amanecer trueno relámpago ladrillo coche zumo ordenador', la: 'pelota gorra luna estrella casa hoja pera manzana flor mariposa zanahoria rana tortuga jirafa vaca oveja gallina ballena abeja oruga araña fresa sandía piña galleta bicicleta nube bellota palmera guitarra trompeta llave corona bota cocina escuela leche ventana puerta mesa silla cama calle ciudad playa montaña isla lluvia nieve noche semana cabeza mano boca camisa cuchara sopa ropa red carpeta fábrica librería lectura ganga plata libertad prueba cosecha huella sombra orilla semilla ventaja meta seta tarta piruleta cometa patata', los: 'deberes', las: 'cerezas uvas' },
    gewoon: [['kitchen', 'cocina'], ['mirror', 'espejo'], ['bridge', 'puente'], ['school', 'escuela'], ['water', 'agua'], ['milk', 'leche'], ['juice', 'zumo'], ['potato', 'patata'], ['window', 'ventana'], ['door', 'puerta'], ['table', 'mesa'], ['chair', 'silla'], ['bed', 'cama'], ['computer', 'ordenador'], ['garden', 'jardín'], ['street', 'calle'], ['city', 'ciudad'], ['river', 'río'], ['beach', 'playa'], ['mountain', 'montaña'], ['island', 'isla'], ['forest', 'bosque'], ['rain', 'lluvia'], ['snow', 'nieve'], ['wind', 'viento'], ['summer', 'verano'], ['winter', 'invierno'], ['tomorrow', 'mañana'], ['yesterday', 'ayer'], ['today', 'hoy'], ['night', 'noche'], ['week', 'semana'], ['head', 'cabeza'], ['hand', 'mano'], ['eye', 'ojo'], ['mouth', 'boca'], ['shirt', 'camisa'], ['shoe', 'zapato'], ['hat', 'sombrero'],
      ['blue', 'azul'], ['green', 'verde'], ['yellow', 'amarillo'], ['big', 'grande'], ['small', 'pequeño'], ['fast', 'rápido'], ['slow', 'lento'], ['happy', 'feliz'], ['easy', 'fácil'], ['difficult', 'difícil'], ['new', 'nuevo'], ['spoon', 'cuchara'], ['fork', 'tenedor'], ['knife', 'cuchillo'], ['birthday', 'cumpleaños'], ['game', 'juego'], ['homework', 'deberes'], ['to sing', 'cantar'], ['to run', 'correr'], ['to eat', 'comer'], ['to sleep', 'dormir'], ['to read', 'leer'], ['to write', 'escribir'], ['to play', 'jugar'], ['always', 'siempre'], ['never', 'nunca']],
    moeilijk: [['éxito', 'success', 'exit'], ['sopa', 'soup', 'soap'], ['ropa', 'clothes', 'rope'], ['pie', 'foot', 'pie'], ['once', 'eleven', 'once'], ['red', 'net', 'red'], ['pan', 'bread', 'pan'], ['carpeta', 'folder', 'carpet'], ['fábrica', 'factory', 'fabric'], ['librería', 'bookshop', 'library'], ['lectura', 'reading', 'lecture'], ['asistir', 'to attend', 'to assist'], ['recordar', 'to remember', 'to record'], ['sensible', 'sensitive', 'sensible'], ['actual', 'current', 'actual'], ['largo', 'long', 'large'], ['nombre', 'name', 'number'], ['idioma', 'language', 'idiom'], ['mayor', 'older', 'mayor'], ['pariente', 'relative', 'parent'], ['ganga', 'bargain', 'gang'], ['contestar', 'to answer', 'to contest'], ['vaso', 'drinking glass', 'vase'], ['sano', 'healthy', 'sane'], ['plata', 'silver', 'plate'], ['dinero', 'money', 'dinner'],
      ['aunque', 'although'], ['sin embargo', 'however'], ['desarrollar', 'to develop'], ['conocimiento', 'knowledge'], ['medio ambiente', 'environment'], ['lograr', 'to achieve'], ['de repente', 'suddenly'], ['evitar', 'to avoid'], ['descubrir', 'to discover'], ['mejorar', 'to improve'], ['creer', 'to believe'], ['viaje', 'journey'], ['libertad', 'freedom'], ['prueba', 'proof'], ['cosecha', 'harvest'], ['quizás', 'perhaps'], ['todavía', 'still'], ['ambos', 'both'], ['mientras', 'while'], ['huella', 'footprint'], ['sombra', 'shadow'], ['orilla', 'shore'], ['semilla', 'seed'], ['ventaja', 'advantage'], ['meta', 'goal'], ['esfuerzo', 'effort'], ['enseñar', 'to teach'], ['esconder', 'to hide'], ['elegir', 'to choose'], ['amanecer', 'dawn'], ['estrecho', 'narrow'], ['profundo', 'deep'], ['trueno', 'thunder'], ['relámpago', 'lightning'], ['ladrillo', 'brick']]
  } },
  // One American text or line > the British one
  vervang: {
    'In American English you write {g} here: {w}.': '',     'le, el, or al': 'le, el or al', '’s, s’, or s': '’s, s’ or s', 'tion, sion, or cian': 'tion, sion or cian', 'in, im, ir, or il': 'in, im, ir or il',
    'Say the word for just one. Does it end in s, x, z, ch, or sh?': 'Say the word for just one. Does it end in s, x, z, ch or sh?',
    '“{a}” does not end in s, x, z, ch, or sh, so you just add s: {w}.': '“{a}” does not end in s, x, z, ch or sh, so you just add s: {w}.',
    '{W} is an exception. Remember these with only ch: rich, much, such, and which.': '{W} is an exception. Remember these with only ch: rich, much, such and which.',
    'Look at the last letters of the base word, “{a}”. Do they stay, go, or change?': 'Look at the last letters of the base word, “{a}”. Do they stay, go or change?',
    'Bad w[ea]ther ruined the picnic.|he|rain, wind, or sun': 'Bad w[ea]ther ruined the picnic.|he|rain, wind or sun',
    'The inn has a[cc]ommodations for bears.|c|double c and double m|woord': 'The inn has a[cc]ommodation for bears.|c|double c and double m|woord',
    'Skunk sli[pp]ed on a banana peel.|p|slip;p|dubbel': 'Weasel sli[pp]ed on a banana skin.|p|slip;p|dubbel',
    'Donkey pulls the m[ai]l cart uphill.': 'Frog filled a p[ai]l with fresh milk.',
    'My n[ei]ghbor is a noisy woodpecker.|||ay': 'My n[ei]ghbour is a noisy woodpecker.|||ay',
    'What col[or] is the new bridge?|our er||us': 'What col[our] is the new bridge?|or er||uk',
    'Berry pie is Bear’s fav[or]ite.|our er||us': 'Berry pie is Bear’s fav[our]ite.|or er||uk',
    'My neighb[or] plays the tuba at night.|our er||us': 'My neighb[our] plays the tuba at night.|or er||uk',
    'The boats are waiting in the harb[or].|our er||us': 'The boats are waiting in the harb[our].|or er||uk',
    'The fountain is in the cent[er] of town.|re ar||us': 'The fountain is in the cent[re] of town.|er ar||uk',
    'The puppet theat[er] opens tonight.|re or||us': 'The puppet theat[re] opens tonight.|er or||uk',
    'Snail trave[l]ed for nine days.|ll||us': 'Snail trave[ll]ed for nine days.|l||uk',
    'The picnic was cance[l]ed.|ll||us': 'The swans practi[s]e their dance every day.|c||verb'
  }
};
