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
  /** Unsplash handle of the photographer, credited in the footer. */
  credit: string
}

/**
 * Published figures for the M-7-235 type. Placeholders for a concept build —
 * verify against the airframe's POH and logbooks before this is used to sell
 * anything.
 *
 * The photographs are general aviation imagery rather than this airframe, and
 * are deliberately varied in subject and palette: five renders of the same red
 * aircraft read as one picture repeated. They are self-hosted rather than
 * hotlinked, so the section has no third-party runtime dependency. Every image
 * was checked by eye before being committed — the alt text on stock search
 * results is frequently wrong.
 */
export const SPECS: Spec[] = [
  {
    id: 'powerplant',
    index: '01',
    label: 'Powerplant',
    value: '235',
    unit: 'hp',
    body: 'Lycoming O-540. Six cylinders, normally aspirated, 541 cubic inches, turning a constant-speed three-blade propeller. Factory remanufactured in 2019.',
    image: '/specs/photo-powerplant.webp',
    alt: 'Three-blade propeller and polished engine cowling of a parked aircraft',
    credit: 'andrewruiz',
  },
  {
    id: 'shortfield',
    index: '02',
    label: 'Short field',
    value: '610',
    unit: 'ft ground roll',
    body: 'The reason this airframe exists. 1,180 ft over a 50 ft obstacle, and it lands shorter than it takes off. Gravel bar, grass strip, or a road nobody paved.',
    image: '/specs/photo-shortfield.webp',
    alt: 'High-wing light aircraft on a gravel strip with a pilot sitting in the open doorway',
    credit: 'jaredwatney',
  },
  {
    id: 'useful-load',
    index: '03',
    label: 'Useful load',
    value: '1,010',
    unit: 'lb',
    body: '2,500 lb gross against 1,490 lb empty. Four seats, 70 gallons usable, and still room for everything you came with.',
    image: '/specs/photo-useful-load.webp',
    alt: 'Light aircraft cockpit showing the instrument panel, yoke and front seats',
    credit: 'lebrom390',
  },
  {
    id: 'cruise',
    index: '04',
    label: 'Cruise and range',
    value: '134',
    unit: 'kt · 700 nm',
    body: 'Seventy-five percent power at 8,000 ft. Range quoted on full tanks with standard reserves — enough to make the trip in one go.',
    image: '/specs/photo-cruise.webp',
    alt: 'Single-engine high-wing aircraft in flight above a lake with mountains beyond',
    credit: 'alpenair',
  },
  {
    id: 'stall',
    index: '05',
    label: 'Stall speed',
    value: '40',
    unit: 'kt flaps down',
    body: 'What makes every other number on this list real. The margin the short-field figures are built on, and the reason it will go where it goes.',
    image: '/specs/photo-stall.webp',
    alt: 'Yellow and red light aircraft lifting off from a grass strip',
    credit: 'wvrede',
  },
]
