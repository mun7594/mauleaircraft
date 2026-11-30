/**
 * Invented but coherent, and placeholder like every other figure on the page.
 *
 * The indications the gauges settle on are deliberately the same numbers the
 * specification section quotes — 134 kt at 8,000 ft. A panel showing something
 * else would quietly contradict the page two sections above it.
 */
export const INDICATION = {
  airspeed: 134,
  altitude: 8000,
  heading: 347,
  /** Degrees of pitch and bank the attitude indicator settles at. */
  pitch: 1.5,
  bank: -3,
}

export const READOUTS = [
  { label: 'Com 1', value: 122.8, decimals: 2 },
  { label: 'Nav 1', value: 110.3, decimals: 2 },
  { label: 'Squawk', value: 1200, decimals: 0 },
]

export const EQUIPMENT = [
  { label: 'GPS / Nav / Com', value: 'Garmin GTN 650Xi' },
  { label: 'Attitude', value: 'Garmin GI 275 ADAHRS' },
  { label: 'Transponder', value: 'Garmin GTX 345 · ADS-B In and Out' },
  { label: 'Audio panel', value: 'Garmin GMA 345 · Bluetooth' },
  { label: 'Autopilot', value: 'S-TEC 3100 · two axis' },
  { label: 'Standby', value: 'Airspeed, altimeter, wet compass' },
]
