export type Spec = {
  id: string
  /** Shown as the card index, 01 through 05. */
  index: string
  label: string
  /** The headline figure. Kept short — it is set large. */
  value: string
  unit?: string
  body: string
  image: string
  alt: string
}

/**
 * Published figures for the M-7-235 type. Placeholders for a concept build —
 * verify against the airframe's POH and logbooks before this is used to sell
 * anything.
 */
export const SPECS: Spec[] = [
  {
    id: 'powerplant',
    index: '01',
    label: 'Powerplant',
    value: '235',
    unit: 'hp',
    body: 'Lycoming O-540. Six cylinders, normally aspirated, 541 cubic inches, turning a constant-speed three-blade propeller. Factory remanufactured in 2019.',
    image: '/specs/powerplant.webp',
    alt: 'Close view of the aircraft nose, cowling and three-blade propeller',
  },
  {
    id: 'shortfield',
    index: '02',
    label: 'Short field',
    value: '610',
    unit: 'ft ground roll',
    body: 'The reason this airframe exists. 1,180 ft over a 50 ft obstacle, and it lands shorter than it takes off. Gravel bar, grass strip, or a road nobody paved.',
    image: '/specs/shortfield.webp',
    alt: 'Close view of the main landing gear and oversized tundra tyre',
  },
  {
    id: 'useful-load',
    index: '03',
    label: 'Useful load',
    value: '1,010',
    unit: 'lb',
    body: '2,500 lb gross against 1,490 lb empty. Four seats, 70 gallons usable, and still room for everything you came with.',
    image: '/specs/useful-load.webp',
    alt: 'Side view of the cabin doors and four-seat interior through the windows',
  },
  {
    id: 'cruise',
    index: '04',
    label: 'Cruise and range',
    value: '134',
    unit: 'kt · 700 nm',
    body: 'Seventy-five percent power at 8,000 ft. Range quoted on full tanks with standard reserves — enough to make the trip in one go.',
    image: '/specs/cruise.webp',
    alt: 'View along the wing towards the tail, showing struts and control surfaces',
  },
  {
    id: 'stall',
    index: '05',
    label: 'Stall speed',
    value: '40',
    unit: 'kt flaps down',
    body: 'What makes every other number on this list real. The margin the short-field figures are built on, and the reason it will go where it goes.',
    image: '/specs/stall.webp',
    alt: 'Full side profile of the aircraft showing the Maule and NYGS markings',
  },
]
