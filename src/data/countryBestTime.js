// Rich best-time-to-visit data for the dedicated country page section.
// Keys are canonical slugs matching countriesDataset.js.
// Countries not listed here display the empty state with the AI Planner CTA.
//
// Fields:
//   months  (string)  — ideal travel window(s), concise
//   summary (string)  — 2–3 sentences on why it's the best time
//   avoid   (string?) — optional: when/why to avoid
//   tip     (string?) — optional: single practical tip

const COUNTRY_BEST_TIME = {

  // ── Asia ─────────────────────────────────────────────────────────────────

  japan: {
    months:  'March–May and October–November',
    summary: 'Spring is the most celebrated season in Japan, when cherry blossoms transform parks, temple grounds, and river banks into soft pink spectacles. Autumn delivers equally iconic foliage — deep reds, oranges, and golds — across Kyoto\'s ancient temples and the mountain valleys of Nikko and Nara.',
    avoid:   'Late June through July brings the tsuyu rainy season, while August is hot, humid, and crowded. September carries typhoon risk along coastal areas.',
    tip:     'Book Kyoto accommodations 3–6 months ahead for sakura season (late March–April); weekday visits to popular shrines ease crowds significantly.',
  },
  china: {
    months:  'March–May and September–November',
    summary: 'Spring and autumn offer comfortable temperatures across most of China, with lighter crowds than the summer peak. Beijing\'s Great Wall and Xi\'an\'s Terracotta Warriors are most enjoyable in these shoulder seasons, and the karst landscapes of Guilin take on an ethereal mist in spring.',
    avoid:   'July and August are extremely hot and humid, and the national Golden Week holidays (early October, early May) see enormous domestic crowds at every major site.',
    tip:     'Travel to Zhangjiajie and Guilin in early spring before the summer tourist surge; accommodation prices are noticeably lower in March than May.',
  },
  'south-korea': {
    months:  'April–June and September–November',
    summary: 'Spring brings cherry blossoms to Seoul\'s parks and Jeju Island\'s hillsides, while autumn paints the mountains and Gyeongbokgung Palace grounds in vivid foliage. Both seasons offer mild temperatures and dry conditions ideal for exploring temples, street food markets, and the coastal villages of Busan.',
    avoid:   'July and August are hot and very humid, with the monsoon delivering heavy rains. The Chuseok and Lunar New Year holidays shut many businesses and cause transport overcrowding.',
    tip:     'The DMZ tours operate year-round; book in advance regardless of season as group sizes are limited.',
  },
  india: {
    months:  'October–March',
    summary: 'The cool, dry winter months offer the most comfortable conditions across most of India, from the palaces of Rajasthan to the beaches of Kerala and the temples of Tamil Nadu. The Himalayas are best visited in spring (April–May) and autumn (September–October) when trekking conditions are optimal.',
    avoid:   'The monsoon (June–September) brings heavy rains across much of the country, making some regions impassable, though it rejuvenates the landscape and lowers prices significantly.',
    tip:     'Avoid Diwali (October–November) if you want quieter guesthouses; join it if you want one of the world\'s most spectacular light festivals.',
  },
  indonesia: {
    months:  'April–October',
    summary: 'The dry season spans roughly April to October across most of Indonesia, making it ideal for Bali\'s rice terraces and temples, the Komodo dragon islands, and hiking the volcanoes of Java. Bali\'s famous surfing is best from May to September when the Indian Ocean swell is consistent.',
    avoid:   'November through March is the wet season, when heavy tropical rains can disrupt hiking plans, though Bali remains largely functional and prices drop.',
    tip:     'Shoulder months (April and October) offer the best balance of dry weather and lower crowds across Bali and Lombok.',
  },
  thailand: {
    months:  'November–March',
    summary: 'The cool, dry season from November to March is Thailand\'s most popular and pleasant travel window, with low humidity, blue skies, and comfortable temperatures across Bangkok, Chiang Mai, and the southern island beaches. The northern highlands around Chiang Rai are at their most photogenic during this period.',
    avoid:   'April is the hottest month across the country, with temperatures above 40°C in some cities. The monsoon season (May–October) brings heavy rains to the Gulf coast islands.',
    tip:     'The Andaman Sea coast (Phuket, Krabi, Koh Lanta) has its dry season November–April, while the Gulf coast (Koh Samui, Koh Phangan) receives less rain September–February.',
  },
  vietnam: {
    months:  'November–April (south); September–November (north)',
    summary: 'Vietnam\'s long, thin shape means different regions have different optimal seasons. The south (Ho Chi Minh City, Mekong Delta) is best in the dry winter months, while the north (Hanoi, Ha Long Bay) is loveliest in autumn, with mild temperatures and low crowds. Hội An and Da Nang are excellent from February to May.',
    avoid:   'October and November bring flooding rains to central Vietnam, while July and August see extreme heat across the south.',
    tip:     'Book Ha Long Bay cruises outside the peak Christmas–New Year window to get better rates and fewer tour boats on the water.',
  },
  cambodia: {
    months:  'November–April',
    summary: 'The dry season offers the best conditions for exploring Angkor Wat and the surrounding temple complexes, with clear skies and manageable heat before March. The golden light of November and December is particularly beautiful on the ancient sandstone towers at sunrise.',
    avoid:   'May through October brings heavy monsoon rains, though the lush green countryside can be beautiful and Tonlé Sap Lake reaches its dramatic maximum extent.',
    tip:     'Visit Angkor at sunrise on weekdays for the best photography; the site opens at 5am and the crowds arrive noticeably later.',
  },
  malaysia: {
    months:  'March–October (west coast); October–March (east coast)',
    summary: 'Malaysia\'s two coasts have opposing monsoon seasons, giving travellers flexibility year-round. The west coast (Kuala Lumpur, Penang, Langkawi) is driest from March to October, while the stunning Perhentian and Redang islands on the east coast are open May to October only.',
    avoid:   'The monsoon brings heavy downpours to each coast in their respective wet seasons, but showers are usually brief and the cities remain accessible.',
    tip:     'The Cameron Highlands and Kinabalu National Park in Borneo are good year-round; book Borneo rainforest lodges well ahead in July–August.',
  },
  singapore: {
    months:  'February–April',
    summary: 'Singapore\'s equatorial climate means it is warm and humid year-round, but February to April tends to be the driest and most pleasant period. February is ideal for Chinese New Year celebrations, when the city is decorated with lights and lanterns.',
    avoid:   'November through January brings the northeast monsoon, with the heaviest rainfall of the year, though Singapore rarely cancels outdoor events due to rain.',
    tip:     'Singapore\'s hawker centres and indoor attractions are excellent year-round — if caught in a tropical shower, it is rarely more than 30 minutes long.',
  },
  myanmar: {
    months:  'November–February',
    summary: 'The cool, dry period from November to February offers the most comfortable conditions for exploring Bagan\'s thousands of temples, Inle Lake\'s floating villages, and the ancient royal city of Mandalay. Hot air balloon rides over Bagan are available exclusively in this season.',
    avoid:   'The monsoon (May–October) brings intense heat and rain before the rains, with some roads becoming impassable. March and April are extremely hot throughout the country.',
    tip:     'The Tazaungdaing Festival of Lights in November and December\'s cooler highland temperatures make late autumn the sweet spot for visiting.',
  },
  laos: {
    months:  'November–March',
    summary: 'The cool, dry season is the best time to visit Luang Prabang\'s UNESCO-protected streets, the Mekong River valley, and the Plain of Jars. The landscape is lush and rivers are navigable, and the popular Alms-giving ceremony at dawn is most atmospheric in the cooler mornings.',
    avoid:   'April is intensely hot, while the monsoon (May–October) brings flooding to low-lying areas, though the countryside becomes strikingly green.',
    tip:     'Arrive in Luang Prabang before New Year (January 1) to avoid the high-season price surge while still enjoying good weather.',
  },
  philippines: {
    months:  'November–May',
    summary: 'The dry season across most of the Philippines brings sunny skies to the beaches of Palawan, the Chocolate Hills of Bohol, and the surf breaks of Siargao. Visibility is at its best for diving around Tubbataha Reef during the April–June liveaboard season.',
    avoid:   'June through October is typhoon season, with storms most likely tracking across the central and northern islands; the south (Mindanao, Palawan) is less affected.',
    tip:     'El Nido and Coron in Palawan are best visited January–March when the weather is most stable; book island-hopping boats in advance for December–January.',
  },
  nepal: {
    months:  'March–May and October–November',
    summary: 'Spring and autumn are the twin golden seasons for Nepal trekking, with stable weather, excellent mountain visibility, and rhododendrons in bloom across the Annapurna and Langtang regions in spring. The Everest Base Camp trek is most popular in October–November when the post-monsoon skies are crystal clear.',
    avoid:   'The monsoon (June–September) brings heavy rain and leeches to lower trekking trails, though experienced trekkers can access higher altitude routes. December–February is bitterly cold above 4,000m.',
    tip:     'Obtain your trekking permits and TIMS card in Kathmandu before heading to the trailhead; the process takes less than a day.',
  },
  bhutan: {
    months:  'March–May and September–November',
    summary: 'Spring offers rhododendron blooms across Bhutan\'s forested hillsides and the chance to attend the dramatic Paro Tsechu festival, when monks perform sacred masked dances beneath the Tiger\'s Nest monastery. Autumn\'s clear skies and cool temperatures provide outstanding Himalayan views.',
    avoid:   'The monsoon (June–August) brings heavy rains that close some mountain roads, though the valleys remain green and accessible.',
    tip:     'All foreign visitors must book through a licensed tour operator; the government\'s Sustainable Development Fee is the same year-round.',
  },
  'sri-lanka': {
    months:  'December–March (west coast); April–September (east coast)',
    summary: 'Sri Lanka\'s two coastlines are affected by opposite monsoons, making it a year-round destination overall. The west and south coasts (Galle, Mirissa, Colombo) are at their best from December to March, while Trincomalee and Arugam Bay on the east coast shine April through September.',
    avoid:   'The southwest monsoon (May–September) batters the west coast with rough seas, while the northeast monsoon (October–January) affects the east.',
    tip:     'Combine both coasts in one itinerary by starting in Galle in December and ending at the Cultural Triangle (Sigiriya, Kandy) which is good year-round.',
  },
  maldives: {
    months:  'November–April',
    summary: 'The northeast monsoon season brings calm seas, low humidity, and sunny skies to the Maldives, making it ideal for snorkelling, diving, and relaxing on overwater bungalows. Whale shark encounters off South Ari Atoll are most reliable from December to April.',
    avoid:   'The southwest monsoon (May–October) brings heavier rains and choppy seas, though many resorts remain open with reduced rates and the diving remains excellent.',
    tip:     'Book whale shark snorkelling excursions directly with your resort; they go out at dawn and the best sightings are early morning.',
  },
  mongolia: {
    months:  'June–September',
    summary: 'The brief Mongolian summer is the optimal window for horse trekking across the steppes, visiting nomadic ger camps, and experiencing the spectacular Naadam Festival of traditional sports in July. The landscape is lush, and Khövsgöl Lake in the north is at its most accessible.',
    avoid:   'Winters are brutally cold (down to −40°C), while the spring months (April–May) bring strong dust storms across the Gobi.',
    tip:     'Book your ger camp stays in advance for July (Naadam period) — the most popular camps fill months ahead.',
  },
  'north-korea': {
    months:  'April–May and September–October',
    summary: 'The spring cherry blossom season (April–May) and the comfortable autumn months are the most pleasant times to visit North Korea, when the scenery is attractive and temperatures are mild for sightseeing in Pyongyang and the surrounding countryside.',
    avoid:   'The monsoon (July–August) brings heavy rains and flooding to some areas, and winter temperatures are severe.',
    tip:     'All visits must be booked through an authorised tour operator; a small number of operators specialise in DPRK travel.',
  },
  taiwan: {
    months:  'October–December and February–April',
    summary: 'Autumn brings cooler, drier weather perfect for hiking Taroko Gorge and exploring Taipei\'s night markets, while spring offers comfortable temperatures and colourful cherry blossoms in Yangmingshan National Park. Both seasons avoid the summer heat and typhoon risk.',
    avoid:   'Typhoon season (July–October) can disrupt mountain hiking routes, and June–September is hot and humid throughout the island.',
    tip:     'The Alishan Forest Railway is best ridden before 8am to reach the sunrise viewing platform before the coaches arrive.',
  },
  'south-korea': {
    months:  'April–June and September–November',
    summary: 'Spring brings cherry blossoms to Seoul\'s Han River parks and Jeju Island, while autumn paints the Seoraksan and Naejangsan national parks in brilliant reds and yellows. Both seasons offer excellent conditions for hiking, food exploration, and temple stays.',
    avoid:   'July and August are oppressively hot and humid, with the Changma monsoon delivering extended rain periods. The Chuseok and Lunar New Year holidays cause extreme transport congestion.',
    tip:     'Seoul\'s palaces are free on the last Wednesday of each month; many budget guesthouses in the Hongdae and Insadong areas book out for the Cherry Blossom Festival weekend.',
  },
  cambodia: {
    months:  'November–April',
    summary: 'The cool dry season is ideal for Angkor Wat, with manageable heat, clear skies, and sunset lighting that turns the ancient sandstone towers a vivid gold. The Tonlé Sap Lake is at its receding stage in winter, concentrating wildlife in smaller areas.',
    avoid:   'May through October is the wet season; while Angkor itself remains accessible, some rural roads and jungle trails become impassable.',
    tip:     'A three-day Angkor pass offers the best value; start with the outer temples on day one when you have the most energy.',
  },
  india: {
    months:  'October–March',
    summary: 'The Indian winter is the prime season for the Golden Triangle (Delhi, Agra, Jaipur), Kerala\'s backwaters, and Goa\'s beaches. The Himalayas (Ladakh, Manali) are best visited May–September when mountain roads are open.',
    avoid:   'April and May bring intense pre-monsoon heat across the north; the monsoon (June–September) makes many tourist roads muddy, though Kerala\'s backwaters and Rajasthan\'s havelis are accessible year-round.',
    tip:     'Taj Mahal entry is limited to timed slots in certain areas — pre-book online to avoid the long ticket queues.',
  },
  turkey: {
    months:  'April–June and September–October',
    summary: 'Spring and early autumn offer warm, sunny days ideal for exploring Istanbul\'s mosques and bazaars, the travertine pools of Pamukkale, and the fairy chimneys of Cappadocia without the summer heat. Hot air balloon rides over Cappadocia operate year-round but visibility is best in spring and autumn.',
    avoid:   'July and August bring intense heat across the interior and Aegean coast, with long queues at major sites like Ephesus and the Blue Mosque.',
    tip:     'Book hot air balloon rides over Cappadocia at least two weeks ahead in peak spring season; April sunrise flights are particularly magical.',
  },
  oman: {
    months:  'October–April',
    summary: 'Oman\'s cooler winter months are ideal for exploring the souks of Muscat, the mountain villages of the Al Hajar range, and the desert camps of the Wahiba Sands. The frankincense-scented Salalah region is spectacularly green and lush during the Khareef monsoon (July–September).',
    avoid:   'May through September sees temperatures exceeding 45°C in Muscat and the coastal lowlands — outdoor sightseeing becomes extremely challenging.',
    tip:     'Salalah in July–August, while hot, is the one time of year it turns green due to the Arabian Peninsula\'s only monsoon; the contrast with the rest of Oman is striking.',
  },
  'united-arab-emirates': {
    months:  'November–March',
    summary: 'The Gulf winter brings comfortable temperatures (20–30°C) perfect for Dubai\'s outdoor souks, Abu Dhabi\'s Sheikh Zayed Mosque, and desert dune safari camps. Many outdoor festivals, sporting events, and concerts are held November through March.',
    avoid:   'June through September brings extreme heat (above 45°C) and high humidity that makes outdoor activities uncomfortable; most activity moves indoors.',
    tip:     'Desert safari bookings should be made at least a day in advance; sunset camps with camel rides fill quickly during the cooler months.',
  },
  'saudi-arabia': {
    months:  'October–April',
    summary: 'The cooler months provide the best conditions for exploring the rock tombs of Hegra (AlUla), the ancient Nabataean sites, and the old quarter of Diriyah near Riyadh. The winter season also coincides with Saudi Arabia\'s growing calendar of cultural events and outdoor festivals.',
    avoid:   'May through September is extremely hot across the interior; the pilgrimage months of Dhul Hijja see Mecca and Medina fully restricted to Muslims.',
    tip:     'AlUla is best explored on a guided 4WD tour; early booking is advisable as the site has limited daily visitor capacity.',
  },
  qatar: {
    months:  'November–March',
    summary: 'Qatar\'s winter months are ideal for exploring Souq Waqif, the Museum of Islamic Art, and the desert dunes of the Inland Sea near the Saudi border. Major sporting events and cultural festivals concentrate in this period.',
    avoid:   'Summer months (June–September) are oppressively hot and humid, making any outdoor exploration uncomfortable.',
    tip:     'The Inland Sea (Khor Al Adaid) is best visited on a 4WD desert safari; overnight dune camping is available from reputable operators in Doha.',
  },
  jordan: {
    months:  'March–May and September–November',
    summary: 'Spring and autumn bring comfortable temperatures to Petra\'s rose-red canyon, Wadi Rum\'s desert camps, and the Dead Sea resort hotels. The desert blooms briefly in spring, and Petra by Candlelight — an evening walking experience — is most atmospheric in the cooler months.',
    avoid:   'July and August bring extreme desert heat to Petra and Wadi Rum, making the long walks between monuments draining even in the early morning.',
    tip:     'A Jordan Pass (available online) covers your visa fee and entry to 40+ sites including Petra; it pays for itself if you stay more than three days.',
  },
  israel: {
    months:  'March–May and October–November',
    summary: 'Spring and autumn offer the most pleasant temperatures for walking Jerusalem\'s Old City, floating in the Dead Sea, and hiking the Makhtesh Ramon crater. April and May bring wildflowers to the Galilee hills.',
    avoid:   'July and August are hot and crowded, particularly in Tel Aviv and Eilat; the major Jewish holidays (Rosh Hashana, Yom Kippur, Passover) close many sites and services.',
    tip:     'Shabbat (Friday sunset to Saturday sunset) sees much of Jerusalem and Tel Aviv slow down — plan museum visits and restaurant bookings around this weekly pause.',
  },
  georgia: {
    months:  'May–June and September–October',
    summary: 'The shoulder seasons offer green landscapes, good hiking conditions in the Caucasus mountains, and pleasant temperatures in Tbilisi\'s old city and the Kakheti wine region. The Rtveli grape harvest festival in September–October is one of Georgia\'s most joyful annual events.',
    avoid:   'July and August see significant domestic tourism crowds and higher prices in Batumi on the Black Sea coast; mountain roads above 2,000m are closed from November to May.',
    tip:     'Svaneti (Mestia) in June is outstanding for hiking before the July tourist rush; the horse-riding routes through the Caucasus highlands are best in late May.',
  },
  armenia: {
    months:  'April–June and September–October',
    summary: 'Spring brings wildflowers and mild temperatures ideal for exploring Yerevan\'s brandy culture, the Geghard Monastery carved into a canyon cliff, and the dramatic Debed Canyon monasteries of the north. Autumn offers fruit and wine harvest activities across the Ararat Valley.',
    avoid:   'Yerevan summers (July–August) can be hot and dusty; mountain roads in the north may be snowbound December through March.',
    tip:     'Yerevan\'s Sunday Vernissage flea market near Republic Square is best in spring and autumn; artefacts, carpets, and locally made brandy are all available.',
  },
  azerbaijan: {
    months:  'April–June and September–October',
    summary: 'The temperate shoulder seasons are best for Baku\'s walled Old City, the mud volcanoes east of the capital, and the mountain villages of the Sheki region. The Novruz spring festival (March) brings the entire country alive with bonfires and traditional food.',
    avoid:   'July and August can be hot and humid along the Caspian coast; winter in the high Caucasus closes some mountain routes.',
    tip:     'The mountain town of Sheki is best visited in autumn when the walnuts and persimmons are harvested and the bazaar is at its most colourful.',
  },
  kazakhstan: {
    months:  'May–September',
    summary: 'Kazakhstan\'s brief warm season is the window for horse trekking in the Tian Shan mountains, camping on the shores of Lake Kolsai, and exploring the canyons of Charyn. The steppe is bright green in May–June before turning golden later in summer.',
    avoid:   'Winters on the Kazakh steppe are brutal, with temperatures below −30°C; spring (March–April) sees the steppe thaw into muddy grassland.',
    tip:     'Almaty is an excellent base for day trips to the Ili-Alatau National Park; the Medeu skating rink is open in winter for those who visit outside the trekking season.',
  },
  kyrgyzstan: {
    months:  'June–September',
    summary: 'The Central Asian summer transforms Kyrgyzstan\'s alpine meadows into a sea of wildflowers, and the high mountain passes (Torugart, Irkeshtam) open for travel into China and Tajikistan. The jailoos (high summer pastures) with their nomadic yurt camps are at their most welcoming in July and August.',
    avoid:   'The passes are closed from October to May, and winter temperatures at altitude can be life-threatening without proper preparation.',
    tip:     'The World Nomad Games (held every two years, usually August–September) is one of the most spectacular cultural events in Central Asia — worth timing a visit around.',
  },
  uzbekistan: {
    months:  'March–May and September–November',
    summary: 'The spring and autumn seasons offer the most pleasant conditions for walking the turquoise-tiled Registan in Samarkand, exploring the labyrinthine alleys of Bukhara\'s old city, and walking the walled streets of Khiva. The spring rose markets are a sensory highlight.',
    avoid:   'July and August see temperatures above 40°C in the desert cities of Bukhara and Khiva, making the sightseeing physically demanding.',
    tip:     'The Samarkand–Bukhara–Khiva route is best done by high-speed train (Afrosiyob) in spring — the full circuit is manageable in five to seven days.',
  },
  pakistan: {
    months:  'April–June and September–October',
    summary: 'Spring and autumn offer the best windows for trekking in the Karakoram, exploring the Hunza Valley orchards and ancient Baltit Fort, and visiting the Gandharan Buddhist ruins of Taxila. The Karakoram Highway is fully open from May to October.',
    avoid:   'Monsoon rains (July–August) can trigger landslides on the Karakoram Highway; the summer heat in Lahore and Karachi is extreme.',
    tip:     'K2 base camp treks require a permit from the Pakistan Alpine Club in Islamabad; the trekking season runs June through August for experienced mountaineers.',
  },
  'timor-leste': {
    months:  'May–October',
    summary: 'The dry season offers calm seas for diving the extraordinary reefs of the Coral Triangle, and dry mountain roads for exploring traditional Timorese villages. The underwater visibility around Dili is exceptional from June to October.',
    avoid:   'The wet season (November–April) brings heavy rains and rough seas that disrupt dive operations and make mountain roads impassable.',
    tip:     'Dili\'s Cristo Rei headland and the Japanese tunnel network are accessible year-round — combine with a dive day trip for an excellent two-day itinerary.',
  },
  bangladesh: {
    months:  'October–March',
    summary: 'The cool, dry winter months are the best for navigating the Sundarbans mangrove delta, visiting the UNESCO-listed mosques of Bagerhat, and attending the vibrant Pohela Boishakh Bengali New Year celebrations in April. The hill tracts of Sylhet are particularly beautiful with fresh green tea gardens in winter.',
    avoid:   'The monsoon (June–September) floods large areas of the delta, though boat-based travel through flooded agricultural landscapes has its own appeal.',
    tip:     'River journeys on the paddle steamers between Dhaka and Khulna are one of Bangladesh\'s most atmospheric travel experiences — book bunk berths ahead.',
  },
  brunei: {
    months:  'December–April',
    summary: 'The drier months offer the most comfortable conditions for exploring the Sultan Omar Ali Saifuddien Mosque, the water village of Kampong Ayer, and the remarkably intact primary rainforest of Temburong National Park. Ulu Temburong requires a boat journey through mangroves and is closed during heavy rain.',
    avoid:   'The monsoon season (October–March) brings heavy afternoon rains, though Brunei\'s small size and excellent indoor attractions make it manageable year-round.',
    tip:     'The Ulu Temburong National Park requires a guided day trip booked through a Bandar Seri Begawan operator — it is one of the region\'s finest untouched rainforest experiences.',
  },

  // ── Europe ───────────────────────────────────────────────────────────────

  france: {
    months:  'April–June and September–October',
    summary: 'The shoulder seasons offer Paris at its most charming — without July\'s intense heat and tourist volumes — alongside the lavender fields of Provence in July and the grape harvest season in Bordeaux and Burgundy in September. Spring brings blooming orchards to Normandy and the Loire Valley châteaux.',
    avoid:   'July and August see peak crowds at every major site, with the Louvre, Versailles, and Mont Saint-Michel particularly intense; many Parisians leave the city in August, closing some local restaurants.',
    tip:     'The Musée d\'Orsay and the Palace of Versailles both require timed-entry booking online; same-day tickets often sell out by mid-morning in high season.',
  },
  germany: {
    months:  'May–September',
    summary: 'The German summer brings long daylight hours, beer garden culture, and the best conditions for exploring Bavaria\'s Alps, the Rhine Valley\'s castles, and the outdoor Christmas markets that begin in late November. Berlin\'s outdoor bar and festival scene is particularly vibrant from June to August.',
    avoid:   'October\'s Oktoberfest (late September–early October) makes Munich hotels extremely expensive and crowded; the Christmas market season (December) is popular but cold.',
    tip:     'The Romantic Road between Würzburg and Füssen is best by cycle or self-drive in May–June; most towns on the route can be seen in a week.',
  },
  italy: {
    months:  'April–June and September–October',
    summary: 'Spring and autumn strike the perfect balance in Italy — comfortable temperatures for Rome\'s Colosseum and Florence\'s Uffizi, golden light on Venice\'s canals, and the harvest season in Tuscany and Piedmont bringing truffles, wine, and olive oil to local markets.',
    avoid:   'July and August are brutally hot in Rome and Florence, with enormous queues at the Vatican and the major museums; Venice in summer is extremely crowded and humid.',
    tip:     'The Vatican Museums require advance online booking year-round; the early morning 7am opening slot is consistently the least crowded.',
  },
  spain: {
    months:  'March–May and September–November',
    summary: 'Spring brings mild temperatures and wildflowers to Andalucía\'s white villages, Semana Santa Easter processions, and the Feria de Abril in Seville. Autumn is superb for the Pyrenean trails, Basque pintxos bars in San Sebastián, and the uncrowded beaches of the Costa Verde.',
    avoid:   'July and August see extreme heat across Andalucía (40°C+) and intense beach crowds along the Costa del Sol; Ibiza and Mallorca are packed and expensive.',
    tip:     'The Camino de Santiago is most enjoyable in May and September — book your pilgrim hostel (albergue) berths online for the first few stages to secure a bed.',
  },
  'united-kingdom': {
    months:  'May–September',
    summary: 'The British summer offers the best chance of decent weather for exploring the Scottish Highlands, the Lake District, and London\'s outdoor markets and gardens. June brings the longest days, with sunset after 10pm in Scotland, and July and August are peak season for outdoor theatre and festivals.',
    avoid:   'Bank holiday weekends (particularly in August) see the National Parks extremely crowded; some Highland roads experience traffic jams in summer for the first time.',
    tip:     'The Edinburgh Festival Fringe (August) is the world\'s largest arts festival; book accommodation in Edinburgh 6–12 months ahead for the Fringe period.',
  },
  ireland: {
    months:  'May–September',
    summary: 'The Irish summer offers the best chance of dry weather for walking the Cliffs of Moher, driving the Ring of Kerry, and exploring the prehistoric Newgrange monument. June and July have the longest daylight hours — dusk falls after 10pm — creating long evenings for outdoor pubs.',
    avoid:   'October through April brings frequent Atlantic rain and wind; the west coast in particular can have several consecutive days of overcast, wet weather.',
    tip:     'The Wild Atlantic Way coastal drive is best done south to north in one to two weeks; starting in Kinsale and ending in Donegal.',
  },
  switzerland: {
    months:  'June–September and December–March',
    summary: 'Summer is the season for hiking the Bernese Oberland, taking the Glacier Express rail journey, and walking above the clouds near Grindelwald and Zermatt. Winter transforms the same landscape into one of Europe\'s finest skiing destinations, with the Jungfrau and Verbier resorts at their peak.',
    avoid:   'The shoulder months of November and April can be grey and rainy in the valleys, with variable conditions at altitude.',
    tip:     'The Swiss Travel Pass offers unlimited train, bus, and lake boat travel — essential value for a multi-city tour and worth buying before arrival.',
  },
  austria: {
    months:  'May–September and December–March',
    summary: 'Austrian summers fill Vienna\'s café terraces and the Sound of Music landscapes of Salzburg with warm, sunny days. Winter sees the Alps transformed for skiing in Innsbruck and Kitzbühel, and the Christmas markets in Vienna, Graz, and Salzburg are among Europe\'s finest.',
    avoid:   'Vienna in July and August can be very hot; April and November see grey, rainy days in the valleys while the mountain passes can still be snowbound.',
    tip:     'The Vienna City Card covers all public transport and offers discounts at major museums; buy a 48- or 72-hour card to maximise value.',
  },
  greece: {
    months:  'April–June and September–October',
    summary: 'The shoulder season allows you to enjoy the Acropolis of Athens, the sunset from Santorini\'s Oia village, and the Minoan ruins of Crete without the intense heat or July/August peak crowds. Island ferries run reliably and the beaches are uncrowded but warm.',
    avoid:   'Mid-July to mid-August is the peak of summer heat and tourist volumes, particularly on Santorini, Mykonos, and the most popular Crete resorts; accommodation costs double or triple.',
    tip:     'Ferry inter-island passes can be bought on arrival in Piraeus; book your Santorini caldera-view accommodation at least three months ahead for May–October.',
  },
  portugal: {
    months:  'April–October',
    summary: 'Portugal enjoys a long, warm season ideal for Lisbon\'s tram rides and pastéis de nata, Porto\'s Douro wine cellars, and the beaches of the Algarve. The shoulder months of April, May, September, and October offer the best balance of warm weather, lighter crowds, and lower prices.',
    avoid:   'July and August see the Algarve beaches and Lisbon\'s tourist quarter extremely crowded; accommodation prices in the Algarve peak significantly.',
    tip:     'Sintra is best visited on a weekday in spring — the palaces and Pena Park are genuinely uncrowded before 9am and the golden light on the towers is outstanding.',
  },
  netherlands: {
    months:  'April–May and September',
    summary: 'Spring is peak season in the Netherlands, when the Keukenhof tulip gardens near Lisse are open (late March–mid-May) and Amsterdam\'s canal-side trees burst into flower. September offers mild temperatures, cycling weather, and the harvest season for Dutch gouda and new herring.',
    avoid:   'July and August are busy and humid in Amsterdam; school holidays from the Netherlands and neighbouring Germany see long queues at the Anne Frank House and Rijksmuseum.',
    tip:     'The Rijksmuseum and Anne Frank House both require advance online booking (often weeks ahead in peak season); the Keukenhof tulip gardens are open only from late March to mid-May.',
  },
  belgium: {
    months:  'May–September',
    summary: 'Belgian summers allow full appreciation of Bruges\'s canal city, Brussels\'s Grand Place, and the Ardennes forest cycling routes. July brings the Belgian fête nationale and beer festival season, while September sees the Ghent and Brussels cultural calendars at their richest.',
    avoid:   'October through March brings frequent rain and grey skies, though Belgium\'s indoor attractions — chocolate shops, breweries, and museums — remain excellent year-round.',
    tip:     'The Bruges canal boat tours are best in early morning before 10am when the light and the crowds are both at their best.',
  },
  czech: {
    months:  'April–June and September–October',
    summary: 'Prague in spring and early autumn is one of Europe\'s most magical experiences, with the Charles Bridge free of summer crowds, the castle gardens in bloom, and the golden light on Gothic spires at dusk.',
    avoid:   'July and August see the Old Town Square extremely crowded with tour groups; January and February are cold but atmospheric for those who don\'t mind the chill.',
    tip:     'The National Museum and the Schwarzenberg Palace are often overlooked but offer excellent exhibits with no queuing.',
  },
  czechia: {
    months:  'April–June and September–October',
    summary: 'Prague in spring and early autumn is one of Europe\'s most magical experiences, with the Charles Bridge and Old Town Square manageable without summer\'s intense crowds. The castle gardens bloom spectacularly in May, and autumn foliage in the Bohemian Switzerland national park is outstanding.',
    avoid:   'July and August bring crowds that fill the medieval lanes of the old town to capacity; December and January are cold but the Christmas markets offer compensation.',
    tip:     'Cesky Krumlov is a superb day trip from Prague in spring; arrive by the first bus to experience the castle and old town before the day tours arrive.',
  },
  hungary: {
    months:  'April–June and September–October',
    summary: 'Spring and autumn bring the most pleasant temperatures to Budapest, when the Thermal Spa culture thrives, the Danube Bend is at its greenest, and the great outdoor concerts in Buda Castle gardens take place. The Budapest Spring Festival in April is one of Central Europe\'s finest classical music events.',
    avoid:   'July and August can be very hot in Budapest; the Ruin Bar district in Pest becomes extremely crowded on summer nights.',
    tip:     'The Széchenyi and Gellért thermal baths are open year-round and most enjoyable on a cool autumn morning when the steam rises above the outdoor pools.',
  },
  poland: {
    months:  'May–September',
    summary: 'Polish summers offer warm, long days ideal for Kraków\'s Wawel Castle and the Kazimierz Jewish Quarter, the reconstructed grandeur of Warsaw\'s Old Town, and hiking in the Tatra Mountains near Zakopane. The Wroclaw Christmas market (late November–December) is one of Europe\'s finest.',
    avoid:   'Winter in central Poland (December–February) is cold and grey; the Baltic coast beaches are unseasonably crowded in July and August.',
    tip:     'Auschwitz-Birkenau is best visited independently by bus from Kraków rather than by group tour; arrive early to access the areas before the large guided groups.',
  },
  croatia: {
    months:  'May–June and September',
    summary: 'The shoulder months surrounding July–August peak season offer the Dalmatian coast, Dubrovnik\'s walled Old Town, and Plitvice\'s turquoise lakes at their most beautiful without the intense July–August crowds. May in Istria is particularly lovely for truffle hunting and cycling.',
    avoid:   'July and August see Dubrovnik essentially at capacity; hotel and ferry prices peak dramatically and the Old Town is extremely crowded.',
    tip:     'Dubrovnik\'s cable car to Mount Srđ offers panoramic views of the old walled city at sunset — arrive 45 minutes before sunset for the golden hour light.',
  },
  denmark: {
    months:  'May–August',
    summary: 'Scandinavian summers are short but glorious, with long daylight hours, Copenhagen\'s cycling culture at its best, and the castle islands of North Zealand fully open to visitors. Midsummer (June) sees concerts, beach bonfires, and late-night golden light until 10pm.',
    avoid:   'September through April is cold and dark; the tourist calendar essentially ends after summer though Copenhagen\'s restaurant and design scene is year-round.',
    tip:     'Rent a bicycle in Copenhagen — the city\'s cycling network is the best in Europe and most major sites are easily reached by bike from the centre.',
  },
  norway: {
    months:  'June–August (midnight sun); November–February (Northern Lights)',
    summary: 'Norway has two distinct peak seasons: the summer midnight sun, when the fjords are at their most spectacular and the Lofoten Islands glow at all hours; and the winter Northern Lights season above the Arctic Circle, when Tromsø and Alta host aurora chasing, dog sledding, and reindeer sleigh rides.',
    avoid:   'The shoulder months of October and April see reduced boat services on some fjords and variable weather; spring snow melts can make mountain hikes muddy.',
    tip:     'Bergen is the gateway to the fjords — the Flåm Railway and the Nærøyfjord UNESCO cruise can both be done as a loop from Bergen in a single day.',
  },
  sweden: {
    months:  'June–August and December–February (Lapland)',
    summary: 'Swedish summers are long and luminous, with Stockholm\'s archipelago, Gotland\'s medieval Visby, and the Kungsleden hiking trail in Lapland all at their finest. Winter in Swedish Lapland offers dog sledding, the iconic Icehotel, and the best Northern Lights viewing in Scandinavia.',
    avoid:   'October through April in southern Sweden is cold and dark; the summer midsommar celebrations (June) bring the highest hotel prices.',
    tip:     'The Gothenburg–Stockholm train passes through some of Sweden\'s most picturesque coastal and lake scenery — book first class on the SJ train for a comfortable journey.',
  },
  finland: {
    months:  'June–August (summer); November–March (Lapland winter)',
    summary: 'Finland\'s midnight sun summer is perfect for Helsinki\'s Baltic islands, the lake district of Saimaa, and hiking the Kevo river canyon in Lapland. Winter brings reindeer safaris, cross-country skiing across frozen lakes, and the Finnish sauna at its most atmospheric.',
    avoid:   'The brief, cold autumn (September–October) and dark spring (March–April) are the least rewarding times outside of dedicated husky or ski trips.',
    tip:     'The Rovaniemi Santa Claus Village in Lapland is popular year-round; winter visits (November–January) for the Christmas lights and reindeer sleigh rides are the most magical.',
  },
  iceland: {
    months:  'June–August (midnight sun); November–March (Northern Lights)',
    summary: 'Iceland\'s summer is the season for its full natural spectacle — waterfalls in full flow, the Laugavegur hiking trail at its most accessible, puffin watching on the Westfjords, and the midnight sun casting a golden light across volcanic landscapes. Winter, despite its darkness, offers the Northern Lights and a unique sub-Arctic atmosphere.',
    avoid:   'The F-roads (highland tracks requiring 4WD) are only passable July through September; the Landmannalaugar hot spring hike requires the roads to be officially open.',
    tip:     'The Golden Circle (Þingvellir, Geysir, Gullfoss) can be done as a day trip from Reykjavík; add Kerið crater and Friðheimar greenhouse for a fuller experience.',
  },
  romania: {
    months:  'May–September',
    summary: 'Romanian summers offer the painted monasteries of Bucovina, the medieval citadels of Transylvania, and the Black Sea coast resort towns at their most accessible. The Transfăgărășan mountain highway opens in June and offers one of the world\'s great driving experiences.',
    avoid:   'The Black Sea coast is extremely crowded in July and August; mountain roads in the Carpathians can be snow-covered until May.',
    tip:     'Sighișoara\'s medieval walled city is best visited in May or September before the July Medieval Festival crowds; the citadel walls at dawn are outstanding.',
  },
  bulgaria: {
    months:  'April–June and September–October',
    summary: 'Spring brings the Rose Festival in Kazanlak (May–June) when Bulgaria\'s Valley of Roses is harvested, alongside perfect hiking conditions in the Rhodope and Rila mountain ranges. Autumn offers warm Black Sea beaches with fewer crowds than summer.',
    avoid:   'July and August see the Black Sea resorts overcrowded with domestic and Romanian visitors; the ski resorts of Bansko are busiest January–March.',
    tip:     'Rila Monastery (a UNESCO site) is best visited early morning before the coach tours arrive from Sofia; it is only 2 hours by car from the capital.',
  },
  serbia: {
    months:  'April–June and September–October',
    summary: 'Serbian spring and autumn offer pleasant temperatures for Belgrade\'s fortress and riverside kafanas, the Drvengrad village of Emir Kusturica in the Tara mountains, and the Derdap Gorge — the "Iron Gates" of the Danube.',
    avoid:   'July and August can be very hot in Belgrade; the Exit Festival in July brings the city to life but also sees accommodation prices spike.',
    tip:     'Novi Sad makes an excellent day trip from Belgrade — the Petrovaradin Fortress and the Danube promenade are highlights best seen in late afternoon light.',
  },
  montenegro: {
    months:  'May–June and September',
    summary: 'Montenegro\'s shoulder season offers the Bay of Kotor\'s medieval walled town and UNESCO monasteries, Durmitor\'s mountain hikes, and the Adriatic beaches without the August peak-season prices. The old town of Budva is quieter and more accessible in May and June.',
    avoid:   'July and August see Montenegrin beach resorts at capacity; coastal road traffic jams and accommodation shortages are common in the peak summer fortnight.',
    tip:     'The Black Lake in Durmitor National Park is a spectacular hiking destination in June; the trail takes about 2 hours and offers views of Bobotov Kuk peak.',
  },
  slovenia: {
    months:  'May–September',
    summary: 'Slovenia\'s compact beauty — Lake Bled\'s island church, Predjama Castle built into a cliff, and the Soča River Valley\'s turquoise gorges — is most accessible in summer. The Triglav National Park\'s hiking trails are fully open from June through September.',
    avoid:   'The Christmas and New Year period sees Lake Bled very busy with European visitors; July and August lake kayaking gets crowded.',
    tip:     'Lake Bohinj, 20km from Bled, is just as beautiful and receives far fewer visitors; it is ideal for swimming, kayaking, and hiking without the selfie crowds.',
  },
  latvia: {
    months:  'June–August',
    summary: 'Latvian summers offer Riga\'s Art Nouveau streets, Jūrmala\'s pine-backed beach resort (a 20-minute train ride from the capital), and the Gauja river valley\'s medieval castles under long golden evenings. The Midsommar festival (June 23) is celebrated with bonfires and traditional songs across the country.',
    avoid:   'October through March is cold, dark, and wet; many outdoor attractions operate only June–August.',
    tip:     'The Rundale Palace (Latvia\'s Versailles) is best visited in early summer when the formal French gardens are in bloom and the guided tours are less crowded.',
  },
  estonia: {
    months:  'June–August',
    summary: 'The Baltic summer brings warm days to Tallinn\'s perfectly preserved medieval Old Town, the wild Lahemaa National Park coastline, and the island of Saaremaa\'s Kuressaare Castle. The Old Town Music Festival and the Tallinn Film Festival both take place in summer.',
    avoid:   'October through April is cold, dark, and sees few tourists; the Christmas Market in December is an exception and draws visitors from across the region.',
    tip:     'Tallinn\'s Old Town is best explored on foot in the early morning before the cruise ship passengers arrive — the cobbled streets and merchant houses are extraordinary at 7am.',
  },
  lithuania: {
    months:  'June–August',
    summary: 'Lithuanian summers are warm and bright, with Vilnius\'s baroque old town, the Curonian Spit\'s dune landscape (a UNESCO site), and Trakai Island Castle all at their most photogenic. The Jūratė and Kastytis beach culture on the Baltic coast is at its liveliest in July.',
    avoid:   'October through April sees most of Lithuania\'s outdoor attractions close; the winters are cold and dark though Vilnius\'s Christmas market is recommended.',
    tip:     'Trakai Island Castle is best visited by kayak from Trakai town; rentals are available May–September and the approach by water is dramatically different from the road.',
  },
  malta: {
    months:  'April–June and September–October',
    summary: 'Spring and early autumn offer pleasantly warm temperatures for exploring Valletta\'s baroque fortifications, the ancient megalithic temples of Ġgantija, and the Blue Lagoon of Comino — all without July\'s intense heat and crowds.',
    avoid:   'July and August see the Blue Lagoon on Comino overrun with day-trippers and the Mdina Silent City at capacity; temperatures can exceed 35°C.',
    tip:     'The Hal Saflieni Hypogeum — a 5,000-year-old underground temple — has strictly limited daily visitor numbers; book the timed-entry ticket online weeks in advance.',
  },
  luxembourg: {
    months:  'May–September',
    summary: 'Luxembourg\'s mild European summers are ideal for exploring the gorge-straddling Old Town, the castles of the Ardennes Mullerthal trail, and the Moselle valley vineyards at the German border. The National Day on June 23 fills the capital with celebrations and free concerts.',
    avoid:   'November through March is cold and grey; the city is quiet outside of December\'s Christmas market.',
    tip:     'The Mullerthal Trail ("Little Switzerland") offers 3–5 day hiking routes through dramatic rock formations; the full route is manageable over a long weekend with guesthouse stays.',
  },
  monaco: {
    months:  'April–June and September–October',
    summary: 'Monaco\'s glamorous shoulder season avoids the extreme summer heat while still offering the full Monte Carlo Casino, Palais Princier, and Oceanographic Museum experience. The Monaco Grand Prix in May is one of the world\'s great sporting spectacles if you can secure a ticket.',
    avoid:   'July and August are extremely crowded with superyacht visitors; the Principality\'s small size makes the summer heat and congestion intense.',
    tip:     'Monaco can be visited as a day trip from Nice (27 minutes by train) — the combination of Monte Carlo, the palace, and the Oceanographic Museum fills a comfortable day.',
  },
  'san-marino': {
    months:  'April–October',
    summary: 'San Marino\'s hilltop medieval towers and panoramic views over the Adriatic coast of Rimini are best enjoyed in the long days of the Italian spring and summer season. The September medieval festival (Palio delle Balestre) is a spectacular archery tournament between the city\'s neighbourhoods.',
    avoid:   'November through March sees the hilltop castle in cloud and cold; many shops and restaurants close outside the tourist season.',
    tip:     'San Marino is most easily accessed by bus from Rimini on the Italian Adriatic coast; a half-day from Rimini is enough to see the three towers and the historic centre.',
  },
  'north-macedonia': {
    months:  'May–September',
    summary: 'North Macedonia\'s warm summers are perfect for Lake Ohrid\'s waterfront Byzantine churches, rowing to the monastery of St. Naum, and the café culture of Skopje\'s bazaar neighbourhood. Mavrovo National Park is best for hiking June through September.',
    avoid:   'July and August see significant domestic tourism on Lake Ohrid; the lakeside hotels and restaurants are crowded and prices rise significantly.',
    tip:     'Matka Canyon, 15km from Skopje, is an outstanding half-day natural attraction — a gorge with cave access, kayaking, and hiking above dramatic limestone cliffs.',
  },
  kosovo: {
    months:  'May–September',
    summary: 'Kosovo\'s brief summer season brings good conditions for hiking the Accursed Mountains (Prokletije) and visiting the medieval monasteries of Visoki Dečani and Gračanica. The capital Pristina\'s café culture and street art scene are vibrant year-round.',
    avoid:   'Winter road conditions in the Albanian Alps can close mountain passes; November through March sees most outdoor activities suspended.',
    tip:     'The Rugova Canyon near Peja (Peć) offers outstanding hiking with a cable car and marked trails — combine with a visit to the Patriarchate of Peć monastery nearby.',
  },
  moldova: {
    months:  'May–September',
    summary: 'The Moldovan summer brings warm, sunny conditions ideal for visiting the Cricova and Mileștii Mici wine cellars (the world\'s two largest), the medieval Soroca fortress on the Dniester River, and the unusual Transnistria breakaway region.',
    avoid:   'November through March is cold and the countryside is somewhat dreary; the wine cellars are accessible year-round but summer is more pleasant for vineyard walks.',
    tip:     'The Mileștii Mici wine cellar — over 200km of underground wine tunnels — requires advance booking and a car; tours depart from the cellar gate rather than Chișinău.',
  },
  'bosnia-and-herzegovina': {
    months:  'May–September',
    summary: 'Bosnian summers bring warm days perfect for Mostar\'s diving from the Stari Most bridge, Sarajevo\'s covered baščaršija bazaar, and hiking in the Sutjeska National Park primeval forest. The Rafting Championships on the Neretva River take place in summer.',
    avoid:   'Mostar and Sarajevo in July and August see significant tourist crowds; the mountain roads in Sutjeska can be snowbound October through April.',
    tip:     'Sarajevo is best explored on foot — the transition point between the Ottoman and Austro-Hungarian quarters is marked by a line across the pavement in the Baščaršija.',
  },
  belarus: {
    months:  'May–September',
    summary: 'Belarus\'s brief summer season offers Minsk\'s impressive Soviet-era boulevards and the Bialowieza Primeval Forest (shared with Poland) — one of Europe\'s last ancient forests, home to European bison.',
    avoid:   'Winter (December–March) is cold and dark with limited daylight; outdoor attractions outside Minsk are largely inaccessible.',
    tip:     'The Mir Castle and Nesvizh Palace are two UNESCO sites east of Minsk reachable in a single day by car; both are remarkable examples of Eastern European renaissance architecture.',
  },
  ukraine: {
    months:  'May–September',
    summary: 'The Ukrainian summer brings warm conditions for Kyiv\'s golden-domed monastery complex, the baroque streets of Lviv\'s UNESCO old town, and the Carpathian mountain hiking season. The country has a rich festival culture that peaks in summer.',
    avoid:   'Winter in Ukraine is bitterly cold, particularly in the northeast; November through March sees many outdoor attractions reduced.',
    tip:     'Lviv\'s chocolate and coffee culture is extraordinary year-round; the city can be explored on foot in two days and is among Eastern Europe\'s most atmospheric urban environments.',
  },
  'vatican-city': {
    months:  'April–May and September–October',
    summary: 'Spring and early autumn offer the Sistine Chapel and St Peter\'s Basilica in pleasant temperatures without peak summer queues. Papal audiences (held Wednesday mornings when the Pope is in residence) are particularly meaningful visits during these seasons.',
    avoid:   'July and August see the Vatican Museums in their most crowded state; summer temperatures in Rome make the long outdoor queues uncomfortable.',
    tip:     'Sistine Chapel and Vatican Museums require advance online timed-entry booking; the "early riser" 7am opening slot is consistently the least crowded.',
  },
  liechtenstein: {
    months:  'May–October',
    summary: 'Liechtenstein\'s hiking season is the best time to visit, with marked trails above Vaduz and the Fürstensteig ridge walk offering spectacular views over the Rhine Valley. The Kunstmuseum Liechtenstein in Vaduz houses an impressive collection of modern and contemporary art.',
    avoid:   'November through April sees most hiking trails snow-covered and the smaller alpine villages quiet.',
    tip:     'You can get your passport stamped at the Vaduz Tourist Office for a small fee — a novelty for those who collect stamps in one of Europe\'s smallest countries.',
  },
  andorra: {
    months:  'December–April (skiing); July–September (hiking)',
    summary: 'Andorra has two distinct seasons worth visiting for: the winter ski season at Grandvalira — one of the Pyrenees\' largest ski areas — and the summer hiking season when the high alpine trails above Encamp and Canillo offer outstanding scenery. The duty-free shopping is excellent year-round.',
    avoid:   'November and May–June are transitional months with unpredictable mountain conditions and many ski lifts closed.',
    tip:     'Andorra\'s duty-free status makes electronic goods, alcohol, and tobacco significantly cheaper than in France or Spain; factor in the customs allowances when planning purchases.',
  },

  // ── Africa ───────────────────────────────────────────────────────────────

  egypt: {
    months:  'October–April',
    summary: 'Egypt\'s cooler winter months are ideal for exploring the Pyramids of Giza, the Valley of the Kings in Luxor, and cruising the Nile between Aswan and Luxor. The desert air is crisp and the light is spectacular — perfect for photography of the ancient monuments.',
    avoid:   'June through August sees temperatures regularly exceeding 40°C in Cairo and Upper Egypt, making long outdoor sightseeing sessions exhausting and potentially dangerous.',
    tip:     'The Pyramids of Giza are best at sunrise before the camel touts and tour buses arrive; Egypt\'s national museum in Cairo requires a full half-day.',
  },
  morocco: {
    months:  'March–May and September–November',
    summary: 'Spring brings wildflowers to the Atlas Mountains, comfortable temperatures in Marrakech\'s medina, and the ideal conditions for the Saharan dune camps of Merzouga. Autumn adds the grape harvest in the Meknes wine region and cool evenings in Fès\'s ancient tanneries.',
    avoid:   'July and August see intense heat in the interior cities (40°C+); the Atlantic coast resorts of Essaouira and Agadir are cooler but very crowded with Moroccan holidaymakers.',
    tip:     'Marrakech\'s Djemaa el-Fna square is at its most spectacular at sunset when the food stalls and entertainers fill the space — arrive early to secure a rooftop café table.',
  },
  tunisia: {
    months:  'March–May and September–November',
    summary: 'Spring and autumn offer comfortable temperatures for exploring Tunis\'s medina, the Roman ruins of Dougga and El Jem, and the Saharan oasis towns of Tozeur and Douz.',
    avoid:   'July and August are extremely hot across the interior; the coastal resort areas around Hammamet and Sousse are busy with European package tourists.',
    tip:     'The ruins of ancient Carthage are best seen in combination with the Bardo Museum in Tunis — plan a full day for both.',
  },
  'south-africa': {
    months:  'October–April (Cape Town); May–October (safari)',
    summary: 'South Africa\'s seasons vary dramatically by region: Cape Town\'s Mediterranean climate shines October–April with long dry summers ideal for beaches and winelands. The bushveld safari regions (Kruger, Sabi Sand) are best May–October when vegetation thins and wildlife concentrates around waterholes.',
    avoid:   'Cape Town in July–August receives frequent cold Atlantic fronts; Kruger\'s summer (December–February) is lush but wildlife harder to spot in dense vegetation.',
    tip:     'Self-driving through Kruger National Park is one of Africa\'s great accessible safari experiences — a 5-day drive covers the highlights without a guide.',
  },
  kenya: {
    months:  'July–October and January–March',
    summary: 'The Maasai Mara\'s Great Migration peak (July–October) is when millions of wildebeest cross the Mara River, drawing enormous wildlife and lion activity. The short dry season (January–March) is calmer, with excellent wildlife and lower prices than the main migration season.',
    avoid:   'April and May bring the long rains, making some park roads impassable; October can see short rains begin early, affecting the Mara plains.',
    tip:     'Balloon safaris over the Mara are best in September and October when the migration is most concentrated; book directly with camps to avoid third-party markups.',
  },
  tanzania: {
    months:  'June–October and January–February',
    summary: 'Tanzania\'s dry season (June–October) is the prime time for Serengeti safaris and Kilimanjaro climbs, with excellent wildlife visibility and low risk of trail-blocking rain. January–February is Zanzibar\'s dry season and one of the best periods for whale shark snorkelling off Mafia Island.',
    avoid:   'The long rains (April–May) make some Serengeti tracks impassable and the Zanzibar beaches stormy; Kilimanjaro has the highest trail traffic July–September.',
    tip:     'Nyerere (Selous) National Park in the south is Tanzania\'s least-visited major reserve — the walking safaris and boat trips along the Rufiji River are exceptional.',
  },
  rwanda: {
    months:  'June–September and December–February',
    summary: 'The dry seasons are the safest and most comfortable time for mountain gorilla tracking in Volcanoes National Park and golden monkey encounters in the bamboo forest. Kigali\'s innovative restaurants and gallery scene are excellent year-round.',
    avoid:   'The rainy seasons (March–May, October–November) make some gorilla trekking trails muddy and challenging; the permits are slightly cheaper in the low season.',
    tip:     'Gorilla trekking permits must be booked well in advance — often 3–6 months ahead for the peak dry season slots. Bring waterproofs regardless of the season.',
  },
  uganda: {
    months:  'June–August and December–February',
    summary: 'Uganda\'s dual dry seasons are best for gorilla trekking in Bwindi Impenetrable Forest, chimpanzee tracking in Kibale, and the tree-climbing lions of Queen Elizabeth National Park. The drive from Kampala through the Rift Valley and tea hills is among East Africa\'s most scenic.',
    avoid:   'The rainy seasons (March–May, October–November) can disrupt unpaved park roads; some trekking routes become very muddy.',
    tip:     'Combine Bwindi gorillas with a white-water rafting day on the Nile at Jinja for one of Africa\'s greatest adventure combinations.',
  },
  ethiopia: {
    months:  'October–January',
    summary: 'The Ethiopian highland winter is the ideal window for the Lalibela rock churches, Axum\'s ancient obelisks, and trekking the Simien Mountains. The famous Timkat (Epiphany) celebrations in January are one of Africa\'s most spectacular religious festivals.',
    avoid:   'The main rainy season (June–September) makes mountain roads muddy and some remote sites inaccessible; July is particularly wet in Addis Ababa.',
    tip:     'The historic northern circuit (Addis–Bahir Dar–Gondar–Lalibela–Axum) is the backbone of Ethiopian tourism and best done in 10–14 days with domestic flights.',
  },
  ghana: {
    months:  'November–March',
    summary: 'Ghana\'s cooler dry season offers the best conditions for Accra\'s vibrant Cape Coast and Elmina slave forts, the Ashanti cultural heartland around Kumasi, and the Mole National Park in the north. The Harmattan winds bring a dusty, dry atmosphere that keeps temperatures manageable.',
    avoid:   'March and April see the Harmattan strengthen into hot, hazy conditions before the rains begin in May; the main rainy season (May–September) makes Mole\'s dirt roads difficult.',
    tip:     'Booking a Cape Coast Castle guided tour through the Ghanaian Tourist Board adds historical context; the fort system is best experienced over two days including Elmina.',
  },
  nigeria: {
    months:  'November–March',
    summary: 'Nigeria\'s dry season brings cooler Harmattan breezes to Lagos\'s beach clubs and art scene, the ancient Benin Bronzes museum in Benin City, and the spectacular Yankari National Park with its warm springs and wild elephants.',
    avoid:   'April through October brings heavy rains and high humidity; the lagoon areas around Lagos flood periodically during the wet season.',
    tip:     'The Nike Art Gallery in Lagos is one of West Africa\'s most impressive collections of contemporary Nigerian art — a half-day visit is rewarding for understanding the country\'s creative culture.',
  },
  senegal: {
    months:  'November–May',
    summary: 'Senegal\'s dry season is ideal for Dakar\'s vibrant music scene, the colonial slave history of Gorée Island, and the birdwatching paradise of the Djoudj National Bird Sanctuary — one of the world\'s most important migratory bird sites.',
    avoid:   'The rainy season (June–October) brings humidity and some road closures in the south; August is very wet across most of the country.',
    tip:     'The Casamance region in the south is Senegal\'s most beautiful and most undervisited area; the villages around Ziguinchor are accessible by ferry from Dakar.',
  },
  botswana: {
    months:  'May–October',
    summary: 'Botswana\'s dry season is the best time for wildlife watching in the Okavango Delta, the Central Kalahari Game Reserve, and the Chobe riverfront. As water sources dry up, animals concentrate around remaining waterholes — creating exceptional game viewing opportunities.',
    avoid:   'The green season (November–April) brings lush growth but makes some Delta channels inaccessible; summer heat in the Kalahari can be extreme.',
    tip:     'The Okavango Delta\'s mokoro (dugout canoe) safaris are most rewarding April–September when water levels are still high after the Okavango floods; book through Camp Moremi or similar accredited operators.',
  },
  namibia: {
    months:  'May–October',
    summary: 'Namibia\'s dry winter is ideal for the towering orange dunes of Sossusvlei at dawn, the cheetahs and lions of Etosha National Park, and the seal colonies and shipwrecks of the Skeleton Coast. The crisp desert air gives outstanding visibility for dune photography.',
    avoid:   'December through March brings extreme heat (45°C+) to the Namib Desert floor; the green season rains make some gravel roads impassable.',
    tip:     'Sossusvlei dune climbing is most rewarding in the two hours after sunrise before the heat intensifies and the day-trippers arrive from Sesriem.',
  },
  zimbabwe: {
    months:  'May–October',
    summary: 'Zimbabwe\'s dry season is the best time for Victoria Falls (at full flow July–August), the wildlife of Hwange National Park, and the canoe safaris on the lower Zambezi. Walking safaris with experienced guides are a Zimbabwe speciality at their best in the dry season.',
    avoid:   'November through April brings rain that swells the rivers and makes some Hwange roads impassable; the falls are at reduced flow August–December.',
    tip:     'The Victoria Falls Bridge between Zimbabwe and Zambia offers some of the world\'s most dramatic bungee jumping with a direct view of the falls — both countries\' border stamps are a bonus.',
  },
  zambia: {
    months:  'June–October',
    summary: 'Zambia\'s dry season is when Victoria Falls is most spectacular, South Luangwa\'s legendary walking safaris are at their finest, and Kafue\'s wildlife concentrates along the river. The "green season" (November–April) offers discounted prices and lush scenery despite some rain.',
    avoid:   'February and March are the wettest months, with the Luangwa Valley roads typically accessible only by 4WD or boat.',
    tip:     'South Luangwa\'s night game drives, led by local guides, regularly produce leopard sightings — one of the best leopard-viewing areas on the continent.',
  },
  madagascar: {
    months:  'April–October',
    summary: 'Madagascar\'s dry season offers the best conditions for lemur watching in Ranomafana and Andasibe national parks, the otherworldly Avenue of the Baobabs at sunset, and the spiny desert of Ifaty in the southwest.',
    avoid:   'The wet season (November–March) brings cyclone risk to the east coast and makes some national park roads impassable; December through February are the wettest months.',
    tip:     'The Night Walk in Andasibe-Mantadia National Park with a specialist guide is the best way to spot nocturnal mouse lemurs and chameleons.',
  },
  mauritius: {
    months:  'May–November',
    summary: 'Mauritius\'s cooler, drier period from May to November offers excellent conditions for beach relaxation, whale shark snorkelling off the southeast coast, and hiking in the Black River Gorges National Park.',
    avoid:   'December through March is cyclone season, with the risk of storms disrupting flights; January and February are the hottest and most humid months.',
    tip:     'The north coast (Grand Baie, Pereybère) is sheltered from the southeast trades and good year-round; the east coast is excellent for kitesurfing October through March.',
  },
  seychelles: {
    months:  'April–May and October–November',
    summary: 'The transition months between the two monsoons offer the calmest seas, lowest winds, and best diving visibility around Mahé, Praslin, and La Digue. Giant tortoise encounters at Aldabra and the Valle de Mai palm forest are year-round highlights.',
    avoid:   'The northwest monsoon (December–February) brings rough seas to the west coast; the southeast trade wind season (June–September) makes some crossings choppy.',
    tip:     'Anse Source d\'Argent on La Digue (granite boulders, pink sand) is most photogenic in the early morning before the day-trippers arrive by bicycle from La Passe.',
  },
  mozambique: {
    months:  'April–October',
    summary: 'Mozambique\'s dry season is ideal for the pristine reefs of Quirimbas Archipelago, Bazaruto\'s whale shark diving (October), and the colonial Portuguese-influenced architecture of Ilha de Moçambique (a UNESCO site). The roads north of Pemba are best driven in the dry months.',
    avoid:   'November through March brings cyclone risk and heavy rains to the Mozambican coast; the Niassa Reserve and Gorongosa roads are often impassable during this period.',
    tip:     'The dhow sailing culture in the Quirimbas Archipelago offers one of Africa\'s most beautiful traditional travel experiences — multi-day island-hopping by local boat.',
  },
  kenya: {
    months:  'July–October and January–March',
    summary: 'Kenya\'s peak safari season (July–October) sees the greatest concentration of wildlife including the world-famous Mara River wildebeest crossings. January through March offers excellent game viewing at lower prices and with fewer visitors.',
    avoid:   'April and May bring Kenya\'s long rains; some park roads become inaccessible and prices drop significantly. October can see the short rains beginning to affect the northern Mara.',
    tip:     'The Amboseli National Park is at its best November through February when Kilimanjaro\'s summit is most frequently clear and the elephants gather on the dried lake bed.',
  },

  // ── Americas ─────────────────────────────────────────────────────────────

  'united-states': {
    months:  'March–May and September–November (varies by region)',
    summary: 'The US\'s continental scale means every season is peak season somewhere: spring brings wildflowers to the Southwest and Washington D.C.\'s cherry blossoms; autumn offers New England foliage and the national parks in golden light. Summer is peak for the Pacific Coast and Alaska, while winter is best for Florida, Hawaii, and Southwest desert hiking.',
    avoid:   'Peak summer sees the National Parks (Yellowstone, Zion, Grand Canyon) extremely crowded; advance permit booking is required for many popular trails.',
    tip:     'The America the Beautiful Annual Pass covers entry to all US National Parks for one year — essential value if you plan to visit more than 3–4 parks.',
  },
  canada: {
    months:  'June–August and December–February (Rockies skiing)',
    summary: 'The Canadian summer opens the Rocky Mountain national parks, the Cabot Trail in Cape Breton, and the whale-watching waters of the St Lawrence Estuary. Winter in Banff and Whistler offers world-class skiing, and the Northern Lights are visible across northern Canada from September through March.',
    avoid:   'Spring (March–April) can be grey and "mud season" in the Rockies, with snow patches and flooded trails; November is bitterly cold in most cities without the compensation of snow activities yet.',
    tip:     'The Banff–Jasper Icefields Parkway (Highway 93) is one of the world\'s great drives — best done in late September for autumn colours before the early snowfall closes the high passes.',
  },
  brazil: {
    months:  'December–March (Rio carnival); April–October (Amazon, Pantanal)',
    summary: 'Brazil divides into two main seasons: the tropical southeast (Rio, Iguaçu Falls) is at its vibrant summer best December–March, culminating in Carnival. The Amazon and Pantanal wildlife watching is exceptional April–October in the dry season, when animals concentrate around rivers and wildlife is easier to spot.',
    avoid:   'The Amazon\'s wet season (December–March) is the best time to see the flooded forest from boats, but wildlife spotting is harder and some lodges close.',
    tip:     'Carnival accommodation in Rio must be booked 6–12 months ahead; staying in Santa Teresa or Lapa is more atmospheric than the Zona Sul hotels.',
  },
  mexico: {
    months:  'November–April',
    summary: 'Mexico\'s dry season covers the most popular regions — Yucatán Peninsula, Mexico City, and the Pacific resorts — at their most comfortable. The Days of the Dead festival (October 31–November 2) is one of the world\'s most extraordinary cultural events.',
    avoid:   'The Atlantic hurricane season (June–October) affects the Yucatán and Caribbean coast; July and August are very rainy across most of Mexico\'s interior.',
    tip:     'Chichen Itza is best visited before 10am or by arranging an overnight stay in Valladolid to be at the gate when it opens; afternoons see enormous crowd and heat.',
  },
  argentina: {
    months:  'October–April',
    summary: 'Argentina\'s southern hemisphere summer brings warm conditions to Buenos Aires, Patagonia\'s El Chaltén hiking trails, and Mendoza\'s Malbec grape harvest in March–April. The Iguazú Falls are most spectacular in the wet season (November–February) when the river is in full flood.',
    avoid:   'Patagonia (Torres del Paine, El Calafate) in November–December can be very windy; the shoulder months of March–April offer better conditions with autumn foliage.',
    tip:     'The Argentine side of Iguazú Falls offers the more immersive experience — the Garganta del Diablo walkway puts you within metres of the world\'s most dramatic waterfall wall.',
  },
  peru: {
    months:  'May–September',
    summary: 'The Peruvian dry season is the optimal window for Machu Picchu, the Inca Trail, and the Colca Canyon condor watching. Lake Titicaca\'s floating reed islands and Cusco\'s colonial streets are excellent year-round but roads are most reliable May–September.',
    avoid:   'The rainy season (November–April) closes the Inca Trail intermittently and makes the Colca Canyon road muddy; Machu Picchu itself can be shrouded in cloud in the wettest months.',
    tip:     'The Inca Trail to Machu Picchu has a daily limit of 500 people including guides and porters; permits sell out months in advance for the May–September season.',
  },
  colombia: {
    months:  'December–March and June–September',
    summary: 'Colombia\'s two dry seasons offer the best conditions for Cartagena\'s walled colonial city, the coffee haciendas of the Eje Cafetero, and bird watching in the Cocora Valley cloud forest. Medellín\'s Flower Festival in August is one of South America\'s most joyful events.',
    avoid:   'April–May and October–November are the rainiest months across most of Colombia; some Pacific coast routes require small planes regardless of season.',
    tip:     'The Teleférico (gondola) ride to Parque Arví from Medellín\'s Acevedo metro station is one of South America\'s great urban adventures — pair it with the Pablo Escobar tours for a thought-provoking day.',
  },
  chile: {
    months:  'October–April (Patagonia); June–August (Atacama)',
    summary: 'Patagonia (Torres del Paine, Carretera Austral) is at its most accessible November–March, when the W Trek and Circuit trails are open and daylight hours are long. The Atacama Desert offers outstanding stargazing year-round, with the driest conditions for San Pedro stargazing tours May–August.',
    avoid:   'Patagonia in November can be extremely windy; the Torres del Paine W Trek is busiest December–February — book refugio beds 6 months ahead.',
    tip:     'The Valle de la Luna near San Pedro de Atacama is best visited at sunset when the salt and clay formations glow — combine it with an evening stargazing tour.',
  },
  'costa-rica': {
    months:  'December–April',
    summary: 'Costa Rica\'s green and dry season offers the best conditions for Manuel Antonio beach wildlife, Corcovado\'s scarlet macaws and tapirs, and the zip-line canopy tours of the Monteverde cloud forest. The Pacific coast surf season peaks December–April.',
    avoid:   'The wet season (May–November) brings heavy Pacific rains, though the Caribbean coast (Tortuguero, Puerto Viejo) has its own drier window March–August.',
    tip:     'Tortuguero National Park\'s sea turtle nesting season (July–October) is one of nature\'s most extraordinary spectacles — night tours with park rangers are tightly regulated and deeply moving.',
  },
  cuba: {
    months:  'November–April',
    summary: 'Cuba\'s winter dry season offers Havana at its most photogenic, with warm but manageable temperatures, blue skies, and the full atmosphere of Old Havana\'s revolutionary culture and classic cars. The beaches of Varadero and Cayo Coco are at their most enjoyable.',
    avoid:   'June through October is hurricane season — Havana itself is rarely directly struck, but storms can disrupt transport and beach plans.',
    tip:     'The Bodeguita del Medio bar (famous for its mojitos) is best visited late afternoon before the evening tourist surge; the Floridita, Hemingway\'s daiquiri bar, is worth a single stop.',
  },
  jamaica: {
    months:  'November–April',
    summary: 'Jamaica\'s dry season brings reliably sunny days to Negril\'s Seven Mile Beach, the waterfalls and botanical gardens of Ocho Rios, and the Blue Mountains coffee country above Kingston.',
    avoid:   'June through October is hurricane season; August and September are the most active hurricane months, with the risk of tropical storms disrupting travel.',
    tip:     'The Blue Mountain peak hike (7,402 feet) is best done on a clear day in the dry season — a guide is recommended and the 4am departure for sunrise from the summit is breathtaking.',
  },
  'dominican-republic': {
    months:  'November–April',
    summary: 'The Dominican Republic\'s dry winter season is perfect for Punta Cana\'s beach resorts, whale watching in Samaná Bay (January–March), and the colonial zone of Santo Domingo — the oldest European city in the Americas.',
    avoid:   'June through October is hurricane season; some resorts close temporarily in September–October for maintenance and storm preparation.',
    tip:     'Samaná Bay humpback whale watching (January–March) is one of the Caribbean\'s greatest natural spectacles — boats from Las Galeras offer more intimate experiences than the group boats from Samaná town.',
  },
  ecuador: {
    months:  'June–September (Galápagos); December–May (mainland)',
    summary: 'Ecuador\'s Galápagos Islands have distinct seasons: June–September brings cooler, nutrient-rich waters with exceptional diving, playful sea lions, and blue-footed boobies nesting. The mainland (Quito, Cotopaxi) is best from December to May in the dry season.',
    avoid:   'The Galápagos in February and March sees the warmest seas and occasional heavy rains; the Andean routes south of Quito can be muddy June–August.',
    tip:     'All Galápagos visitors must travel with a licensed naturalist guide; book a liveaboard or land-based tour at least 3–4 months ahead for the June–September peak.',
  },
  bolivia: {
    months:  'May–October',
    summary: 'Bolivia\'s dry season offers the most extraordinary experience at the Uyuni Salt Flat — a thin layer of water in March–April creates a perfect mirror effect, while the dry season (May–October) offers the classic white hexagonal salt landscape and clear blue sky reflections.',
    avoid:   'The rainy season (November–March) floods the salt flat with water, which creates a spectacular mirror but makes the hexagonal salt patterns less visible; lake Titicaca ferry services can be disrupted.',
    tip:     'Sunrise from the salt flat\'s "train cemetery" near the town of Uyuni is one of South America\'s most otherworldly experiences — book a 3-day 4WD tour from Uyuni town.',
  },
  belize: {
    months:  'November–April',
    summary: 'Belize\'s dry season offers excellent diving in the Great Blue Hole and around the barrier reef atolls, clear river conditions for jungle wildlife watching at Cockscomb Basin, and the best conditions for cave tubing in the Maya Mountains.',
    avoid:   'June through October is hurricane season; the Belize reef diving can be affected by storms and temporary visibility reduction.',
    tip:     'The Great Blue Hole diving requires an early departure from Belize City or Ambergris Caye — book through a PADI dive operator for the all-day boat trip.',
  },
  panama: {
    months:  'December–April',
    summary: 'Panama\'s Pacific-facing dry season is ideal for the Canal transit experience, the indigenous Guna Yala (San Blas) islands sailing, and hiking Darién\'s primary rainforest with a guide. The Panama City food scene is excellent year-round.',
    avoid:   'May through November brings heavy Pacific-facing rains; the Caribbean coast and Bocas del Toro have a drier window February–March.',
    tip:     'A transit on the Panama Canal as a "line-handler" volunteer crew member is one of travel\'s great unique experiences — contact operators in Colón for opportunities.',
  },

  // ── Oceania ──────────────────────────────────────────────────────────────

  australia: {
    months:  'September–November and March–May',
    summary: 'Spring (September–November) and autumn (March–May) offer the ideal travel conditions across Australia — comfortable temperatures in Sydney and Melbourne, wildflower season in Western Australia, and the Outback before summer heat. The Daintree Rainforest is most accessible in the dry season (April–October).',
    avoid:   'December through February in the tropical north (Darwin, Cairns) is the monsoon wet season with high humidity; Southern Australia in January can exceed 45°C in extreme heat events.',
    tip:     'Uluru-Kata Tjuta (Ayers Rock) is best experienced at both sunrise and sunset, and the designated climb to the rock summit has been closed permanently since October 2019 out of respect for Anangu culture.',
  },
  'new-zealand': {
    months:  'December–February and March–April',
    summary: 'New Zealand\'s summer (December–February) brings the best weather for Milford Sound cruises, the Routeburn and Kepler hiking tracks, and the beaches of the Coromandel Peninsula. Autumn (March–April) offers stunning foliage across the South Island\'s beech forests and fewer crowds on the Great Walks.',
    avoid:   'The South Island\'s weather is famously unpredictable year-round; the Milford Road can be closed at any time due to flooding or rock falls — always check conditions before driving.',
    tip:     'Great Walk hut tickets (Milford, Routeburn, Tongariro) must be pre-booked online through the DOC website months in advance for the peak December–March season.',
  },
  fiji: {
    months:  'May–October',
    summary: 'Fiji\'s dry season offers calm, clear seas around the Yasawa and Mamanuca island chains, excellent diving visibility at Beqa Lagoon, and comfortable temperatures for exploring Viti Levu\'s highland villages and Suva\'s colonial waterfront.',
    avoid:   'November through April is cyclone season, with the risk of tropical storms affecting flight schedules and island resort access.',
    tip:     'The Yasawa Flyer ferry service connects Viti Levu with the outer islands over two days — an affordable island-hopping experience that avoids expensive domestic flights.',
  },
  'french-polynesia': {
    months:  'May–October',
    summary: 'French Polynesia\'s cooler, drier season is the prime time for Bora Bora\'s lagoon snorkelling, Rangiroa\'s drift diving through deep blue passes, and the Marquesas hiking season. The Trade Winds from May to October make sailing between islands comfortable and predictable.',
    avoid:   'November through April is the hot, wet season with occasional tropical cyclones; some outer island resorts close or reduce services during this period.',
    tip:     'Bora Bora\'s overwater bungalows are among the world\'s most iconic accommodation — the views north toward the central peak are best from bungalows on the eastern side of the lagoon.',
  },
  'papua-new-guinea': {
    months:  'May–October',
    summary: 'Papua New Guinea\'s dry season offers the best conditions for trekking the Kokoda Track, attending the Goroka Show and Mount Hagen Festival of tribal sing-sings, and diving the extraordinary reefs of Milne Bay. The Sepik River\'s spirit houses and carved art are accessible year-round.',
    avoid:   'November through April brings heavy rains that make the Kokoda Track extremely challenging and cause flooding of river settlements.',
    tip:     'The Mt Hagen Show (August) and Goroka Show (September) are among the most extraordinary cultural festivals on earth; book accommodation in the host towns 3–6 months ahead.',
  },
  vanuatu: {
    months:  'April–October',
    summary: 'Vanuatu\'s dry season is the best time for seeing Mount Yasur\'s spectacular lava shows on Tanna Island, diving the SS President Coolidge wreck on Espiritu Santo, and exploring the traditional kastom villages of Malekula. The sea is calmer and inter-island flights more reliable.',
    avoid:   'November through March is cyclone season; Vanuatu lies in one of the Pacific\'s most active storm paths and Category 5 cyclones have caused significant damage.',
    tip:     'Mount Yasur can be visited on a day trip from Port Vila (via domestic flight to Tanna) — evening crater visits with flowing lava are the most spectacular but only offered in the dry season.',
  },
  palau: {
    months:  'November–April',
    summary: 'Palau\'s drier season offers the clearest water visibility around the Rock Islands, the most reliable sea conditions for the famous manta ray encounters, and the best diving on the Blue Corner wall. The Jellyfish Lake is accessible year-round when the stinger-free jellies are present.',
    avoid:   'The wet season (May–October) brings frequent rain and some dive sites experience reduced visibility; however, the underwater world remains exceptional year-round.',
    tip:     'Jellyfish Lake is the most popular activity in Palau — arrive before 8am to snorkel among the golden jellyfish before the day-tour boat crowds.',
  },
  samoa: {
    months:  'May–October',
    summary: 'Samoa\'s dry season offers the best conditions for the To Sua Ocean Trench swimming hole, Lalomanu Beach, and hiking in the rainforest to the To Sua waterfall.',
    avoid:   'The cyclone season (November–April) brings heavy tropical rains and storm risk; January and February are the wettest months.',
    tip:     'The To Sua Ocean Trench — a spectacular 30-metre deep swimming hole connected to the sea — is best visited mid-morning on a weekday before tour groups arrive.',
  },

  // ── Middle East / North Africa (additional) ───────────────────────────────

  lebanon: {
    months:  'May–November',
    summary: 'Lebanon\'s coastal and mountain seasons are different faces of the same small country: Beirut\'s legendary restaurant and bar scene is most alive from May to October, while the Chouf cedar forests and the ancient Baal temples of Baalbek are best visited in spring and autumn.',
    avoid:   'December through March brings heavy snow to the mountains and cool, rainy days to Beirut; the summer heat and August crowds in the city can be intense.',
    tip:     'Jeita Grotto — a vast water cave north of Beirut — is one of the Middle East\'s most spectacular natural sites and easily combined with a day trip to the Byblos crusader castle.',
  },
  iran: {
    months:  'April–May and September–October',
    summary: 'Iran\'s spring blooms the rose gardens of Kashan, the Chahar Bagh boulevard in Isfahan, and the ancient Persepolis site in dappled light. Autumn offers cool, dry conditions for wandering the ancient bazaars of Tabriz and the wind towers of Yazd.',
    avoid:   'July and August are extremely hot across the central plateau; the holy months of Ramadan and Muharram see some tourism sites and restaurants with restricted access.',
    tip:     'The Friday mosque (Masjed-e Jāmeh) in Isfahan is one of the greatest pieces of Islamic architecture in the world — less visited than Imam Square but even more architecturally profound.',
  },
  iraq: {
    months:  'October–April',
    summary: 'Iraq\'s cooler winter months offer the most comfortable conditions for exploring the ancient Mesopotamian sites of Ur and Babylon, the holy cities of Karbala and Najaf, and the Kurdish highland town of Sulaymaniyah. The Kurdistan region\'s mountain landscapes are beautiful in spring.',
    avoid:   'May through September brings extreme heat (50°C+) to the Mesopotamian lowlands; the summer months are unsuitable for most outdoor sightseeing.',
    tip:     'The Kurdistan Region (Erbil, Sulaymaniyah, Dohuk) has its own stable security situation and is increasingly accessible for independent travellers; Erbil\'s 6,000-year-old citadel is extraordinary.',
  },
  bahrain: {
    months:  'November–March',
    summary: 'Bahrain\'s cool winter brings pleasant outdoor conditions for the pearl-diving heritage sites, the Tree of Life in the central desert, and the Al-Qaisariya covered souk of Muharraq. The Formula 1 Grand Prix in late March brings a burst of energy to the island.',
    avoid:   'May through September sees extreme heat (45°C+) and very high humidity; outdoor activities are largely confined to early morning or after dark.',
    tip:     'Qal\'at al-Bahrain (Bahrain Fort) is a UNESCO site with a 4,000-year layering of civilisations — the museum on site provides excellent context for the visit.',
  },
  kuwait: {
    months:  'November–March',
    summary: 'Kuwait\'s mild winter offers the most comfortable conditions for the Souq Mubarakiyya traditional market, the Kuwait Towers waterfront, and the Al-Kout fish market. The National Day celebrations (February 25–26) bring fireworks and cultural events.',
    avoid:   'May through September is extremely hot and humid; the Gulf summer is one of the most physically challenging climates for outdoor sightseeing.',
    tip:     'The Kuwait National Museum houses an outstanding collection of Islamic art and traditional pearl-diving artefacts — often overlooked in favour of the modern architecture.',
  },
  syria: {
    months:  'March–May and September–November',
    summary: 'Syria\'s pre-conflict tourist season centred on Damascus\'s 11,000-year-old medina, the Roman ruins of Palmyra, and the Crusader castle of Krak des Chevaliers. Portions of these sites are gradually reopening as the country slowly recovers.',
    avoid:   'July and August bring intense desert heat across the interior; access to many sites requires checking current security conditions carefully.',
    tip:     'Damascus\'s Umayyad Mosque and the covered Hamidiyya souk are the twin anchors of any visit to the Syrian capital — both are extraordinary regardless of season.',
  },

}

// Returns the rich best-time object for a slug, or null if not in the dataset.
// Countries returning null will display the friendly empty state with AI Planner CTA.
export function getCountryBestTime(slug) {
  return COUNTRY_BEST_TIME[slug] ?? null
}
