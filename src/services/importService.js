// ─── Slug helper ──────────────────────────────────────────────────────────────
// Imported from the shared utility (same rules everywhere) and re-exported
// so callers can `import { slugify } from '../../services/importService'`
// without changing their import paths.

import { slugify } from '../utils/slugify'
export { slugify }

// ─── Country data ─────────────────────────────────────────────────────────────
// Format: [name, iso2, iso3, centerLat, centerLng, bboxWest, bboxSouth, bboxEast, bboxNorth]
// bbox = [west, south, east, north] in decimal degrees

const COUNTRY_DATA = [
  // Africa
  ['Algeria',                  'DZ', 'DZA',  28.0,   1.7,   -8.7,  19.0,  12.0,  37.1],
  ['Angola',                   'AO', 'AGO', -11.2,  17.9,   11.7, -18.0,  24.1,  -4.4],
  ['Benin',                    'BJ', 'BEN',   9.3,   2.3,    0.8,   6.2,   3.8,  12.4],
  ['Botswana',                 'BW', 'BWA', -22.3,  24.7,   20.0, -26.9,  29.4, -17.8],
  ['Burkina Faso',             'BF', 'BFA',  12.4,  -1.6,   -5.5,   9.4,   2.4,  15.1],
  ['Burundi',                  'BI', 'BDI',  -3.4,  29.9,   29.0,  -4.5,  30.9,  -2.3],
  ['Cameroon',                 'CM', 'CMR',   5.7,  12.4,    8.5,   1.6,  16.0,  12.5],
  ['Cape Verde',               'CV', 'CPV',  16.0, -24.0,  -25.4,  14.8, -22.7,  17.2],
  ['Central African Republic', 'CF', 'CAF',   6.6,  20.9,   14.4,   2.2,  27.5,  11.0],
  ['Chad',                     'TD', 'TCD',  15.5,  18.7,   13.5,   7.5,  24.0,  23.5],
  ['Comoros',                  'KM', 'COM', -11.9,  43.9,   43.2, -12.4,  44.5, -11.4],
  ['DR Congo',                 'CD', 'COD',  -4.0,  24.5,   12.2, -13.5,  31.3,   5.4],
  ['Congo',                    'CG', 'COG',  -0.8,  15.2,   11.2,  -5.1,  18.6,   3.7],
  ['Djibouti',                 'DJ', 'DJI',  11.8,  42.6,   41.8,  10.9,  43.4,  12.7],
  ['Egypt',                    'EG', 'EGY',  26.8,  30.8,   24.7,  22.0,  37.0,  31.7],
  ['Equatorial Guinea',        'GQ', 'GNQ',   2.0,   9.5,    5.6,   1.0,  11.3,   3.8],
  ['Eritrea',                  'ER', 'ERI',  15.2,  39.8,   36.4,  12.4,  43.1,  18.0],
  ['Eswatini',                 'SZ', 'SWZ', -26.5,  31.5,   30.8, -27.3,  32.1, -25.7],
  ['Ethiopia',                 'ET', 'ETH',   9.1,  40.5,   33.0,   3.4,  48.0,  14.9],
  ['Gabon',                    'GA', 'GAB',  -0.8,  11.6,    8.7,  -4.0,  14.5,   2.3],
  ['Gambia',                   'GM', 'GMB',  13.5, -15.3,  -16.8,  13.1, -13.8,  13.8],
  ['Ghana',                    'GH', 'GHA',   8.0,  -1.1,   -3.3,   4.7,   1.2,  11.2],
  ['Guinea',                   'GN', 'GIN',  11.0, -11.8,  -15.1,   7.2,  -7.6,  12.7],
  ['Guinea-Bissau',            'GW', 'GNB',  11.8, -14.9,  -16.7,  10.9, -13.6,  12.7],
  ['Ivory Coast',              'CI', 'CIV',   7.5,  -5.5,   -8.6,   4.4,  -2.5,  10.7],
  ['Kenya',                    'KE', 'KEN',   0.0,  38.0,   33.9,  -4.7,  41.9,   4.6],
  ['Lesotho',                  'LS', 'LSO', -29.6,  28.2,   27.0, -30.7,  29.5, -28.6],
  ['Liberia',                  'LR', 'LBR',   6.5,  -9.4,  -11.5,   4.4,  -7.4,   8.6],
  ['Libya',                    'LY', 'LBY',  26.3,  17.2,    9.4,  19.6,  25.2,  33.2],
  ['Madagascar',               'MG', 'MDG', -18.8,  46.9,   43.3, -25.6,  50.5, -11.9],
  ['Malawi',                   'MW', 'MWI', -13.3,  34.3,   32.7, -17.1,  35.9,  -9.4],
  ['Mali',                     'ML', 'MLI',  17.6,  -2.0,   -4.2,  10.1,   4.3,  25.0],
  ['Mauritania',               'MR', 'MRT',  20.3, -10.9,  -17.1,  14.7,  -4.8,  27.3],
  ['Mauritius',                'MU', 'MUS', -20.3,  57.6,   56.5, -20.5,  63.5, -10.3],
  ['Morocco',                  'MA', 'MAR',  31.8,  -5.4,  -13.2,  27.7,  -0.9,  35.9],
  ['Mozambique',               'MZ', 'MOZ', -18.7,  35.5,   30.2, -26.9,  40.8, -10.5],
  ['Namibia',                  'NA', 'NAM', -22.0,  18.5,   11.7, -29.1,  25.3, -17.0],
  ['Niger',                    'NE', 'NER',  17.6,   8.1,    0.2,  11.7,  15.9,  23.5],
  ['Nigeria',                  'NG', 'NGA',   9.1,   8.7,    2.7,   4.2,  14.7,  13.9],
  ['Rwanda',                   'RW', 'RWA',  -1.9,  30.0,   28.9,  -2.8,  30.9,  -1.1],
  ['Senegal',                  'SN', 'SEN',  14.5, -14.5,  -17.5,  12.3, -11.4,  16.7],
  ['Sierra Leone',             'SL', 'SLE',   8.5, -11.8,  -13.3,   6.9, -10.3,  10.0],
  ['Somalia',                  'SO', 'SOM',   6.0,  46.2,   41.0,  -1.7,  51.1,  12.0],
  ['South Africa',             'ZA', 'ZAF', -29.0,  25.1,   16.5, -34.8,  32.9, -22.1],
  ['South Sudan',              'SS', 'SSD',   7.9,  30.2,   23.9,   3.5,  36.0,  12.2],
  ['Sudan',                    'SD', 'SDN',  15.6,  30.2,   21.9,   8.7,  38.5,  22.2],
  ['Tanzania',                 'TZ', 'TZA',  -6.4,  35.0,   29.3, -11.8,  40.4,  -1.0],
  ['Togo',                     'TG', 'TGO',   8.6,   0.9,    0.1,   6.1,   1.8,  11.1],
  ['Tunisia',                  'TN', 'TUN',  33.9,   9.5,    7.5,  30.2,  11.6,  37.3],
  ['Uganda',                   'UG', 'UGA',   1.4,  32.3,   29.6,  -1.5,  35.0,   4.2],
  ['Zambia',                   'ZM', 'ZMB', -13.1,  27.8,   21.9, -18.1,  33.5,  -8.2],
  ['Zimbabwe',                 'ZW', 'ZWE', -20.0,  29.2,   25.2, -22.4,  33.1, -15.6],

  // Americas
  ['Argentina',                'AR', 'ARG', -38.4, -63.6,  -73.6, -55.1, -53.6, -21.8],
  ['Bahamas',                  'BS', 'BHS',  25.0, -77.4,  -80.5,  20.9, -72.7,  26.9],
  ['Barbados',                 'BB', 'BRB',  13.2, -59.5,  -59.7,  13.0, -59.4,  13.3],
  ['Belize',                   'BZ', 'BLZ',  17.2, -88.5,  -89.2,  15.9, -87.8,  18.5],
  ['Bolivia',                  'BO', 'BOL', -16.3, -63.6,  -69.6, -22.9, -57.5,  -9.7],
  ['Brazil',                   'BR', 'BRA', -14.2, -51.9,  -74.0, -33.7, -34.7,   5.2],
  ['Canada',                   'CA', 'CAN',  60.0, -95.0, -141.0,  41.7, -52.6,  83.1],
  ['Chile',                    'CL', 'CHL', -35.7, -71.5, -109.5, -55.9, -66.4, -17.5],
  ['Colombia',                 'CO', 'COL',   4.1, -72.9,  -81.7,  -4.2, -66.9,  13.4],
  ['Costa Rica',               'CR', 'CRI',   9.7, -84.2,  -86.0,   5.5, -82.6,  11.2],
  ['Cuba',                     'CU', 'CUB',  22.0, -79.5,  -85.0,  19.8, -74.2,  23.2],
  ['Dominican Republic',       'DO', 'DOM',  18.7, -70.2,  -72.0,  17.6, -68.3,  19.9],
  ['Ecuador',                  'EC', 'ECU',  -1.8, -78.2,  -81.0,  -5.0, -75.2,   1.4],
  ['El Salvador',              'SV', 'SLV',  13.8, -88.9,  -90.1,  13.2, -87.7,  14.4],
  ['Guatemala',                'GT', 'GTM',  15.8, -90.2,  -92.2,  13.7, -88.2,  17.8],
  ['Guyana',                   'GY', 'GUY',   4.9, -58.9,  -61.4,   1.2, -56.5,   8.6],
  ['Haiti',                    'HT', 'HTI',  19.0, -72.8,  -74.5,  18.0, -71.6,  20.1],
  ['Honduras',                 'HN', 'HND',  15.2, -86.2,  -89.4,  13.0, -83.2,  16.0],
  ['Jamaica',                  'JM', 'JAM',  18.1, -77.3,  -78.3,  17.7, -76.2,  18.5],
  ['Mexico',                   'MX', 'MEX',  23.6,-102.6, -118.5,  14.5, -86.7,  32.7],
  ['Nicaragua',                'NI', 'NIC',  12.9, -85.2,  -87.7,  10.7, -83.2,  15.0],
  ['Panama',                   'PA', 'PAN',   8.5, -80.1,  -83.1,   7.2, -77.2,   9.7],
  ['Paraguay',                 'PY', 'PRY', -23.4, -58.4,  -62.6, -27.6, -54.3, -19.3],
  ['Peru',                     'PE', 'PER',  -9.2, -75.0,  -81.4, -18.4, -68.7,   0.0],
  ['Suriname',                 'SR', 'SUR',   3.9, -56.0,  -58.1,   1.8, -54.0,   6.0],
  ['Trinidad and Tobago',      'TT', 'TTO',  10.5, -61.2,  -61.9,  10.0, -60.9,  10.9],
  ['United States',            'US', 'USA',  39.5, -98.3, -179.2,  18.9, -66.9,  71.4],
  ['Uruguay',                  'UY', 'URY', -32.5, -56.0,  -58.4, -35.0, -53.2, -30.1],
  ['Venezuela',                'VE', 'VEN',   8.0, -66.6,  -73.4,   0.7, -59.8,  12.2],

  // Asia
  ['Afghanistan',              'AF', 'AFG',  33.9,  67.7,   60.5,  29.4,  74.9,  38.5],
  ['Armenia',                  'AM', 'ARM',  40.1,  44.5,   43.6,  38.8,  46.6,  41.3],
  ['Azerbaijan',               'AZ', 'AZE',  40.1,  47.6,   44.7,  38.3,  50.7,  41.9],
  ['Bahrain',                  'BH', 'BHR',  26.0,  50.6,   50.5,  25.8,  50.6,  26.2],
  ['Bangladesh',               'BD', 'BGD',  23.7,  90.4,   88.0,  20.7,  92.7,  26.6],
  ['Bhutan',                   'BT', 'BTN',  27.5,  90.4,   88.8,  26.7,  92.1,  28.3],
  ['Brunei',                   'BN', 'BRN',   4.5, 114.7,  114.1,   4.0, 115.4,   5.1],
  ['Cambodia',                 'KH', 'KHM',  12.6, 105.0,  102.3,  10.5, 107.6,  14.7],
  ['China',                    'CN', 'CHN',  35.9, 104.2,   73.5,  18.2, 134.8,  53.6],
  ['Cyprus',                   'CY', 'CYP',  35.1,  33.4,   32.3,  34.6,  34.0,  35.7],
  ['Georgia',                  'GE', 'GEO',  42.3,  43.4,   40.0,  41.1,  46.7,  43.6],
  ['India',                    'IN', 'IND',  20.6,  79.0,   68.2,   8.1,  97.4,  37.1],
  ['Indonesia',                'ID', 'IDN',  -2.5, 118.0,   95.0, -11.0, 141.0,   5.9],
  ['Iran',                     'IR', 'IRN',  32.4,  53.7,   44.0,  25.1,  63.3,  39.8],
  ['Iraq',                     'IQ', 'IRQ',  33.2,  43.7,   38.8,  29.1,  48.6,  37.4],
  ['Israel',                   'IL', 'ISR',  31.5,  34.9,   34.3,  29.5,  35.9,  33.3],
  ['Japan',                    'JP', 'JPN',  36.2, 138.3,  122.9,  24.4, 154.0,  45.5],
  ['Jordan',                   'JO', 'JOR',  31.2,  36.8,   35.0,  29.2,  39.3,  33.4],
  ['Kazakhstan',               'KZ', 'KAZ',  48.0,  66.9,   50.0,  40.6,  87.4,  55.4],
  ['Kuwait',                   'KW', 'KWT',  29.5,  47.5,   46.6,  28.5,  48.4,  30.1],
  ['Kyrgyzstan',               'KG', 'KGZ',  41.2,  74.8,   69.5,  39.2,  80.3,  43.2],
  ['Laos',                     'LA', 'LAO',  18.2, 103.9,  100.1,  13.9, 107.6,  22.5],
  ['Lebanon',                  'LB', 'LBN',  33.9,  35.9,   35.1,  33.1,  36.6,  34.7],
  ['Malaysia',                 'MY', 'MYS',   4.2, 109.5,  100.1,   0.9, 119.3,   7.4],
  ['Maldives',                 'MV', 'MDV',   3.2,  73.2,   72.7,  -0.7,  73.8,   7.1],
  ['Mongolia',                 'MN', 'MNG',  46.9, 103.8,   87.8,  41.6, 119.9,  52.1],
  ['Myanmar',                  'MM', 'MMR',  19.2,  95.9,   92.2,   9.8, 101.2,  28.3],
  ['Nepal',                    'NP', 'NPL',  28.4,  84.1,   80.1,  26.4,  88.2,  30.4],
  ['North Korea',              'KP', 'PRK',  40.3, 127.5,  124.3,  37.7, 130.8,  43.0],
  ['Oman',                     'OM', 'OMN',  21.5,  57.6,   51.8,  16.6,  59.8,  26.1],
  ['Pakistan',                 'PK', 'PAK',  30.4,  69.3,   60.9,  23.7,  77.8,  37.1],
  ['Palestine',                'PS', 'PSE',  31.9,  35.3,   34.2,  31.2,  35.6,  32.6],
  ['Philippines',              'PH', 'PHL',  12.9, 122.0,  116.9,   4.6, 126.6,  21.1],
  ['Qatar',                    'QA', 'QAT',  25.4,  51.2,   50.8,  24.6,  51.6,  26.2],
  ['Russia',                   'RU', 'RUS',  61.5, 105.3,   27.3,  41.2, 180.0,  81.9],
  ['Saudi Arabia',             'SA', 'SAU',  24.0,  45.1,   36.7,  16.4,  55.7,  32.2],
  ['Singapore',                'SG', 'SGP',   1.3, 103.8,  103.6,   1.2, 104.0,   1.5],
  ['South Korea',              'KR', 'KOR',  35.9, 127.8,  125.9,  33.1, 129.6,  38.6],
  ['Sri Lanka',                'LK', 'LKA',   7.9,  80.7,   79.5,   5.9,  81.9,   9.8],
  ['Syria',                    'SY', 'SYR',  34.8,  38.2,   35.7,  32.3,  42.4,  37.3],
  ['Taiwan',                   'TW', 'TWN',  23.7, 121.0,  120.1,  22.0, 122.0,  25.1],
  ['Tajikistan',               'TJ', 'TJK',  38.9,  71.3,   67.3,  36.7,  75.2,  41.0],
  ['Thailand',                 'TH', 'THA',  15.9, 101.0,   97.4,   5.6, 105.6,  20.5],
  ['Timor-Leste',              'TL', 'TLS',  -8.8, 125.7,  124.1,  -9.5, 127.3,  -8.1],
  ['Turkmenistan',             'TM', 'TKM',  39.0,  59.6,   52.4,  35.1,  66.7,  42.8],
  ['United Arab Emirates',     'AE', 'ARE',  24.0,  54.0,   51.6,  22.5,  56.4,  26.1],
  ['Uzbekistan',               'UZ', 'UZB',  41.4,  63.9,   56.0,  37.2,  73.1,  45.6],
  ['Vietnam',                  'VN', 'VNM',  14.1, 108.3,  102.1,   8.6, 109.5,  23.4],
  ['Yemen',                    'YE', 'YEM',  15.6,  48.5,   42.6,  12.1,  53.1,  19.0],

  // Europe
  ['Albania',                  'AL', 'ALB',  41.2,  20.2,   19.3,  39.6,  21.1,  42.7],
  ['Andorra',                  'AD', 'AND',  42.5,   1.6,    1.4,  42.4,   1.8,  42.7],
  ['Austria',                  'AT', 'AUT',  47.5,  13.5,    9.5,  46.4,  17.2,  49.0],
  ['Belarus',                  'BY', 'BLR',  53.7,  28.0,   23.2,  51.3,  32.8,  56.2],
  ['Belgium',                  'BE', 'BEL',  50.5,   4.5,    2.5,  49.5,   6.4,  51.5],
  ['Bosnia and Herzegovina',   'BA', 'BIH',  44.2,  17.7,   15.7,  42.6,  19.6,  45.3],
  ['Bulgaria',                 'BG', 'BGR',  42.7,  25.5,   22.4,  41.2,  28.6,  44.2],
  ['Croatia',                  'HR', 'HRV',  45.1,  16.5,   13.5,  42.4,  19.4,  46.6],
  ['Czech Republic',           'CZ', 'CZE',  49.8,  15.5,   12.1,  48.6,  18.9,  51.1],
  ['Denmark',                  'DK', 'DNK',  56.3,  10.4,    8.1,  54.6,  15.2,  57.8],
  ['Estonia',                  'EE', 'EST',  58.6,  25.0,   21.8,  57.5,  28.2,  59.7],
  ['Finland',                  'FI', 'FIN',  64.9,  26.0,   20.5,  59.7,  31.6,  70.1],
  ['France',                   'FR', 'FRA',  46.2,   2.2,   -5.1,  41.3,   9.6,  51.1],
  ['Germany',                  'DE', 'DEU',  51.2,  10.4,    5.9,  47.3,  15.0,  55.1],
  ['Greece',                   'GR', 'GRC',  39.1,  22.6,   19.4,  34.8,  29.6,  41.7],
  ['Hungary',                  'HU', 'HUN',  47.2,  19.5,   16.1,  45.7,  22.9,  48.6],
  ['Iceland',                  'IS', 'ISL',  65.0, -19.0,  -24.5,  63.4, -13.5,  66.5],
  ['Ireland',                  'IE', 'IRL',  53.4,  -8.2,  -10.5,  51.4,  -6.0,  55.4],
  ['Italy',                    'IT', 'ITA',  41.9,  12.6,    6.8,  35.5,  18.5,  47.1],
  ['Kosovo',                   'XK', 'XKX',  42.6,  20.9,   20.0,  41.9,  21.8,  43.3],
  ['Latvia',                   'LV', 'LVA',  56.9,  24.6,   21.1,  55.7,  28.2,  57.9],
  ['Liechtenstein',            'LI', 'LIE',  47.2,   9.6,    9.5,  47.1,   9.6,  47.3],
  ['Lithuania',                'LT', 'LTU',  55.2,  23.9,   20.9,  53.9,  26.8,  56.5],
  ['Luxembourg',               'LU', 'LUX',  49.8,   6.1,    5.7,  49.4,   6.5,  50.2],
  ['Malta',                    'MT', 'MLT',  35.9,  14.4,   14.2,  35.8,  14.6,  36.1],
  ['Moldova',                  'MD', 'MDA',  47.1,  28.4,   26.6,  45.5,  30.1,  48.5],
  ['Monaco',                   'MC', 'MCO',  43.7,   7.4,    7.4,  43.7,   7.4,  43.8],
  ['Montenegro',               'ME', 'MNE',  42.7,  19.4,   18.5,  41.9,  20.4,  43.5],
  ['Netherlands',              'NL', 'NLD',  52.1,   5.3,    3.4,  50.8,   7.2,  53.6],
  ['North Macedonia',          'MK', 'MKD',  41.6,  21.7,   20.5,  40.8,  23.0,  42.4],
  ['Norway',                   'NO', 'NOR',  64.5,  17.9,    5.0,  58.0,  31.3,  71.2],
  ['Poland',                   'PL', 'POL',  51.9,  19.1,   14.1,  49.0,  24.2,  54.9],
  ['Portugal',                 'PT', 'PRT',  39.4,  -8.2,   -9.5,  37.0,  -6.2,  42.2],
  ['Romania',                  'RO', 'ROU',  45.9,  25.0,   20.3,  43.6,  29.7,  48.3],
  ['Serbia',                   'RS', 'SRB',  44.0,  20.9,   18.8,  42.2,  23.0,  46.2],
  ['Slovakia',                 'SK', 'SVK',  48.7,  19.7,   16.8,  47.7,  22.6,  49.6],
  ['Slovenia',                 'SI', 'SVN',  46.2,  15.0,   13.4,  45.4,  16.6,  46.9],
  ['Spain',                    'ES', 'ESP',  40.5,  -3.7,  -18.2,  27.6,   4.3,  43.8],
  ['Sweden',                   'SE', 'SWE',  62.2,  16.3,   11.1,  55.3,  24.2,  69.1],
  ['Switzerland',              'CH', 'CHE',  46.8,   8.2,    6.0,  45.8,  10.5,  47.8],
  ['Ukraine',                  'UA', 'UKR',  48.4,  31.2,   22.1,  44.4,  40.2,  52.4],
  ['United Kingdom',           'GB', 'GBR',  54.7,  -3.4,   -7.6,  50.0,   1.8,  60.8],

  // Oceania
  ['Australia',                'AU', 'AUS', -25.3, 133.8,  113.3, -43.6, 153.6, -10.7],
  ['Fiji',                     'FJ', 'FJI', -17.7, 178.1,  177.0, -20.7, 180.0, -12.5],
  ['New Zealand',              'NZ', 'NZL', -41.5, 172.8,  166.4, -47.3, 178.6, -34.4],
  ['Papua New Guinea',         'PG', 'PNG',  -6.3, 147.2,  140.8, -11.7, 155.0,  -1.3],
  ['Solomon Islands',          'SB', 'SLB',  -8.9, 160.2,  155.5, -11.9, 167.0,  -4.5],
]

// Build the exported country list from compact data
export const IMPORTABLE_COUNTRIES = COUNTRY_DATA.map(
  ([name, iso2, iso3, lat, lng, w, s, e, n]) => ({
    name,
    slug: slugify(name),
    iso2,
    iso3,
    code: iso3, // backward-compat: used when inserting to Supabase
    lat,
    lng,
    bbox: [w, s, e, n], // [west, south, east, north]
  }),
)

// Countries with a very large bounding box (≥ 2000 sq-deg) benefit most from
// region-based searching. The UI can use this to show a search-region hint.
export function isLargeCountry(country) {
  if (!country?.bbox) return false
  const [w, s, e, n] = country.bbox
  return (e - w) * (n - s) >= 2000
}

export function getAllImportableCountries() {
  return IMPORTABLE_COUNTRIES
}

export function getRegionImportableCountries() {
  return IMPORTABLE_COUNTRIES.filter((c) => getStaticRegions(c.name) !== null)
}

// ─── Static region data ───────────────────────────────────────────────────────
// Keys must match countryName.toLowerCase().

const STATIC_REGIONS = {
  argentina: [
    'Buenos Aires', 'Córdoba', 'Mendoza', 'Salta', 'Jujuy', 'Misiones',
    'Neuquén', 'Río Negro', 'Chubut', 'Santa Cruz', 'Tierra del Fuego',
    'Tucumán', 'Entre Ríos', 'Santa Fe', 'Formosa',
  ],
  australia: [
    'New South Wales', 'Victoria', 'Queensland', 'South Australia',
    'Western Australia', 'Tasmania', 'Northern Territory', 'Australian Capital Territory',
  ],
  austria: [
    'Burgenland', 'Carinthia', 'Lower Austria', 'Upper Austria',
    'Salzburg', 'Styria', 'Tyrol', 'Vorarlberg', 'Vienna',
  ],
  belgium: [
    'Brussels Capital Region', 'Antwerp', 'East Flanders', 'West Flanders',
    'Flemish Brabant', 'Limburg', 'Hainaut', 'Liège', 'Luxembourg',
    'Namur', 'Walloon Brabant',
  ],
  brazil: [
    'Acre', 'Alagoas', 'Amapá', 'Amazonas', 'Bahia', 'Ceará', 'Espírito Santo',
    'Federal District', 'Goiás', 'Maranhão', 'Mato Grosso', 'Mato Grosso do Sul',
    'Minas Gerais', 'Pará', 'Paraíba', 'Paraná', 'Pernambuco', 'Piauí',
    'Rio de Janeiro', 'Rio Grande do Norte', 'Rio Grande do Sul', 'Rondônia',
    'Roraima', 'Santa Catarina', 'São Paulo', 'Sergipe', 'Tocantins',
  ],
  cambodia: [
    'Phnom Penh', 'Siem Reap', 'Battambang', 'Sihanoukville', 'Kampot', 'Kep',
    'Kampong Cham', 'Kampong Thom', 'Kratié', 'Mondulkiri', 'Ratanakiri',
  ],
  canada: [
    'Alberta', 'British Columbia', 'Manitoba', 'New Brunswick',
    'Newfoundland and Labrador', 'Northwest Territories', 'Nova Scotia', 'Nunavut',
    'Ontario', 'Prince Edward Island', 'Quebec', 'Saskatchewan', 'Yukon',
  ],
  chile: [
    'Arica and Parinacota', 'Tarapacá', 'Antofagasta', 'Atacama', 'Coquimbo',
    'Valparaíso', 'Santiago Metropolitan', 'Maule', 'Biobío', 'Araucanía',
    'Los Ríos', 'Los Lagos', 'Aysén', 'Magallanes',
  ],
  china: [
    'Anhui', 'Beijing', 'Chongqing', 'Fujian', 'Gansu', 'Guangdong', 'Guangxi',
    'Guizhou', 'Hainan', 'Hebei', 'Heilongjiang', 'Henan', 'Hong Kong', 'Hubei',
    'Hunan', 'Inner Mongolia', 'Jiangsu', 'Jiangxi', 'Jilin', 'Liaoning', 'Macau',
    'Ningxia', 'Qinghai', 'Shaanxi', 'Shandong', 'Shanghai', 'Shanxi', 'Sichuan',
    'Tianjin', 'Tibet', 'Xinjiang', 'Yunnan', 'Zhejiang',
  ],
  colombia: [
    'Bogotá D.C.', 'Antioquia', 'Valle del Cauca', 'Bolívar', 'Santander',
    'Cundinamarca', 'Tolima', 'Nariño', 'Cauca', 'Chocó', 'Magdalena', 'Amazonas',
  ],
  croatia: [
    'Zagreb', 'Istria', 'Kvarner', 'Zadar County', 'Šibenik-Knin County',
    'Split-Dalmatia County', 'Dubrovnik-Neretva County',
    'Osijek-Baranja County', 'Karlovac County',
  ],
  'czech republic': [
    'Prague', 'Central Bohemia', 'South Bohemia', 'Plzeň Region',
    'Karlovy Vary Region', 'Ústí nad Labem Region', 'Liberec Region',
    'Hradec Králové Region', 'Pardubice Region', 'Vysočina Region',
    'South Moravia', 'Olomouc Region', 'Moravian-Silesian Region', 'Zlín Region',
  ],
  denmark: [
    'Capital Region', 'North Jutland', 'Central Jutland',
    'Southern Denmark', 'Zealand', 'Funen', 'Bornholm',
  ],
  egypt: [
    'Alexandria', 'Aswan', 'Asyut', 'Beheira', 'Beni Suef', 'Cairo',
    'Dakahlia', 'Damietta', 'Faiyum', 'Gharbia', 'Giza', 'Ismailia',
    'Kafr el-Sheikh', 'Luxor', 'Matrouh', 'Minya', 'Monufia', 'New Valley',
    'North Sinai', 'Port Said', 'Qalyubia', 'Qena', 'Red Sea', 'Sharqia',
    'Sohag', 'South Sinai', 'Suez',
  ],
  fiji: [
    'Viti Levu', 'Vanua Levu', 'Yasawa Islands', 'Mamanuca Islands',
    'Taveuni', 'Kadavu', 'Ovalau', 'Lau Group',
  ],
  finland: [
    'Uusimaa', 'Southwest Finland', 'Pirkanmaa', 'Central Finland',
    'Northern Ostrobothnia', 'Lapland', 'South Karelia', 'North Karelia',
    'Satakunta', 'Åland',
  ],
  france: [
    "Auvergne-Rhône-Alpes", "Bourgogne-Franche-Comté", "Bretagne",
    "Centre-Val de Loire", "Corse", "Grand Est", "Hauts-de-France",
    "Île-de-France", "Normandie", "Nouvelle-Aquitaine", "Occitanie",
    "Pays de la Loire", "Provence-Alpes-Côte d'Azur",
  ],
  germany: [
    'Baden-Württemberg', 'Bavaria', 'Berlin', 'Brandenburg', 'Bremen', 'Hamburg',
    'Hesse', 'Lower Saxony', 'Mecklenburg-Vorpommern', 'North Rhine-Westphalia',
    'Rhineland-Palatinate', 'Saarland', 'Saxony', 'Saxony-Anhalt',
    'Schleswig-Holstein', 'Thuringia',
  ],
  greece: [
    'Attica', 'Central Greece', 'Central Macedonia', 'Crete',
    'Eastern Macedonia and Thrace', 'Epirus', 'Ionian Islands',
    'North Aegean', 'Peloponnese', 'South Aegean', 'Thessaly',
    'Western Greece', 'Western Macedonia',
  ],
  hungary: [
    'Budapest', 'Central Transdanubia', 'Western Transdanubia', 'Southern Transdanubia',
    'Northern Hungary', 'Northern Great Plain', 'Southern Great Plain', 'Lake Balaton',
  ],
  iceland: [
    'Capital Region', 'Reykjanes Peninsula', 'West Iceland', 'Westfjords',
    'North Iceland', 'East Iceland', 'South Iceland', 'Highland',
  ],
  india: [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa',
    'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
    'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland',
    'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
    'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Delhi', 'Jammu and Kashmir', 'Ladakh',
  ],
  indonesia: [
    'Aceh', 'North Sumatra', 'West Sumatra', 'Riau', 'Riau Islands', 'Jambi',
    'South Sumatra', 'Bangka Belitung Islands', 'Bengkulu', 'Lampung',
    'Banten', 'Jakarta', 'West Java', 'Central Java', 'Yogyakarta', 'East Java',
    'Bali', 'West Nusa Tenggara', 'East Nusa Tenggara',
    'West Kalimantan', 'Central Kalimantan', 'South Kalimantan', 'East Kalimantan', 'North Kalimantan',
    'North Sulawesi', 'Gorontalo', 'Central Sulawesi', 'West Sulawesi', 'South Sulawesi', 'South East Sulawesi',
    'Maluku', 'North Maluku', 'West Papua', 'Papua',
  ],
  ireland: [
    'Connacht', 'Leinster', 'Munster', 'Ulster',
    'Dublin', 'Cork', 'Galway', 'Kerry',
  ],
  israel: [
    'Jerusalem', 'Tel Aviv', 'Haifa', 'Galilee',
    'Negev', 'Dead Sea', 'Eilat', 'Golan Heights',
  ],
  italy: [
    'Abruzzo', 'Aosta Valley', 'Apulia', 'Basilicata', 'Calabria', 'Campania',
    'Emilia-Romagna', 'Friuli-Venezia Giulia', 'Lazio', 'Liguria', 'Lombardy',
    'Marche', 'Molise', 'Piedmont', 'Sardinia', 'Sicily',
    'Trentino-Alto Adige', 'Tuscany', 'Umbria', 'Veneto',
  ],
  japan: [
    'Hokkaido', 'Aomori', 'Iwate', 'Miyagi', 'Akita', 'Yamagata', 'Fukushima',
    'Ibaraki', 'Tochigi', 'Gunma', 'Saitama', 'Chiba', 'Tokyo', 'Kanagawa',
    'Niigata', 'Toyama', 'Ishikawa', 'Fukui', 'Yamanashi', 'Nagano', 'Shizuoka', 'Aichi',
    'Mie', 'Shiga', 'Kyoto', 'Osaka', 'Hyogo', 'Nara', 'Wakayama',
    'Tottori', 'Shimane', 'Okayama', 'Hiroshima', 'Yamaguchi',
    'Tokushima', 'Kagawa', 'Ehime', 'Kochi',
    'Fukuoka', 'Saga', 'Nagasaki', 'Kumamoto', 'Oita', 'Miyazaki', 'Kagoshima', 'Okinawa',
  ],
  jordan: [
    'Amman', 'Irbid', 'Zarqa', 'Balqa', 'Madaba', 'Karak',
    'Tafilah', "Ma'an", 'Aqaba', 'Mafraq', 'Jerash', 'Ajloun',
  ],
  laos: [
    'Vientiane Prefecture', 'Luang Prabang', 'Champasak', 'Savannakhet',
    'Huaphanh', 'Xieng Khouang', 'Oudomxay', 'Luang Namtha',
    'Phongsali', 'Bolikhamxay', 'Khammouane', 'Sainyabuli',
  ],
  malaysia: [
    'Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang',
    'Perak', 'Perlis', 'Pulau Pinang', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu',
    'Kuala Lumpur', 'Labuan', 'Putrajaya',
  ],
  maldives: [
    'North Malé Atoll', 'South Malé Atoll', 'Ari Atoll', 'Baa Atoll',
    'Raa Atoll', 'Lhaviyani Atoll', 'Addu Atoll', 'Felidhé Atoll',
    'Gaafu Alif Atoll', 'Gaafu Dhaalu Atoll',
  ],
  mauritius: [
    'Port Louis', 'Plaines Wilhems', 'Grand Port', 'Savanne',
    'Rivière du Rempart', 'Pamplemousses', 'Flacq', 'Black River', 'Moka', 'Rodrigues',
  ],
  mexico: [
    'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche',
    'Chiapas', 'Chihuahua', 'Coahuila', 'Colima', 'Durango', 'Guanajuato',
    'Guerrero', 'Hidalgo', 'Jalisco', 'Mexico City', 'Mexico State', 'Michoacán',
    'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla', 'Querétaro',
    'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco',
    'Tamaulipas', 'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas',
  ],
  morocco: [
    'Béni Mellal-Khénifra', 'Casablanca-Settat', 'Drâa-Tafilalet',
    'Fès-Meknès', 'Guelmim-Oued Noun', 'Laâyoune-Sakia El Hamra',
    'Marrakesh-Safi', 'Oriental', 'Rabat-Salé-Kénitra',
    'Souss-Massa', 'Tanger-Tétouan-Al Hoceïma',
  ],
  myanmar: [
    'Ayeyarwady', 'Bago', 'Chin', 'Kachin', 'Kayah', 'Kayin', 'Magway',
    'Mandalay', 'Mon', 'Naypyidaw', 'Rakhine', 'Sagaing', 'Shan', 'Tanintharyi', 'Yangon',
  ],
  nepal: [
    'Koshi Province', 'Madhesh Province', 'Bagmati Province', 'Gandaki Province',
    'Lumbini Province', 'Karnali Province', 'Sudurpashchim Province',
  ],
  netherlands: [
    'Drenthe', 'Flevoland', 'Friesland', 'Gelderland', 'Groningen', 'Limburg',
    'North Brabant', 'North Holland', 'Overijssel', 'South Holland', 'Utrecht', 'Zeeland',
  ],
  'new zealand': [
    'Northland', 'Auckland', 'Waikato', 'Bay of Plenty', 'Gisborne',
    "Hawke's Bay", 'Taranaki', 'Manawatū-Whanganui', 'Wellington',
    'Tasman', 'Nelson', 'Marlborough', 'West Coast',
    'Canterbury', 'Otago', 'Southland',
  ],
  norway: [
    'Oslo', 'Viken', 'Innlandet', 'Vestfold og Telemark', 'Agder',
    'Rogaland', 'Vestland', 'Møre og Romsdal', 'Trøndelag',
    'Nordland', 'Troms og Finnmark',
  ],
  peru: [
    'Amazonas', 'Ancash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca',
    'Callao', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín',
    'La Libertad', 'Lambayeque', 'Lima', 'Loreto', 'Madre de Dios', 'Moquegua',
    'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali',
  ],
  philippines: [
    'Luzon', 'Visayas', 'Mindanao',
    'Metro Manila', 'Cordillera Administrative Region', 'Ilocos Region',
    'Cagayan Valley', 'Central Luzon', 'CALABARZON', 'MIMAROPA',
    'Bicol Region', 'Western Visayas', 'Central Visayas', 'Eastern Visayas',
    'Zamboanga Peninsula', 'Northern Mindanao', 'Davao Region', 'SOCCSKSARGEN',
    'Caraga', 'Bangsamoro',
  ],
  poland: [
    'Masovia', 'Silesia', 'Greater Poland', 'Lesser Poland', 'Lower Silesia',
    'Pomerania', 'Warmian-Masurian', 'Subcarpathia', 'Łódź', 'Lublin',
    'Kuyavian-Pomeranian', 'Holy Cross', 'Podlaskie', 'West Pomerania',
  ],
  portugal: [
    'Alentejo', 'Algarve', 'Azores', 'Centro', 'Lisbon', 'Madeira', 'Norte',
  ],
  qatar: [
    'Doha', 'Al Khor', 'Al Rayyan', 'Al Wakrah',
    'Al Daayen', 'Al Shamal', 'Umm Slal', 'Al Shahaniya',
  ],
  russia: [
    'Central Russia', 'Northwestern Russia', 'Southern Russia', 'North Caucasus',
    'Volga Region', 'Ural', 'Siberia', 'Russian Far East',
  ],
  'saudi arabia': [
    'Riyadh', 'Mecca', 'Medina', 'Eastern Province', 'Al-Qassim',
    "Ha'il", 'Tabuk', 'Northern Borders', 'Al-Jawf', 'Al-Baha',
    'Asir', 'Jizan', 'Najran',
  ],
  singapore: [
    'Central Region', 'East Region', 'North Region', 'North-East Region', 'West Region',
  ],
  'south africa': [
    'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo',
    'Mpumalanga', 'North West', 'Northern Cape', 'Western Cape',
  ],
  'south korea': [
    'Seoul', 'Busan', 'Daegu', 'Incheon', 'Gwangju', 'Daejeon', 'Ulsan', 'Sejong',
    'Gyeonggi', 'Gangwon', 'North Chungcheong', 'South Chungcheong',
    'North Jeolla', 'South Jeolla', 'North Gyeongsang', 'South Gyeongsang',
    'Jeju',
  ],
  spain: [
    'Andalusia', 'Aragon', 'Asturias', 'Balearic Islands', 'Basque Country',
    'Canary Islands', 'Cantabria', 'Castile and León', 'Castile-La Mancha',
    'Catalonia', 'Extremadura', 'Galicia', 'La Rioja', 'Madrid',
    'Murcia', 'Navarre', 'Valencia',
  ],
  'sri lanka': [
    'Central Province', 'Eastern Province', 'North Central Province',
    'Northern Province', 'North Western Province', 'Sabaragamuwa Province',
    'Southern Province', 'Uva Province', 'Western Province',
  ],
  sweden: [
    'Stockholm', 'Skåne', 'Västra Götaland', 'Uppsala', 'Östergötland',
    'Dalarna', 'Gotland', 'Jämtland', 'Norrbotten', 'Västerbotten',
    'Halland', 'Blekinge',
  ],
  switzerland: [
    'Zurich', 'Bern', 'Basel-City', 'Geneva', 'Vaud', 'Valais', 'Graubünden',
    'Ticino', 'Lucerne', 'St. Gallen', 'Appenzell', 'Thurgau',
    'Zug', 'Neuchâtel', 'Fribourg',
  ],
  taiwan: [
    'Taipei', 'New Taipei', 'Taoyuan', 'Taichung', 'Tainan', 'Kaohsiung',
    'Hsinchu', 'Keelung', 'Yilan', 'Hualien', 'Taitung',
    'Nantou', 'Yunlin', 'Penghu', 'Kinmen',
  ],
  thailand: [
    'Central Thailand', 'Eastern Thailand', 'Northern Thailand',
    'Northeastern Thailand', 'Southern Thailand', 'Western Thailand',
  ],
  turkey: [
    'Aegean', 'Black Sea', 'Central Anatolia', 'Eastern Anatolia',
    'Marmara', 'Mediterranean', 'Southeastern Anatolia',
  ],
  'united arab emirates': [
    'Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman',
    'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah',
  ],
  'united kingdom': [
    'England', 'Scotland', 'Wales', 'Northern Ireland',
  ],
  'united states': [
    'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut',
    'Delaware', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa',
    'Kansas', 'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan',
    'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska', 'Nevada',
    'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina',
    'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island',
    'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont',
    'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming', 'Washington D.C.',
  ],
  vietnam: [
    'Northwest', 'Northeast', 'Red River Delta', 'North Central Coast',
    'South Central Coast', 'Central Highlands', 'Southeast', 'Mekong River Delta',
  ],
}

// Returns string[] of region names for the given country, or null if not available.
export function getStaticRegions(countryName) {
  return STATIC_REGIONS[countryName.toLowerCase()] ?? null
}

// ─── Overpass / OpenStreetMap attractions ─────────────────────────────────────

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'

// Client-side timeout for Overpass requests.
// Overpass server timeout is 45 s; we give 50 s total, then abort client-side.
const OSM_TIMEOUT_MS = 50_000

// Countries where OSM import is known to be slow, time out, or return noisy results
// due to the sheer volume of data in their bounding box.
const OSM_RISKY_SLUGS = new Set([
  'china', 'united-states', 'russia', 'canada', 'brazil',
  'australia', 'india', 'indonesia', 'kazakhstan', 'argentina', 'mexico',
])

// Returns true for countries where an OSM search without a narrow region is
// likely to time out or return scattered results.
export function isOsmRiskyCountry(country) {
  if (!country?.slug) return false
  return OSM_RISKY_SLUGS.has(country.slug) || isLargeCountry(country)
}

// Priority score for tag combinations — higher = more significant attraction.
function tagScore(tags) {
  const t = tags.tourism
  const h = tags.historic
  const n = tags.natural
  const l = tags.leisure
  if (t === 'attraction') return 10
  if (h === 'castle' || h === 'palace') return 9
  if (t === 'museum') return 8
  if (h === 'archaeological_site' || h === 'monument') return 8
  if (t === 'gallery' || t === 'zoo' || t === 'aquarium') return 7
  if (h === 'memorial' || h === 'fort') return 7
  if (t === 'theme_park') return 6
  if (n === 'volcano') return 6
  if (t === 'viewpoint') return 5
  if (n === 'peak') return 5
  if (h === 'ruins' || h === 'wreck') return 4
  if (n === 'beach' || n === 'cave_entrance' || n === 'hot_spring') return 4
  if (l === 'nature_reserve') return 3
  if (l === 'park') return 2
  return 1
}

// Build an Overpass QL query using the country's bounding box.
// If regionName is given, an additional area filter restricts results to that region.
// bbox = [west, south, east, north].
function buildOverpassQuery(bbox, regionName, limit) {
  const [w, s, e, n] = bbox
  // Overpass global bbox filter uses: south,west,north,east
  const bboxStr = `${s},${w},${n},${e}`

  const tourismFilter = '"tourism"~"^(attraction|museum|viewpoint|theme_park|gallery|zoo|aquarium)$"'
  const historicFilter = '"historic"~"^(monument|castle|archaeological_site|ruins|memorial|fort|palace|mosque|church|cathedral|temple|shrine|wreck)$"'
  const naturalFilter  = '"natural"~"^(peak|volcano|cave_entrance|beach|hot_spring|waterfall|geyser)$"'
  const leisureFilter  = '"leisure"~"^(nature_reserve|park|marina)$"'

  const filters = [tourismFilter, historicFilter, naturalFilter, leisureFilter]

  let areaClause = ''
  let areaFilter = '(' + bboxStr + ')'

  if (regionName) {
    const escaped = regionName.replace(/"/g, '\\"')
    areaClause = `area["name"~"${escaped}","i"]["boundary"="administrative"]->.searcharea;\n`
    areaFilter = '(area.searcharea)'
  }

  const nodeLines = filters.map((f) => `  node[${f}]["name"]${areaFilter};`).join('\n')
  const wayLines  = filters.slice(0, 2).map((f) => `  way[${f}]["name"]${areaFilter};`).join('\n')

  return (
    `[out:json][timeout:45][bbox:${bboxStr}];\n` +
    areaClause +
    `(\n` +
    nodeLines + '\n' +
    wayLines + '\n' +
    `);\n` +
    `out center ${limit * 4};`   // fetch extra, we sort & slice in JS
  )
}

// Fetch tourist attractions for a country from OpenStreetMap via the Overpass API.
//   country    – country object from IMPORTABLE_COUNTRIES (must have .name and .bbox)
//   regionName – optional region/area name to narrow the search
//   limit      – max results to return after sorting (default 50)
export async function fetchAttractionsFromOSM(country, regionName = '', limit = 50) {
  if (!country?.bbox) {
    throw new Error('Country data is missing bounding box. Cannot search OpenStreetMap.')
  }

  const query = buildOverpassQuery(country.bbox, regionName.trim(), limit)

  // AbortController provides a client-side timeout independent of the server timeout.
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), OSM_TIMEOUT_MS)

  try {
    let response
    try {
      response = await fetch(OVERPASS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      })
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error(
          'OpenStreetMap request timed out. Try a smaller region or use Curated Dataset instead.',
          { cause: err },
        )
      }
      throw new Error(
        'Could not reach OpenStreetMap. Check your internet connection and try again.',
        { cause: err },
      )
    }

    if (!response.ok) {
      const msg = response.status === 504
        ? 'OpenStreetMap timed out (504). Try a smaller region or use Curated Dataset instead.'
        : `OpenStreetMap returned an error (${response.status}). Try again or add attractions manually.`
      throw new Error(msg)
    }

    let data
    try {
      data = await response.json()
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error(
          'OpenStreetMap request timed out. Try a smaller region or use Curated Dataset instead.',
          { cause: err },
        )
      }
      throw new Error('Unexpected response from OpenStreetMap. Try again.', { cause: err })
    }

    if (!Array.isArray(data.elements)) {
      throw new Error('No data returned from OpenStreetMap.')
    }

    const seen = new Set()
    const raw = []

    for (const el of data.elements) {
      // nodes have lat/lon directly; ways have center.lat / center.lon
      const lat = el.lat ?? el.center?.lat
      const lon = el.lon ?? el.center?.lon
      if (typeof lat !== 'number' || typeof lon !== 'number') continue

      const name = el.tags?.['name:en'] || el.tags?.name
      if (!name || name.length > 100) continue
      if (seen.has(name)) continue
      seen.add(name)

      raw.push({
        score: tagScore(el.tags ?? {}) + (el.tags?.['name:en'] ? 0.5 : 0),
        attraction: {
          name,
          slug: slugify(name),
          latitude: lat,
          longitude: lon,
          description: el.tags?.['description:en'] || el.tags?.description || '',
          imageUrl: '',
        },
      })
    }

    // Sort by score descending, then shorter name (proxy for fame), then alpha
    raw.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      if (a.attraction.name.length !== b.attraction.name.length) return a.attraction.name.length - b.attraction.name.length
      return a.attraction.name.localeCompare(b.attraction.name)
    })

    return raw.slice(0, limit).map(({ attraction }) => attraction)
  } finally {
    clearTimeout(timeoutId)
  }
}
