export const mapboxConfig = {
  token: import.meta.env.VITE_MAPBOX_TOKEN?.trim() ?? '',
}

export function hasMapboxToken() {
  return mapboxConfig.token.length > 0
}
