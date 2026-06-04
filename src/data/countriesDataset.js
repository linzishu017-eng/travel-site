// Centralized country dataset — 200+ countries and territories.
// Used as fallback data for Country page, Globe navigation, Admin import,
// and search when a country is not yet present in Supabase.
//
// Priority in the app:
//   1. Supabase country data (live, user-curated)
//   2. This dataset (fallback name / centre / image)
//   3. Default empty state
//
// Taiwan is displayed as "Taiwan (China)" per regional convention.
// Internal slug remains "taiwan" for URL compatibility.

// ─── Entry builder ────────────────────────────────────────────────────────────
// name       – display name shown to users
// slug       – URL-safe identifier (used in /country/:slug routes)
// iso2       – ISO 3166-1 alpha-2 (2-letter)
// iso3       – ISO 3166-1 alpha-3 (3-letter, uppercase)
// center     – [lat, lng] map center
// zoom       – Leaflet zoom level
// region     – continent / geographic region
// extraAliases – additional URL aliases beyond slug / iso3 / iso2

function entry(name, slug, iso2, iso3, center, zoom, region, extraAliases = []) {
  return {
    name,
    slug,
    iso2: iso2.toUpperCase(),
    iso3: iso3.toUpperCase(),
    center,
    zoom,
    region,
    image_url: `https://source.unsplash.com/1200x800/?${slug},travel,landmark`,
    aliases: [slug, iso3.toLowerCase(), iso2.toLowerCase(), ...extraAliases],
  }
}

// ─── Dataset ──────────────────────────────────────────────────────────────────

export const COUNTRIES_DATASET = [

  // ── Africa (55) ─────────────────────────────────────────────────────────────
  entry('Algeria',                    'algeria',                    'DZ', 'DZA', [28.03,   1.66],    4, 'Africa'),
  entry('Angola',                     'angola',                     'AO', 'AGO', [-11.20,  17.87],   4, 'Africa'),
  entry('Benin',                      'benin',                      'BJ', 'BEN', [9.31,    2.32],    5, 'Africa'),
  entry('Botswana',                   'botswana',                   'BW', 'BWA', [-22.33,  24.68],   5, 'Africa'),
  entry('Burkina Faso',               'burkina-faso',               'BF', 'BFA', [12.36,  -1.56],    5, 'Africa'),
  entry('Burundi',                    'burundi',                    'BI', 'BDI', [-3.37,   29.92],   6, 'Africa'),
  entry('Cabo Verde',                 'cabo-verde',                 'CV', 'CPV', [15.12,  -23.61],   6, 'Africa', ['cape-verde']),
  entry('Cameroon',                   'cameroon',                   'CM', 'CMR', [3.85,    11.50],   5, 'Africa'),
  entry('Central African Republic',   'central-african-republic',   'CF', 'CAF', [6.61,    20.94],   5, 'Africa', ['car']),
  entry('Chad',                       'chad',                       'TD', 'TCD', [15.45,   18.73],   4, 'Africa'),
  entry('Comoros',                    'comoros',                    'KM', 'COM', [-11.64,  43.33],   6, 'Africa'),
  entry('DR Congo',                   'dr-congo',                   'CD', 'COD', [-4.03,   21.76],   4, 'Africa', ['democratic-republic-of-the-congo', 'drc', 'congo-dr']),
  entry('Republic of Congo',          'congo',                      'CG', 'COG', [-0.23,   15.83],   5, 'Africa', ['republic-of-congo', 'congo-republic']),
  entry('Djibouti',                   'djibouti',                   'DJ', 'DJI', [11.83,   42.59],   6, 'Africa'),
  entry('Egypt',                      'egypt',                      'EG', 'EGY', [26.82,   30.80],   5, 'Africa'),
  entry('Equatorial Guinea',          'equatorial-guinea',          'GQ', 'GNQ', [1.65,    10.27],   6, 'Africa'),
  entry('Eritrea',                    'eritrea',                    'ER', 'ERI', [15.18,   39.78],   5, 'Africa'),
  entry('Eswatini',                   'eswatini',                   'SZ', 'SWZ', [-26.52,  31.47],   6, 'Africa', ['swaziland']),
  entry('Ethiopia',                   'ethiopia',                   'ET', 'ETH', [9.15,    40.49],   5, 'Africa'),
  entry('Gabon',                      'gabon',                      'GA', 'GAB', [-0.80,   11.61],   5, 'Africa'),
  entry('Gambia',                     'gambia',                     'GM', 'GMB', [13.44,  -15.31],   6, 'Africa'),
  entry('Ghana',                      'ghana',                      'GH', 'GHA', [7.95,   -1.02],    5, 'Africa'),
  entry('Guinea',                     'guinea',                     'GN', 'GIN', [11.75,  -15.73],   5, 'Africa'),
  entry('Guinea-Bissau',              'guinea-bissau',              'GW', 'GNB', [11.80,  -15.18],   6, 'Africa'),
  entry('Ivory Coast',                'ivory-coast',                'CI', 'CIV', [7.54,   -5.55],    5, 'Africa', ['cote-divoire', "cote-d-ivoire"]),
  entry('Kenya',                      'kenya',                      'KE', 'KEN', [0.02,    37.91],   5, 'Africa'),
  entry('Lesotho',                    'lesotho',                    'LS', 'LSO', [-29.61,  28.23],   6, 'Africa'),
  entry('Liberia',                    'liberia',                    'LR', 'LBR', [6.43,   -9.43],    5, 'Africa'),
  entry('Libya',                      'libya',                      'LY', 'LBY', [26.34,   17.23],   4, 'Africa'),
  entry('Madagascar',                 'madagascar',                 'MG', 'MDG', [-18.77,  46.87],   5, 'Africa'),
  entry('Malawi',                     'malawi',                     'MW', 'MWI', [-13.25,  34.30],   5, 'Africa'),
  entry('Mali',                       'mali',                       'ML', 'MLI', [17.57,  -3.99],    4, 'Africa'),
  entry('Mauritania',                 'mauritania',                 'MR', 'MRT', [21.01,  -10.94],   4, 'Africa'),
  entry('Mauritius',                  'mauritius',                  'MU', 'MUS', [-20.35,  57.55],   6, 'Africa'),
  entry('Morocco',                    'morocco',                    'MA', 'MAR', [31.79,  -7.09],    5, 'Africa'),
  entry('Mozambique',                 'mozambique',                 'MZ', 'MOZ', [-18.67,  35.53],   4, 'Africa'),
  entry('Namibia',                    'namibia',                    'NA', 'NAM', [-22.96,  18.49],   5, 'Africa'),
  entry('Niger',                      'niger',                      'NE', 'NER', [17.61,   8.08],    4, 'Africa'),
  entry('Nigeria',                    'nigeria',                    'NG', 'NGA', [9.08,    8.68],    5, 'Africa'),
  entry('Rwanda',                     'rwanda',                     'RW', 'RWA', [-1.94,   29.87],   6, 'Africa'),
  entry('São Tomé and Príncipe',      'sao-tome-and-principe',      'ST', 'STP', [0.19,    6.61],    6, 'Africa', ['sao-tome', 'saint-thomas']),
  entry('Senegal',                    'senegal',                    'SN', 'SEN', [14.50,  -14.45],   5, 'Africa'),
  entry('Seychelles',                 'seychelles',                 'SC', 'SYC', [-4.68,   55.49],   6, 'Africa'),
  entry('Sierra Leone',               'sierra-leone',               'SL', 'SLE', [8.46,   -11.78],   5, 'Africa'),
  entry('Somalia',                    'somalia',                    'SO', 'SOM', [5.15,    46.20],   5, 'Africa'),
  entry('South Africa',               'south-africa',               'ZA', 'ZAF', [-30.56,  22.94],   5, 'Africa'),
  entry('South Sudan',                'south-sudan',                'SS', 'SSD', [6.88,    31.31],   5, 'Africa'),
  entry('Sudan',                      'sudan',                      'SD', 'SDN', [12.86,   30.22],   4, 'Africa'),
  entry('Tanzania',                   'tanzania',                   'TZ', 'TZA', [-6.37,   34.89],   5, 'Africa'),
  entry('Togo',                       'togo',                       'TG', 'TGO', [8.62,    0.82],    5, 'Africa'),
  entry('Tunisia',                    'tunisia',                    'TN', 'TUN', [33.89,   9.54],    5, 'Africa'),
  entry('Uganda',                     'uganda',                     'UG', 'UGA', [1.37,    32.29],   5, 'Africa'),
  entry('Western Sahara',             'western-sahara',             'EH', 'ESH', [24.21,  -12.89],   5, 'Africa'),
  entry('Zambia',                     'zambia',                     'ZM', 'ZMB', [-13.13,  27.85],   5, 'Africa'),
  entry('Zimbabwe',                   'zimbabwe',                   'ZW', 'ZWE', [-19.02,  29.15],   5, 'Africa'),

  // ── Asia (49) ───────────────────────────────────────────────────────────────
  entry('Afghanistan',                'afghanistan',                'AF', 'AFG', [33.94,   67.71],   5, 'Asia'),
  entry('Armenia',                    'armenia',                    'AM', 'ARM', [40.07,   45.04],   6, 'Asia'),
  entry('Azerbaijan',                 'azerbaijan',                 'AZ', 'AZE', [40.14,   47.58],   6, 'Asia'),
  entry('Bahrain',                    'bahrain',                    'BH', 'BHR', [26.07,   50.55],   6, 'Asia'),
  entry('Bangladesh',                 'bangladesh',                 'BD', 'BGD', [23.68,   90.36],   5, 'Asia'),
  entry('Bhutan',                     'bhutan',                     'BT', 'BTN', [27.51,   90.43],   6, 'Asia'),
  entry('Brunei',                     'brunei',                     'BN', 'BRN', [4.54,   114.73],   6, 'Asia', ['brunei-darussalam']),
  entry('Cambodia',                   'cambodia',                   'KH', 'KHM', [12.57,  104.99],   5, 'Asia', ['kampuchea']),
  entry('China',                      'china',                      'CN', 'CHN', [35.86,  104.20],   4, 'Asia'),
  entry('Cyprus',                     'cyprus',                     'CY', 'CYP', [35.13,   33.43],   6, 'Asia'),
  entry('Georgia',                    'georgia',                    'GE', 'GEO', [42.31,   43.36],   6, 'Asia'),
  entry('India',                      'india',                      'IN', 'IND', [20.59,   78.96],   4, 'Asia'),
  entry('Indonesia',                  'indonesia',                  'ID', 'IDN', [-2.55,  118.01],   5, 'Asia'),
  entry('Iran',                       'iran',                       'IR', 'IRN', [32.43,   53.69],   5, 'Asia'),
  entry('Iraq',                       'iraq',                       'IQ', 'IRQ', [33.22,   43.68],   5, 'Asia'),
  entry('Israel',                     'israel',                     'IL', 'ISR', [31.05,   34.85],   6, 'Asia'),
  entry('Japan',                      'japan',                      'JP', 'JPN', [36.20,  138.25],   5, 'Asia'),
  entry('Jordan',                     'jordan',                     'JO', 'JOR', [30.59,   36.24],   6, 'Asia'),
  entry('Kazakhstan',                 'kazakhstan',                 'KZ', 'KAZ', [48.02,   66.92],   4, 'Asia'),
  entry('Kuwait',                     'kuwait',                     'KW', 'KWT', [29.31,   47.48],   6, 'Asia'),
  entry('Kyrgyzstan',                 'kyrgyzstan',                 'KG', 'KGZ', [41.20,   74.77],   5, 'Asia'),
  entry('Laos',                       'laos',                       'LA', 'LAO', [19.86,  102.50],   5, 'Asia', ['lao']),
  entry('Lebanon',                    'lebanon',                    'LB', 'LBN', [33.85,   35.86],   6, 'Asia'),
  entry('Malaysia',                   'malaysia',                   'MY', 'MYS', [4.21,   101.98],   5, 'Asia'),
  entry('Maldives',                   'maldives',                   'MV', 'MDV', [3.20,    73.22],   6, 'Asia'),
  entry('Mongolia',                   'mongolia',                   'MN', 'MNG', [46.86,  103.85],   4, 'Asia'),
  entry('Myanmar',                    'myanmar',                    'MM', 'MMR', [21.91,   95.96],   5, 'Asia', ['burma']),
  entry('Nepal',                      'nepal',                      'NP', 'NPL', [28.39,   84.12],   5, 'Asia'),
  entry('North Korea',                'north-korea',                'KP', 'PRK', [40.34,  127.51],   5, 'Asia', ['dprk']),
  entry('Oman',                       'oman',                       'OM', 'OMN', [21.51,   55.92],   5, 'Asia'),
  entry('Pakistan',                   'pakistan',                   'PK', 'PAK', [30.38,   69.35],   5, 'Asia'),
  entry('Palestine',                  'palestine',                  'PS', 'PSE', [31.95,   35.23],   6, 'Asia', ['palestinian-territories']),
  entry('Philippines',                'philippines',                'PH', 'PHL', [12.88,  121.77],   5, 'Asia'),
  entry('Qatar',                      'qatar',                      'QA', 'QAT', [25.35,   51.18],   6, 'Asia'),
  entry('Saudi Arabia',               'saudi-arabia',               'SA', 'SAU', [23.89,   45.08],   4, 'Asia'),
  entry('Singapore',                  'singapore',                  'SG', 'SGP', [1.35,   103.82],   6, 'Asia'),
  entry('South Korea',                'south-korea',                'KR', 'KOR', [35.91,  127.77],   6, 'Asia', ['republic-of-korea', 'korea']),
  entry('Sri Lanka',                  'sri-lanka',                  'LK', 'LKA', [7.87,    80.77],   6, 'Asia', ['ceylon']),
  entry('Syria',                      'syria',                      'SY', 'SYR', [34.80,   38.99],   5, 'Asia'),
  // Taiwan: displayed as "Taiwan (China)" per convention; slug stays "taiwan"
  entry('Taiwan (China)',             'taiwan',                     'TW', 'TWN', [23.70,  120.96],   6, 'Asia', ['taiwan-china']),
  entry('Tajikistan',                 'tajikistan',                 'TJ', 'TJK', [38.86,   71.28],   5, 'Asia'),
  entry('Thailand',                   'thailand',                   'TH', 'THA', [15.87,  100.99],   5, 'Asia'),
  entry('Timor-Leste',                'timor-leste',                'TL', 'TLS', [-8.87,  125.73],   6, 'Asia', ['east-timor', 'timor']),
  entry('Turkey',                     'turkey',                     'TR', 'TUR', [38.96,   35.24],   5, 'Asia', ['turkiye']),
  entry('Turkmenistan',               'turkmenistan',               'TM', 'TKM', [38.97,   59.56],   5, 'Asia'),
  entry('United Arab Emirates',       'united-arab-emirates',       'AE', 'ARE', [23.42,   53.85],   6, 'Asia', ['uae', 'emirates']),
  entry('Uzbekistan',                 'uzbekistan',                 'UZ', 'UZB', [41.38,   64.59],   5, 'Asia'),
  entry('Vietnam',                    'vietnam',                    'VN', 'VNM', [14.06,  108.28],   5, 'Asia', ['viet-nam']),
  entry('Yemen',                      'yemen',                      'YE', 'YEM', [15.55,   48.52],   5, 'Asia'),

  // ── Europe (45) ─────────────────────────────────────────────────────────────
  entry('Albania',                    'albania',                    'AL', 'ALB', [41.15,   20.17],   6, 'Europe'),
  entry('Andorra',                    'andorra',                    'AD', 'AND', [42.55,    1.60],   6, 'Europe'),
  entry('Austria',                    'austria',                    'AT', 'AUT', [47.52,   14.55],   6, 'Europe'),
  entry('Belarus',                    'belarus',                    'BY', 'BLR', [53.71,   27.95],   5, 'Europe'),
  entry('Belgium',                    'belgium',                    'BE', 'BEL', [50.50,    4.47],   6, 'Europe'),
  entry('Bosnia and Herzegovina',     'bosnia-and-herzegovina',     'BA', 'BIH', [44.16,   17.69],   6, 'Europe', ['bosnia', 'herzegovina']),
  entry('Bulgaria',                   'bulgaria',                   'BG', 'BGR', [42.73,   25.49],   6, 'Europe'),
  entry('Croatia',                    'croatia',                    'HR', 'HRV', [45.10,   15.20],   6, 'Europe'),
  entry('Czechia',                    'czechia',                    'CZ', 'CZE', [49.82,   15.47],   6, 'Europe', ['czech-republic']),
  entry('Denmark',                    'denmark',                    'DK', 'DNK', [56.26,    9.50],   6, 'Europe'),
  entry('Estonia',                    'estonia',                    'EE', 'EST', [58.60,   25.01],   6, 'Europe'),
  entry('Finland',                    'finland',                    'FI', 'FIN', [61.92,   25.75],   5, 'Europe'),
  entry('France',                     'france',                     'FR', 'FRA', [46.23,    2.21],   5, 'Europe'),
  entry('Germany',                    'germany',                    'DE', 'DEU', [51.17,   10.45],   5, 'Europe'),
  entry('Greece',                     'greece',                     'GR', 'GRC', [39.07,   21.82],   5, 'Europe'),
  entry('Hungary',                    'hungary',                    'HU', 'HUN', [47.16,   19.50],   6, 'Europe'),
  entry('Iceland',                    'iceland',                    'IS', 'ISL', [64.96,  -19.02],   5, 'Europe'),
  entry('Ireland',                    'ireland',                    'IE', 'IRL', [53.41,   -8.24],   6, 'Europe'),
  entry('Italy',                      'italy',                      'IT', 'ITA', [41.87,   12.57],   5, 'Europe'),
  entry('Kosovo',                     'kosovo',                     'XK', 'XKX', [42.60,   20.90],   6, 'Europe'),
  entry('Latvia',                     'latvia',                     'LV', 'LVA', [56.88,   24.60],   6, 'Europe'),
  entry('Liechtenstein',              'liechtenstein',              'LI', 'LIE', [47.17,    9.56],   6, 'Europe'),
  entry('Lithuania',                  'lithuania',                  'LT', 'LTU', [55.17,   23.88],   6, 'Europe'),
  entry('Luxembourg',                 'luxembourg',                 'LU', 'LUX', [49.82,    6.13],   6, 'Europe'),
  entry('Malta',                      'malta',                      'MT', 'MLT', [35.94,   14.38],   6, 'Europe'),
  entry('Moldova',                    'moldova',                    'MD', 'MDA', [47.41,   28.37],   6, 'Europe'),
  entry('Monaco',                     'monaco',                     'MC', 'MCO', [43.75,    7.41],   6, 'Europe'),
  entry('Montenegro',                 'montenegro',                 'ME', 'MNE', [42.71,   19.37],   6, 'Europe'),
  entry('Netherlands',                'netherlands',                'NL', 'NLD', [52.13,    5.29],   6, 'Europe', ['holland']),
  entry('North Macedonia',            'north-macedonia',            'MK', 'MKD', [41.61,   21.75],   6, 'Europe', ['macedonia']),
  entry('Norway',                     'norway',                     'NO', 'NOR', [60.47,    8.47],   5, 'Europe'),
  entry('Poland',                     'poland',                     'PL', 'POL', [51.92,   19.15],   5, 'Europe'),
  entry('Portugal',                   'portugal',                   'PT', 'PRT', [39.40,   -8.22],   6, 'Europe'),
  entry('Romania',                    'romania',                    'RO', 'ROU', [45.94,   24.97],   5, 'Europe'),
  entry('Russia',                     'russia',                     'RU', 'RUS', [61.52,  105.32],   3, 'Europe'),
  entry('San Marino',                 'san-marino',                 'SM', 'SMR', [43.94,   12.46],   6, 'Europe'),
  entry('Serbia',                     'serbia',                     'RS', 'SRB', [44.02,   21.01],   6, 'Europe'),
  entry('Slovakia',                   'slovakia',                   'SK', 'SVK', [48.67,   19.70],   6, 'Europe'),
  entry('Slovenia',                   'slovenia',                   'SI', 'SVN', [46.15,   14.99],   6, 'Europe'),
  entry('Spain',                      'spain',                      'ES', 'ESP', [40.46,   -3.75],   5, 'Europe'),
  entry('Sweden',                     'sweden',                     'SE', 'SWE', [60.13,   18.64],   5, 'Europe'),
  entry('Switzerland',                'switzerland',                'CH', 'CHE', [46.82,    8.23],   6, 'Europe'),
  entry('Ukraine',                    'ukraine',                    'UA', 'UKR', [48.38,   31.17],   5, 'Europe'),
  entry('United Kingdom',             'united-kingdom',             'GB', 'GBR', [55.38,   -3.44],   5, 'Europe', ['uk', 'great-britain', 'britain']),
  entry('Vatican City',               'vatican-city',               'VA', 'VAT', [41.90,   12.45],   6, 'Europe', ['holy-see']),

  // ── Americas (35) ───────────────────────────────────────────────────────────
  entry('Antigua and Barbuda',        'antigua-and-barbuda',        'AG', 'ATG', [17.06,  -61.80],   6, 'Americas'),
  entry('Argentina',                  'argentina',                  'AR', 'ARG', [-38.42, -63.62],   4, 'Americas'),
  entry('Bahamas',                    'bahamas',                    'BS', 'BHS', [25.03,  -77.40],   6, 'Americas'),
  entry('Barbados',                   'barbados',                   'BB', 'BRB', [13.19,  -59.54],   6, 'Americas'),
  entry('Belize',                     'belize',                     'BZ', 'BLZ', [17.19,  -88.50],   6, 'Americas'),
  entry('Bolivia',                    'bolivia',                    'BO', 'BOL', [-16.29, -63.59],   5, 'Americas'),
  entry('Brazil',                     'brazil',                     'BR', 'BRA', [-14.24, -51.93],   4, 'Americas'),
  entry('Canada',                     'canada',                     'CA', 'CAN', [56.13, -106.35],   4, 'Americas'),
  entry('Chile',                      'chile',                      'CL', 'CHL', [-35.68, -71.54],   4, 'Americas'),
  entry('Colombia',                   'colombia',                   'CO', 'COL', [4.57,   -74.30],   5, 'Americas'),
  entry('Costa Rica',                 'costa-rica',                 'CR', 'CRI', [9.75,   -83.75],   6, 'Americas'),
  entry('Cuba',                       'cuba',                       'CU', 'CUB', [21.52,  -77.78],   6, 'Americas'),
  entry('Dominica',                   'dominica',                   'DM', 'DMA', [15.41,  -61.37],   6, 'Americas'),
  entry('Dominican Republic',         'dominican-republic',         'DO', 'DOM', [18.74,  -70.16],   6, 'Americas'),
  entry('Ecuador',                    'ecuador',                    'EC', 'ECU', [-1.83,  -78.18],   5, 'Americas'),
  entry('El Salvador',                'el-salvador',                'SV', 'SLV', [13.79,  -88.90],   6, 'Americas'),
  entry('Grenada',                    'grenada',                    'GD', 'GRD', [12.12,  -61.68],   6, 'Americas'),
  entry('Guatemala',                  'guatemala',                  'GT', 'GTM', [15.78,  -90.23],   6, 'Americas'),
  entry('Guyana',                     'guyana',                     'GY', 'GUY', [4.86,   -58.93],   5, 'Americas'),
  entry('Haiti',                      'haiti',                      'HT', 'HTI', [18.97,  -72.29],   6, 'Americas'),
  entry('Honduras',                   'honduras',                   'HN', 'HND', [15.20,  -86.24],   6, 'Americas'),
  entry('Jamaica',                    'jamaica',                    'JM', 'JAM', [18.11,  -77.30],   6, 'Americas'),
  entry('Mexico',                     'mexico',                     'MX', 'MEX', [23.63, -102.55],   5, 'Americas'),
  entry('Nicaragua',                  'nicaragua',                  'NI', 'NIC', [12.87,  -85.21],   6, 'Americas'),
  entry('Panama',                     'panama',                     'PA', 'PAN', [8.54,   -80.78],   6, 'Americas'),
  entry('Paraguay',                   'paraguay',                   'PY', 'PRY', [-23.44, -58.44],   5, 'Americas'),
  entry('Peru',                       'peru',                       'PE', 'PER', [-9.19,  -75.02],   5, 'Americas'),
  entry('Saint Kitts and Nevis',      'saint-kitts-and-nevis',      'KN', 'KNA', [17.36,  -62.78],   6, 'Americas', ['st-kitts']),
  entry('Saint Lucia',                'saint-lucia',                'LC', 'LCA', [13.91,  -60.98],   6, 'Americas', ['st-lucia']),
  entry('Saint Vincent and the Grenadines', 'saint-vincent-and-the-grenadines', 'VC', 'VCT', [12.98, -61.29], 6, 'Americas', ['st-vincent']),
  entry('Suriname',                   'suriname',                   'SR', 'SUR', [3.92,   -56.03],   5, 'Americas'),
  entry('Trinidad and Tobago',        'trinidad-and-tobago',        'TT', 'TTO', [10.69,  -61.22],   6, 'Americas', ['trinidad']),
  entry('United States',              'united-states',              'US', 'USA', [39.83,  -98.58],   4, 'Americas', ['america', 'usa']),
  entry('Uruguay',                    'uruguay',                    'UY', 'URY', [-32.52, -55.77],   5, 'Americas'),
  entry('Venezuela',                  'venezuela',                  'VE', 'VEN', [6.42,   -66.59],   5, 'Americas'),

  // ── Oceania (14) ────────────────────────────────────────────────────────────
  entry('Australia',                  'australia',                  'AU', 'AUS', [-25.27, 133.78],   4, 'Oceania'),
  entry('Fiji',                       'fiji',                       'FJ', 'FJI', [-17.71, 178.07],   6, 'Oceania'),
  entry('Kiribati',                   'kiribati',                   'KI', 'KIR', [1.87,  -157.36],   6, 'Oceania'),
  entry('Marshall Islands',           'marshall-islands',           'MH', 'MHL', [7.13,   171.18],   6, 'Oceania'),
  entry('Micronesia',                 'micronesia',                 'FM', 'FSM', [7.43,   150.55],   6, 'Oceania'),
  entry('Nauru',                      'nauru',                      'NR', 'NRU', [-0.52,  166.93],   6, 'Oceania'),
  entry('New Zealand',                'new-zealand',                'NZ', 'NZL', [-40.90, 174.89],   5, 'Oceania'),
  entry('Palau',                      'palau',                      'PW', 'PLW', [7.51,   134.58],   6, 'Oceania'),
  entry('Papua New Guinea',           'papua-new-guinea',           'PG', 'PNG', [-6.31,  143.96],   5, 'Oceania', ['png']),
  entry('Samoa',                      'samoa',                      'WS', 'WSM', [-13.76, -172.10],   6, 'Oceania'),
  entry('Solomon Islands',            'solomon-islands',            'SB', 'SLB', [-9.65,  160.16],   6, 'Oceania'),
  entry('Tonga',                      'tonga',                      'TO', 'TON', [-21.18, -175.20],   6, 'Oceania'),
  entry('Tuvalu',                     'tuvalu',                     'TV', 'TUV', [-7.11,  177.64],   6, 'Oceania'),
  entry('Vanuatu',                    'vanuatu',                    'VU', 'VUT', [-15.38, 166.96],   6, 'Oceania'),

  // ── Notable territories (5) ─────────────────────────────────────────────────
  entry('Greenland',                  'greenland',                  'GL', 'GRL', [71.71,  -42.60],   4, 'Arctic'),
  entry('Puerto Rico',                'puerto-rico',                'PR', 'PRI', [18.22,  -66.59],   6, 'Americas'),
  entry('Falkland Islands',           'falkland-islands',           'FK', 'FLK', [-51.80, -59.52],   5, 'Americas', ['malvinas']),
  entry('New Caledonia',              'new-caledonia',              'NC', 'NCL', [-20.90, 165.62],   6, 'Oceania'),
  entry('French Polynesia',           'french-polynesia',           'PF', 'PYF', [-17.68, -149.41],  6, 'Oceania', ['tahiti']),
]

// ─── Lookup maps (built once at module load) ──────────────────────────────────

const _bySlug  = new Map()
const _byIso3  = new Map()
const _byIso2  = new Map()
const _byAlias = new Map()

for (const c of COUNTRIES_DATASET) {
  _bySlug.set(c.slug, c)
  _byIso3.set(c.iso3.toLowerCase(), c)
  // iso2 lookup: don't override if two codes collide (very rare, e.g. XK/Kosovo)
  if (!_byIso2.has(c.iso2.toLowerCase())) _byIso2.set(c.iso2.toLowerCase(), c)
  for (const alias of c.aliases) {
    if (!_byAlias.has(alias)) _byAlias.set(alias, c)
  }
}

// ─── Public helpers ───────────────────────────────────────────────────────────

/**
 * Comprehensive lookup by slug, ISO-3, ISO-2 code, or any registered alias.
 * Returns the matching dataset entry or null.
 */
export function lookupCountry(id) {
  if (!id) return null
  const q = id.toLowerCase().trim()
  return _bySlug.get(q) ?? _byIso3.get(q) ?? _byIso2.get(q) ?? _byAlias.get(q) ?? null
}

/**
 * Returns country by slug only (fastest path).
 */
export function getCountryBySlug(slug) {
  return _bySlug.get(slug?.toLowerCase().trim() ?? '') ?? null
}

/**
 * Returns country by ISO-3 code (case-insensitive).
 */
export function getCountryByIso3(iso3) {
  return _byIso3.get(iso3?.toLowerCase().trim() ?? '') ?? null
}

/**
 * Returns country by ISO-2 code (case-insensitive).
 */
export function getCountryByIso2(iso2) {
  return _byIso2.get(iso2?.toLowerCase().trim() ?? '') ?? null
}

/**
 * Resolve any URL identifier (slug / ISO-2 / ISO-3 / alias) to its
 * canonical slug. Returns the original string when no match is found.
 */
export function resolveSlug(id) {
  if (!id) return ''
  return lookupCountry(id)?.slug ?? id.toLowerCase().trim()
}

/**
 * Get the dataset-level image URL for a country slug.
 */
export function getDatasetImageUrl(slug) {
  return lookupCountry(slug)?.image_url
    ?? `https://source.unsplash.com/1200x800/?${encodeURIComponent(slug)},travel`
}
