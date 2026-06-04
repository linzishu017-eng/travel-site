// Comprehensive country centre coordinates for Leaflet map display.
// Keys: ISO 3166-1 alpha-3 lowercase (matching Globe's getCountryId output).
// Zoom: 3 = continent-wide, 4 = large country, 5 = medium, 6 = small/island.
// Friendly slug aliases are included for backwards-compatible URL routing.

export const ISO_COUNTRY_CENTERS = {

  // ── Africa (56) ──────────────────────────────────────────────────────────────
  dza: { center: [28.03, 1.66],    zoom: 4 }, // Algeria
  ago: { center: [-11.20, 17.87], zoom: 4 }, // Angola
  ben: { center: [9.31, 2.32],    zoom: 5 }, // Benin
  bwa: { center: [-22.33, 24.68], zoom: 5 }, // Botswana
  bfa: { center: [12.36, -1.56],  zoom: 5 }, // Burkina Faso
  bdi: { center: [-3.37, 29.92],  zoom: 6 }, // Burundi
  cpv: { center: [15.12, -23.61], zoom: 6 }, // Cabo Verde
  cmr: { center: [3.85, 11.50],   zoom: 5 }, // Cameroon
  caf: { center: [6.61, 20.94],   zoom: 5 }, // Central African Republic
  tcd: { center: [15.45, 18.73],  zoom: 4 }, // Chad
  com: { center: [-11.64, 43.33], zoom: 6 }, // Comoros
  cod: { center: [-4.03, 21.76],  zoom: 4 }, // DR Congo
  cog: { center: [-0.23, 15.83],  zoom: 5 }, // Republic of Congo
  dji: { center: [11.83, 42.59],  zoom: 6 }, // Djibouti
  egy: { center: [26.82, 30.80],  zoom: 5 }, // Egypt
  gnq: { center: [1.65, 10.27],   zoom: 6 }, // Equatorial Guinea
  eri: { center: [15.18, 39.78],  zoom: 5 }, // Eritrea
  swz: { center: [-26.52, 31.47], zoom: 6 }, // Eswatini
  eth: { center: [9.15, 40.49],   zoom: 5 }, // Ethiopia
  gab: { center: [-0.80, 11.61],  zoom: 5 }, // Gabon
  gmb: { center: [13.44, -15.31], zoom: 6 }, // Gambia
  gha: { center: [7.95, -1.02],   zoom: 5 }, // Ghana
  gin: { center: [11.75, -15.73], zoom: 5 }, // Guinea
  gnb: { center: [11.80, -15.18], zoom: 6 }, // Guinea-Bissau
  civ: { center: [7.54, -5.55],   zoom: 5 }, // Ivory Coast
  ken: { center: [0.02, 37.91],   zoom: 5 }, // Kenya
  lso: { center: [-29.61, 28.23], zoom: 6 }, // Lesotho
  lbr: { center: [6.43, -9.43],   zoom: 5 }, // Liberia
  lby: { center: [26.34, 17.23],  zoom: 4 }, // Libya
  mdg: { center: [-18.77, 46.87], zoom: 5 }, // Madagascar
  mwi: { center: [-13.25, 34.30], zoom: 5 }, // Malawi
  mli: { center: [17.57, -3.99],  zoom: 4 }, // Mali
  mrt: { center: [21.01, -10.94], zoom: 4 }, // Mauritania
  mus: { center: [-20.35, 57.55], zoom: 6 }, // Mauritius
  mar: { center: [31.79, -7.09],  zoom: 5 }, // Morocco
  moz: { center: [-18.67, 35.53], zoom: 4 }, // Mozambique
  nam: { center: [-22.96, 18.49], zoom: 5 }, // Namibia
  ner: { center: [17.61, 8.08],   zoom: 4 }, // Niger
  nga: { center: [9.08, 8.68],    zoom: 5 }, // Nigeria
  rwa: { center: [-1.94, 29.87],  zoom: 6 }, // Rwanda
  stp: { center: [0.19, 6.61],    zoom: 6 }, // São Tomé and Príncipe
  sen: { center: [14.50, -14.45], zoom: 5 }, // Senegal
  syc: { center: [-4.68, 55.49],  zoom: 6 }, // Seychelles
  sle: { center: [8.46, -11.78],  zoom: 5 }, // Sierra Leone
  som: { center: [5.15, 46.20],   zoom: 5 }, // Somalia
  zaf: { center: [-30.56, 22.94], zoom: 5 }, // South Africa
  ssd: { center: [6.88, 31.31],   zoom: 5 }, // South Sudan
  sdn: { center: [12.86, 30.22],  zoom: 4 }, // Sudan
  tza: { center: [-6.37, 34.89],  zoom: 5 }, // Tanzania
  tgo: { center: [8.62, 0.82],    zoom: 5 }, // Togo
  tun: { center: [33.89, 9.54],   zoom: 5 }, // Tunisia
  uga: { center: [1.37, 32.29],   zoom: 5 }, // Uganda
  esh: { center: [24.21, -12.89], zoom: 5 }, // Western Sahara
  zmb: { center: [-13.13, 27.85], zoom: 5 }, // Zambia
  zwe: { center: [-19.02, 29.15], zoom: 5 }, // Zimbabwe

  // ── Asia (49) ────────────────────────────────────────────────────────────────
  afg: { center: [33.94, 67.71],   zoom: 5 }, // Afghanistan
  arm: { center: [40.07, 45.04],   zoom: 6 }, // Armenia
  aze: { center: [40.14, 47.58],   zoom: 6 }, // Azerbaijan
  bhr: { center: [26.07, 50.55],   zoom: 6 }, // Bahrain
  bgd: { center: [23.68, 90.36],   zoom: 5 }, // Bangladesh
  btn: { center: [27.51, 90.43],   zoom: 6 }, // Bhutan
  brn: { center: [4.54, 114.73],   zoom: 6 }, // Brunei
  khm: { center: [12.57, 104.99],  zoom: 5 }, // Cambodia
  chn: { center: [35.86, 104.20],  zoom: 4 }, // China
  cyp: { center: [35.13, 33.43],   zoom: 6 }, // Cyprus
  geo: { center: [42.31, 43.36],   zoom: 6 }, // Georgia
  ind: { center: [20.59, 78.96],   zoom: 4 }, // India
  idn: { center: [-2.55, 118.01],  zoom: 5 }, // Indonesia
  irn: { center: [32.43, 53.69],   zoom: 5 }, // Iran
  irq: { center: [33.22, 43.68],   zoom: 5 }, // Iraq
  isr: { center: [31.05, 34.85],   zoom: 6 }, // Israel
  jpn: { center: [36.20, 138.25],  zoom: 5 }, // Japan
  jor: { center: [30.59, 36.24],   zoom: 6 }, // Jordan
  kaz: { center: [48.02, 66.92],   zoom: 4 }, // Kazakhstan
  kwt: { center: [29.31, 47.48],   zoom: 6 }, // Kuwait
  kgz: { center: [41.20, 74.77],   zoom: 5 }, // Kyrgyzstan
  lao: { center: [19.86, 102.50],  zoom: 5 }, // Laos
  lbn: { center: [33.85, 35.86],   zoom: 6 }, // Lebanon
  mys: { center: [4.21, 101.98],   zoom: 5 }, // Malaysia
  mdv: { center: [3.20, 73.22],    zoom: 6 }, // Maldives
  mng: { center: [46.86, 103.85],  zoom: 4 }, // Mongolia
  mmr: { center: [21.91, 95.96],   zoom: 5 }, // Myanmar
  npl: { center: [28.39, 84.12],   zoom: 5 }, // Nepal
  prk: { center: [40.34, 127.51],  zoom: 5 }, // North Korea
  omn: { center: [21.51, 55.92],   zoom: 5 }, // Oman
  pak: { center: [30.38, 69.35],   zoom: 5 }, // Pakistan
  pse: { center: [31.95, 35.23],   zoom: 6 }, // Palestine
  phl: { center: [12.88, 121.77],  zoom: 5 }, // Philippines
  qat: { center: [25.35, 51.18],   zoom: 6 }, // Qatar
  sau: { center: [23.89, 45.08],   zoom: 4 }, // Saudi Arabia
  sgp: { center: [1.35, 103.82],   zoom: 6 }, // Singapore
  kor: { center: [35.91, 127.77],  zoom: 6 }, // South Korea
  lka: { center: [7.87, 80.77],    zoom: 6 }, // Sri Lanka
  syr: { center: [34.80, 38.99],   zoom: 5 }, // Syria
  twn: { center: [23.70, 120.96],  zoom: 6 }, // Taiwan
  tjk: { center: [38.86, 71.28],   zoom: 5 }, // Tajikistan
  tha: { center: [15.87, 100.99],  zoom: 5 }, // Thailand
  tls: { center: [-8.87, 125.73],  zoom: 6 }, // Timor-Leste
  tur: { center: [38.96, 35.24],   zoom: 5 }, // Turkey
  tkm: { center: [38.97, 59.56],   zoom: 5 }, // Turkmenistan
  are: { center: [23.42, 53.85],   zoom: 6 }, // United Arab Emirates
  uzb: { center: [41.38, 64.59],   zoom: 5 }, // Uzbekistan
  vnm: { center: [14.06, 108.28],  zoom: 5 }, // Vietnam
  yem: { center: [15.55, 48.52],   zoom: 5 }, // Yemen

  // ── Europe (47) ──────────────────────────────────────────────────────────────
  alb: { center: [41.15, 20.17],  zoom: 6 }, // Albania
  and: { center: [42.55, 1.60],   zoom: 6 }, // Andorra
  aut: { center: [47.52, 14.55],  zoom: 6 }, // Austria
  blr: { center: [53.71, 27.95],  zoom: 5 }, // Belarus
  bel: { center: [50.50, 4.47],   zoom: 6 }, // Belgium
  bih: { center: [44.16, 17.69],  zoom: 6 }, // Bosnia and Herzegovina
  bgr: { center: [42.73, 25.49],  zoom: 6 }, // Bulgaria
  hrv: { center: [45.10, 15.20],  zoom: 6 }, // Croatia
  cze: { center: [49.82, 15.47],  zoom: 6 }, // Czechia
  dnk: { center: [56.26, 9.50],   zoom: 6 }, // Denmark
  est: { center: [58.60, 25.01],  zoom: 6 }, // Estonia
  fin: { center: [61.92, 25.75],  zoom: 5 }, // Finland
  fra: { center: [46.23, 2.21],   zoom: 5 }, // France
  deu: { center: [51.17, 10.45],  zoom: 5 }, // Germany
  grc: { center: [39.07, 21.82],  zoom: 5 }, // Greece
  hun: { center: [47.16, 19.50],  zoom: 6 }, // Hungary
  isl: { center: [64.96, -19.02], zoom: 5 }, // Iceland
  irl: { center: [53.41, -8.24],  zoom: 6 }, // Ireland
  ita: { center: [41.87, 12.57],  zoom: 5 }, // Italy
  xkx: { center: [42.60, 20.90],  zoom: 6 }, // Kosovo
  lva: { center: [56.88, 24.60],  zoom: 6 }, // Latvia
  lie: { center: [47.17, 9.56],   zoom: 6 }, // Liechtenstein
  ltu: { center: [55.17, 23.88],  zoom: 6 }, // Lithuania
  lux: { center: [49.82, 6.13],   zoom: 6 }, // Luxembourg
  mlt: { center: [35.94, 14.38],  zoom: 6 }, // Malta
  mda: { center: [47.41, 28.37],  zoom: 6 }, // Moldova
  mco: { center: [43.75, 7.41],   zoom: 6 }, // Monaco
  mne: { center: [42.71, 19.37],  zoom: 6 }, // Montenegro
  nld: { center: [52.13, 5.29],   zoom: 6 }, // Netherlands
  mkd: { center: [41.61, 21.75],  zoom: 6 }, // North Macedonia
  nor: { center: [60.47, 8.47],   zoom: 5 }, // Norway
  pol: { center: [51.92, 19.15],  zoom: 5 }, // Poland
  prt: { center: [39.40, -8.22],  zoom: 6 }, // Portugal
  rou: { center: [45.94, 24.97],  zoom: 5 }, // Romania
  rus: { center: [61.52, 105.32], zoom: 3 }, // Russia
  smr: { center: [43.94, 12.46],  zoom: 6 }, // San Marino
  srb: { center: [44.02, 21.01],  zoom: 6 }, // Serbia
  svk: { center: [48.67, 19.70],  zoom: 6 }, // Slovakia
  svn: { center: [46.15, 14.99],  zoom: 6 }, // Slovenia
  esp: { center: [40.46, -3.75],  zoom: 5 }, // Spain
  swe: { center: [60.13, 18.64],  zoom: 5 }, // Sweden
  che: { center: [46.82, 8.23],   zoom: 6 }, // Switzerland
  ukr: { center: [48.38, 31.17],  zoom: 5 }, // Ukraine
  gbr: { center: [55.38, -3.44],  zoom: 5 }, // United Kingdom
  vat: { center: [41.90, 12.45],  zoom: 6 }, // Vatican City

  // ── Americas (35) ────────────────────────────────────────────────────────────
  atg: { center: [17.06, -61.80],  zoom: 6 }, // Antigua and Barbuda
  arg: { center: [-38.42, -63.62], zoom: 4 }, // Argentina
  bhs: { center: [25.03, -77.40],  zoom: 6 }, // Bahamas
  brb: { center: [13.19, -59.54],  zoom: 6 }, // Barbados
  blz: { center: [17.19, -88.50],  zoom: 6 }, // Belize
  bol: { center: [-16.29, -63.59], zoom: 5 }, // Bolivia
  bra: { center: [-14.24, -51.93], zoom: 4 }, // Brazil
  can: { center: [56.13, -106.35], zoom: 4 }, // Canada
  chl: { center: [-35.68, -71.54], zoom: 4 }, // Chile
  col: { center: [4.57, -74.30],   zoom: 5 }, // Colombia
  cri: { center: [9.75, -83.75],   zoom: 6 }, // Costa Rica
  cub: { center: [21.52, -77.78],  zoom: 6 }, // Cuba
  dma: { center: [15.41, -61.37],  zoom: 6 }, // Dominica
  dom: { center: [18.74, -70.16],  zoom: 6 }, // Dominican Republic
  ecu: { center: [-1.83, -78.18],  zoom: 5 }, // Ecuador
  slv: { center: [13.79, -88.90],  zoom: 6 }, // El Salvador
  grd: { center: [12.12, -61.68],  zoom: 6 }, // Grenada
  gtm: { center: [15.78, -90.23],  zoom: 6 }, // Guatemala
  guy: { center: [4.86, -58.93],   zoom: 5 }, // Guyana
  hti: { center: [18.97, -72.29],  zoom: 6 }, // Haiti
  hnd: { center: [15.20, -86.24],  zoom: 6 }, // Honduras
  jam: { center: [18.11, -77.30],  zoom: 6 }, // Jamaica
  mex: { center: [23.63, -102.55], zoom: 5 }, // Mexico
  nic: { center: [12.87, -85.21],  zoom: 6 }, // Nicaragua
  pan: { center: [8.54, -80.78],   zoom: 6 }, // Panama
  pry: { center: [-23.44, -58.44], zoom: 5 }, // Paraguay
  per: { center: [-9.19, -75.02],  zoom: 5 }, // Peru
  kna: { center: [17.36, -62.78],  zoom: 6 }, // Saint Kitts and Nevis
  lca: { center: [13.91, -60.98],  zoom: 6 }, // Saint Lucia
  vct: { center: [12.98, -61.29],  zoom: 6 }, // Saint Vincent and the Grenadines
  sur: { center: [3.92, -56.03],   zoom: 5 }, // Suriname
  tto: { center: [10.69, -61.22],  zoom: 6 }, // Trinidad and Tobago
  usa: { center: [39.83, -98.58],  zoom: 4 }, // United States
  ury: { center: [-32.52, -55.77], zoom: 5 }, // Uruguay
  ven: { center: [6.42, -66.59],   zoom: 5 }, // Venezuela

  // ── Oceania (14) ─────────────────────────────────────────────────────────────
  aus: { center: [-25.27, 133.78],  zoom: 4 }, // Australia
  fji: { center: [-17.71, 178.07],  zoom: 6 }, // Fiji
  kir: { center: [1.87, -157.36],   zoom: 6 }, // Kiribati
  mhl: { center: [7.13, 171.18],    zoom: 6 }, // Marshall Islands
  fsm: { center: [7.43, 150.55],    zoom: 6 }, // Micronesia
  nru: { center: [-0.52, 166.93],   zoom: 6 }, // Nauru
  nzl: { center: [-40.90, 174.89],  zoom: 5 }, // New Zealand
  plw: { center: [7.51, 134.58],    zoom: 6 }, // Palau
  png: { center: [-6.31, 143.96],   zoom: 5 }, // Papua New Guinea
  wsm: { center: [-13.76, -172.10], zoom: 6 }, // Samoa
  slb: { center: [-9.65, 160.16],   zoom: 6 }, // Solomon Islands
  ton: { center: [-21.18, -175.20], zoom: 6 }, // Tonga
  tuv: { center: [-7.11, 177.64],   zoom: 6 }, // Tuvalu
  vut: { center: [-15.38, 166.96],  zoom: 6 }, // Vanuatu

  // ── Notable territories ───────────────────────────────────────────────────────
  grl: { center: [71.71, -42.60],  zoom: 4 }, // Greenland
  pri: { center: [18.22, -66.59],  zoom: 6 }, // Puerto Rico
  flk: { center: [-51.80, -59.52], zoom: 5 }, // Falkland Islands
  ncl: { center: [-20.90, 165.62], zoom: 6 }, // New Caledonia
  pyf: { center: [-17.68, -149.41],zoom: 6 }, // French Polynesia

  // ── Slug aliases (name-based URLs + ISO-2 codes) ─────────────────────────────
  // Covers URLs like /country/france, /country/fr, /country/united-states, etc.
  // The Globe falls back to name slugs when ISO_A3_EH = '-99' in the GeoJSON
  // (France and a handful of others), so those names MUST be listed here.

  // ── Africa ───────────────────────────────────────────────────────────────────
  algeria:                    { center: [28.03, 1.66],    zoom: 4 },
  angola:                     { center: [-11.20, 17.87],  zoom: 4 },
  benin:                      { center: [9.31, 2.32],     zoom: 5 },
  botswana:                   { center: [-22.33, 24.68],  zoom: 5 },
  'burkina-faso':             { center: [12.36, -1.56],   zoom: 5 },
  burundi:                    { center: [-3.37, 29.92],   zoom: 6 },
  cameroon:                   { center: [3.85, 11.50],    zoom: 5 },
  chad:                       { center: [15.45, 18.73],   zoom: 4 },
  'dr-congo':                 { center: [-4.03, 21.76],   zoom: 4 },
  egypt:                      { center: [26.82, 30.80],   zoom: 5 },
  ethiopia:                   { center: [9.15, 40.49],    zoom: 5 },
  ghana:                      { center: [7.95, -1.02],    zoom: 5 },
  'ivory-coast':              { center: [7.54, -5.55],    zoom: 5 },
  kenya:                      { center: [0.02, 37.91],    zoom: 5 },
  libya:                      { center: [26.34, 17.23],   zoom: 4 },
  madagascar:                 { center: [-18.77, 46.87],  zoom: 5 },
  mali:                       { center: [17.57, -3.99],   zoom: 4 },
  mauritania:                 { center: [21.01, -10.94],  zoom: 4 },
  morocco:                    { center: [31.79, -7.09],   zoom: 5 },
  mozambique:                 { center: [-18.67, 35.53],  zoom: 4 },
  namibia:                    { center: [-22.96, 18.49],  zoom: 5 },
  niger:                      { center: [17.61, 8.08],    zoom: 4 },
  nigeria:                    { center: [9.08, 8.68],     zoom: 5 },
  rwanda:                     { center: [-1.94, 29.87],   zoom: 6 },
  senegal:                    { center: [14.50, -14.45],  zoom: 5 },
  somalia:                    { center: [5.15, 46.20],    zoom: 5 },
  'south-africa':             { center: [-30.56, 22.94],  zoom: 5 },
  'south-sudan':              { center: [6.88, 31.31],    zoom: 5 },
  sudan:                      { center: [12.86, 30.22],   zoom: 4 },
  tanzania:                   { center: [-6.37, 34.89],   zoom: 5 },
  tunisia:                    { center: [33.89, 9.54],    zoom: 5 },
  uganda:                     { center: [1.37, 32.29],    zoom: 5 },
  zambia:                     { center: [-13.13, 27.85],  zoom: 5 },
  zimbabwe:                   { center: [-19.02, 29.15],  zoom: 5 },
  // ISO-2
  dz: { center: [28.03, 1.66],    zoom: 4 },
  eg: { center: [26.82, 30.80],   zoom: 5 },
  et: { center: [9.15, 40.49],    zoom: 5 },
  gh: { center: [7.95, -1.02],    zoom: 5 },
  ke: { center: [0.02, 37.91],    zoom: 5 },
  ma: { center: [31.79, -7.09],   zoom: 5 },
  ng: { center: [9.08, 8.68],     zoom: 5 },
  za: { center: [-30.56, 22.94],  zoom: 5 },
  tz: { center: [-6.37, 34.89],   zoom: 5 },

  // ── Asia ─────────────────────────────────────────────────────────────────────
  afghanistan:                { center: [33.94, 67.71],   zoom: 5 },
  armenia:                    { center: [40.07, 45.04],   zoom: 6 },
  azerbaijan:                 { center: [40.14, 47.58],   zoom: 6 },
  bahrain:                    { center: [26.07, 50.55],   zoom: 6 },
  bangladesh:                 { center: [23.68, 90.36],   zoom: 5 },
  cambodia:                   { center: [12.57, 104.99],  zoom: 5 },
  china:                      { center: [35.86, 104.20],  zoom: 4 },
  georgia:                    { center: [42.31, 43.36],   zoom: 6 },
  india:                      { center: [20.59, 78.96],   zoom: 4 },
  indonesia:                  { center: [-2.55, 118.01],  zoom: 5 },
  iran:                       { center: [32.43, 53.69],   zoom: 5 },
  iraq:                       { center: [33.22, 43.68],   zoom: 5 },
  israel:                     { center: [31.05, 34.85],   zoom: 6 },
  japan:                      { center: [36.20, 138.25],  zoom: 5 },
  jordan:                     { center: [30.59, 36.24],   zoom: 6 },
  kazakhstan:                 { center: [48.02, 66.92],   zoom: 4 },
  kuwait:                     { center: [29.31, 47.48],   zoom: 6 },
  laos:                       { center: [19.86, 102.50],  zoom: 5 },
  lebanon:                    { center: [33.85, 35.86],   zoom: 6 },
  malaysia:                   { center: [4.21, 101.98],   zoom: 5 },
  maldives:                   { center: [3.20, 73.22],    zoom: 6 },
  mongolia:                   { center: [46.86, 103.85],  zoom: 4 },
  myanmar:                    { center: [21.91, 95.96],   zoom: 5 },
  nepal:                      { center: [28.39, 84.12],   zoom: 5 },
  'north-korea':              { center: [40.34, 127.51],  zoom: 5 },
  oman:                       { center: [21.51, 55.92],   zoom: 5 },
  pakistan:                   { center: [30.38, 69.35],   zoom: 5 },
  philippines:                { center: [12.88, 121.77],  zoom: 5 },
  qatar:                      { center: [25.35, 51.18],   zoom: 6 },
  'saudi-arabia':             { center: [23.89, 45.08],   zoom: 4 },
  singapore:                  { center: [1.35, 103.82],   zoom: 6 },
  'south-korea':              { center: [35.91, 127.77],  zoom: 6 },
  'sri-lanka':                { center: [7.87, 80.77],    zoom: 6 },
  syria:                      { center: [34.80, 38.99],   zoom: 5 },
  taiwan:                     { center: [23.70, 120.96],  zoom: 6 }, // Taiwan (China)
  tajikistan:                 { center: [38.86, 71.28],   zoom: 5 },
  thailand:                   { center: [15.87, 100.99],  zoom: 5 },
  'timor-leste':              { center: [-8.87, 125.73],  zoom: 6 },
  turkey:                     { center: [38.96, 35.24],   zoom: 5 },
  turkmenistan:               { center: [38.97, 59.56],   zoom: 5 },
  'united-arab-emirates':     { center: [23.42, 53.85],   zoom: 6 },
  uzbekistan:                 { center: [41.38, 64.59],   zoom: 5 },
  vietnam:                    { center: [14.06, 108.28],  zoom: 5 },
  yemen:                      { center: [15.55, 48.52],   zoom: 5 },
  // ISO-2
  af: { center: [33.94, 67.71],   zoom: 5 },
  bd: { center: [23.68, 90.36],   zoom: 5 },
  cn: { center: [35.86, 104.20],  zoom: 4 },
  id: { center: [-2.55, 118.01],  zoom: 5 },
  in: { center: [20.59, 78.96],   zoom: 4 },
  iq: { center: [33.22, 43.68],   zoom: 5 },
  ir: { center: [32.43, 53.69],   zoom: 5 },
  jp: { center: [36.20, 138.25],  zoom: 5 },
  kr: { center: [35.91, 127.77],  zoom: 6 },
  kz: { center: [48.02, 66.92],   zoom: 4 },
  my: { center: [4.21, 101.98],   zoom: 5 },
  np: { center: [28.39, 84.12],   zoom: 5 },
  pk: { center: [30.38, 69.35],   zoom: 5 },
  ph: { center: [12.88, 121.77],  zoom: 5 },
  sa: { center: [23.89, 45.08],   zoom: 4 },
  sg: { center: [1.35, 103.82],   zoom: 6 },
  th: { center: [15.87, 100.99],  zoom: 5 },
  tr: { center: [38.96, 35.24],   zoom: 5 },
  tw: { center: [23.70, 120.96],  zoom: 6 },
  vn: { center: [14.06, 108.28],  zoom: 5 },

  // ── Europe ───────────────────────────────────────────────────────────────────
  albania:                    { center: [41.15, 20.17],   zoom: 6 },
  andorra:                    { center: [42.55, 1.60],    zoom: 6 },
  austria:                    { center: [47.52, 14.55],   zoom: 6 },
  belarus:                    { center: [53.71, 27.95],   zoom: 5 },
  belgium:                    { center: [50.50, 4.47],    zoom: 6 },
  'bosnia-and-herzegovina':   { center: [44.16, 17.69],   zoom: 6 },
  bulgaria:                   { center: [42.73, 25.49],   zoom: 6 },
  croatia:                    { center: [45.10, 15.20],   zoom: 6 },
  czechia:                    { center: [49.82, 15.47],   zoom: 6 },
  'czech-republic':           { center: [49.82, 15.47],   zoom: 6 },
  denmark:                    { center: [56.26, 9.50],    zoom: 6 },
  estonia:                    { center: [58.60, 25.01],   zoom: 6 },
  finland:                    { center: [61.92, 25.75],   zoom: 5 },
  france:                     { center: [46.23, 2.21],    zoom: 5 }, // ★ primary fix
  germany:                    { center: [51.17, 10.45],   zoom: 5 },
  greece:                     { center: [39.07, 21.82],   zoom: 5 },
  hungary:                    { center: [47.16, 19.50],   zoom: 6 },
  iceland:                    { center: [64.96, -19.02],  zoom: 5 },
  ireland:                    { center: [53.41, -8.24],   zoom: 6 },
  italy:                      { center: [41.87, 12.57],   zoom: 5 },
  kosovo:                     { center: [42.60, 20.90],   zoom: 6 },
  latvia:                     { center: [56.88, 24.60],   zoom: 6 },
  liechtenstein:              { center: [47.17, 9.56],    zoom: 6 },
  lithuania:                  { center: [55.17, 23.88],   zoom: 6 },
  luxembourg:                 { center: [49.82, 6.13],    zoom: 6 },
  malta:                      { center: [35.94, 14.38],   zoom: 6 },
  moldova:                    { center: [47.41, 28.37],   zoom: 6 },
  monaco:                     { center: [43.75, 7.41],    zoom: 6 },
  montenegro:                 { center: [42.71, 19.37],   zoom: 6 },
  netherlands:                { center: [52.13, 5.29],    zoom: 6 },
  'north-macedonia':          { center: [41.61, 21.75],   zoom: 6 },
  norway:                     { center: [60.47, 8.47],    zoom: 5 },
  poland:                     { center: [51.92, 19.15],   zoom: 5 },
  portugal:                   { center: [39.40, -8.22],   zoom: 6 },
  romania:                    { center: [45.94, 24.97],   zoom: 5 },
  russia:                     { center: [61.52, 105.32],  zoom: 3 },
  serbia:                     { center: [44.02, 21.01],   zoom: 6 },
  slovakia:                   { center: [48.67, 19.70],   zoom: 6 },
  slovenia:                   { center: [46.15, 14.99],   zoom: 6 },
  spain:                      { center: [40.46, -3.75],   zoom: 5 },
  sweden:                     { center: [60.13, 18.64],   zoom: 5 },
  switzerland:                { center: [46.82, 8.23],    zoom: 6 },
  ukraine:                    { center: [48.38, 31.17],   zoom: 5 },
  'united-kingdom':           { center: [55.38, -3.44],   zoom: 5 },
  uk:                         { center: [55.38, -3.44],   zoom: 5 },
  'vatican-city':             { center: [41.90, 12.45],   zoom: 6 },
  // ISO-2
  al: { center: [41.15, 20.17],   zoom: 6 },
  at: { center: [47.52, 14.55],   zoom: 6 },
  be: { center: [50.50, 4.47],    zoom: 6 },
  bg: { center: [42.73, 25.49],   zoom: 6 },
  by: { center: [53.71, 27.95],   zoom: 5 },
  ch: { center: [46.82, 8.23],    zoom: 6 },
  cz: { center: [49.82, 15.47],   zoom: 6 },
  de: { center: [51.17, 10.45],   zoom: 5 },
  dk: { center: [56.26, 9.50],    zoom: 6 },
  ee: { center: [58.60, 25.01],   zoom: 6 },
  es: { center: [40.46, -3.75],   zoom: 5 },
  fi: { center: [61.92, 25.75],   zoom: 5 },
  fr: { center: [46.23, 2.21],    zoom: 5 }, // ★ primary fix
  gb: { center: [55.38, -3.44],   zoom: 5 },
  gr: { center: [39.07, 21.82],   zoom: 5 },
  hr: { center: [45.10, 15.20],   zoom: 6 },
  hu: { center: [47.16, 19.50],   zoom: 6 },
  ie: { center: [53.41, -8.24],   zoom: 6 },
  is: { center: [64.96, -19.02],  zoom: 5 },
  it: { center: [41.87, 12.57],   zoom: 5 },
  lt: { center: [55.17, 23.88],   zoom: 6 },
  lu: { center: [49.82, 6.13],    zoom: 6 },
  lv: { center: [56.88, 24.60],   zoom: 6 },
  md: { center: [47.41, 28.37],   zoom: 6 },
  mk: { center: [41.61, 21.75],   zoom: 6 },
  nl: { center: [52.13, 5.29],    zoom: 6 },
  no: { center: [60.47, 8.47],    zoom: 5 },
  pl: { center: [51.92, 19.15],   zoom: 5 },
  pt: { center: [39.40, -8.22],   zoom: 6 },
  ro: { center: [45.94, 24.97],   zoom: 5 },
  rs: { center: [44.02, 21.01],   zoom: 6 },
  ru: { center: [61.52, 105.32],  zoom: 3 },
  se: { center: [60.13, 18.64],   zoom: 5 },
  si: { center: [46.15, 14.99],   zoom: 6 },
  sk: { center: [48.67, 19.70],   zoom: 6 },
  ua: { center: [48.38, 31.17],   zoom: 5 },

  // ── Americas ─────────────────────────────────────────────────────────────────
  argentina:                  { center: [-38.42, -63.62], zoom: 4 },
  bolivia:                    { center: [-16.29, -63.59], zoom: 5 },
  brazil:                     { center: [-14.24, -51.93], zoom: 4 },
  canada:                     { center: [56.13, -106.35], zoom: 4 },
  chile:                      { center: [-35.68, -71.54], zoom: 4 },
  colombia:                   { center: [4.57, -74.30],   zoom: 5 },
  'costa-rica':               { center: [9.75, -83.75],   zoom: 6 },
  cuba:                       { center: [21.52, -77.78],  zoom: 6 },
  ecuador:                    { center: [-1.83, -78.18],  zoom: 5 },
  guatemala:                  { center: [15.78, -90.23],  zoom: 6 },
  haiti:                      { center: [18.97, -72.29],  zoom: 6 },
  honduras:                   { center: [15.20, -86.24],  zoom: 6 },
  jamaica:                    { center: [18.11, -77.30],  zoom: 6 },
  mexico:                     { center: [23.63, -102.55], zoom: 5 },
  nicaragua:                  { center: [12.87, -85.21],  zoom: 6 },
  panama:                     { center: [8.54, -80.78],   zoom: 6 },
  paraguay:                   { center: [-23.44, -58.44], zoom: 5 },
  peru:                       { center: [-9.19, -75.02],  zoom: 5 },
  suriname:                   { center: [3.92, -56.03],   zoom: 5 },
  'trinidad-and-tobago':      { center: [10.69, -61.22],  zoom: 6 },
  'united-states':            { center: [39.83, -98.58],  zoom: 4 },
  usa:                        { center: [39.83, -98.58],  zoom: 4 },
  uruguay:                    { center: [-32.52, -55.77], zoom: 5 },
  venezuela:                  { center: [6.42, -66.59],   zoom: 5 },
  // ISO-2
  ar: { center: [-38.42, -63.62], zoom: 4 },
  br: { center: [-14.24, -51.93], zoom: 4 },
  bo: { center: [-16.29, -63.59], zoom: 5 },
  ca: { center: [56.13, -106.35], zoom: 4 },
  cl: { center: [-35.68, -71.54], zoom: 4 },
  co: { center: [4.57, -74.30],   zoom: 5 },
  cu: { center: [21.52, -77.78],  zoom: 6 },
  mx: { center: [23.63, -102.55], zoom: 5 },
  pe: { center: [-9.19, -75.02],  zoom: 5 },
  us: { center: [39.83, -98.58],  zoom: 4 },
  uy: { center: [-32.52, -55.77], zoom: 5 },
  ve: { center: [6.42, -66.59],   zoom: 5 },

  // ── Oceania ───────────────────────────────────────────────────────────────────
  australia:                  { center: [-25.27, 133.78],  zoom: 4 },
  fiji:                       { center: [-17.71, 178.07],  zoom: 6 },
  'new-zealand':              { center: [-40.90, 174.89],  zoom: 5 },
  'papua-new-guinea':         { center: [-6.31, 143.96],   zoom: 5 },
  samoa:                      { center: [-13.76, -172.10], zoom: 6 },
  // ISO-2
  au: { center: [-25.27, 133.78],  zoom: 4 },
  nz: { center: [-40.90, 174.89],  zoom: 5 },
  pg: { center: [-6.31, 143.96],   zoom: 5 },
}
