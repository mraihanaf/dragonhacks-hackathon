export type LocationType = 'ONLINE' | 'OFFLINE';

const ONLINE_PATTERNS = [
  /meet\.google\./i,
  /zoom\.us/i,
  /\.zoom\./i,
  /teams\.microsoft\./i,
  /webex\./i,
  /whereby\./i,
  /gotomeeting\./i,
  /jitsi\./i,
  /discord\.gg/i,
  /discord\.com/i,
  /gather\.town/i,
  /spatial\.chat/i,
  /hopin\./i,
  /streamyard\./i,
  /vimeo\.com\/event/i,
  /youtube\.com\/live/i,
  /youtu\.be/i,
];

const OFFLINE_PATTERNS = [
  /google\.com\/maps/i,
  /maps\.google\./i,
  /goo\.gl\/maps/i,
  /maps\.app\.goo\.gl/i,
  /apple\.com\/maps/i,
  /maps\.apple\./i,
  /openstreetmap\.org/i,
  /waze\.com/i,
  /bing\.com\/maps/i,
];

export function detectLocationTypeFromUrl(locationUrl: string): LocationType {
  const url = locationUrl.trim().toLowerCase();
  for (const pattern of ONLINE_PATTERNS) {
    if (pattern.test(url)) return 'ONLINE';
  }
  for (const pattern of OFFLINE_PATTERNS) {
    if (pattern.test(url)) return 'OFFLINE';
  }
  return 'ONLINE';
}
