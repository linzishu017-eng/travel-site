/**
 * Local showcase images for premium country attractions.
 *
 * These images are served from /public and take highest priority in the
 * card image resolution chain (above Supabase imageUrl and Wikimedia fallbacks).
 *
 * Structure:
 *   countrySlug -> attractions -> attractionSlug -> public path
 *
 * Add an entry here when a reliable hosted image is not available and a
 * local copy should be used instead.
 */
export const LOCAL_SHOWCASE_IMAGES = {
  china: {
    attractions: {
      'temple-of-heaven': '/images/attractions/china/temple-of-heaven.jpg',
    },
  },
  japan: {
    attractions: {
      'arashiyama-bamboo-grove':       '/images/attractions/japan/arashiyama-bamboo-grove.jpg',
      // dotonbori-osaka is the Supabase slug from curatedAttractions; 'dotonbori' covers aliases
      'dotonbori-osaka':               '/images/attractions/japan/dotonbori.jpg',
      'dotonbori':                     '/images/attractions/japan/dotonbori.jpg',
      'fushimi-inari-shrine':          '/images/attractions/japan/fushimi-inari-shrine.jpg',
      'hiroshima-peace-memorial-park': '/images/attractions/japan/hiroshima-peace-memorial-park.jpg',
      'mount-fuji':                    '/images/attractions/japan/mount-fuji.jpg',
      'nijo-castle':                   '/images/attractions/japan/nijo-castle.jpg',
      'senso-ji-temple':               '/images/attractions/japan/senso-ji-temple.jpg',
    },
  },
  'united-kingdom': {
    attractions: {
      'edinburgh-castle': '/images/attractions/united-kingdom/edinburgh-castle.jpg',
      'giants-causeway':  '/images/attractions/united-kingdom/giants-causeway.jpg',
      'loch-ness':        '/images/attractions/united-kingdom/loch-ness.jpg',
      'stonehenge':       '/images/attractions/united-kingdom/stonehenge.jpg',
      'tower-of-london':  '/images/attractions/united-kingdom/tower-of-london.jpg',
    },
  },
}

/**
 * Flat slug → path lookup built from LOCAL_SHOWCASE_IMAGES.
 * Used by getAttractionCardUrls for O(1) resolution without requiring
 * a country slug parameter.
 */
export const LOCAL_ATTRACTION_IMAGES = Object.fromEntries(
  Object.values(LOCAL_SHOWCASE_IMAGES).flatMap((country) =>
    Object.entries(country.attractions ?? {}),
  ),
)
