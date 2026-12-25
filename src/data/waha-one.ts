/**
 * WAHA ONE, as the scroll shot needs it. The outlines are the tour's own floor plan,
 * seen by the film's own camera, so they stay on the apartments at any screen size.
 */
export const MEDIA = '/media/waha-one/v1';

export interface Apartment {
  id: string;
  label: string;
  outline: string;
}

export const APARTMENTS: Apartment[] = [
  { id: 'fA', label: 'Two-bedroom apartment, facing the road', outline: 'M-0.2796 0.0011L-0.1602 0.0356L-0.362 0.1774L-0.3542 0.2161L-0.4843 0.1602L-0.4942 0.1235Z' },
  { id: 'fB', label: 'Two-bedroom apartment, facing the road', outline: 'M-0.1602 0.0356L-0.0235 0.0751L-0.2052 0.2414L-0.2004 0.282L-0.3542 0.2161L-0.362 0.1774Z' },
  { id: 'fC', label: 'Two-bedroom apartment, facing the road', outline: 'M-0.0235 0.0751L0.1332 0.1204L-0.018 0.3178L-0.0175 0.3605L-0.2004 0.282L-0.2052 0.2414Z' },
  { id: 'fD', label: 'One-bedroom apartment, facing the road', outline: 'M0.1178 0.1405L0.2664 0.1851L0.2605 0.224L0.158 0.4357L-0.0175 0.3605L-0.018 0.3178Z' },
  { id: 'rA', label: 'Two-bedroom apartment, facing the hills', outline: 'M-0.1125 -0.0942L-0.0075 -0.0716L-0.1314 0.0154L-0.2484 -0.0167Z' },
  { id: 'rB', label: 'The furnished apartment: two bedrooms, facing the hills', outline: 'M-0.0075 -0.0716L0.1095 -0.0465L0.0019 0.0519L-0.1314 0.0154Z' },
  { id: 'rC', label: 'Two-bedroom apartment, facing the hills', outline: 'M0.1095 -0.0465L0.2396 -0.0185L0.1537 0.0936L0.0019 0.0519Z' },
  { id: 'rD', label: 'One-bedroom apartment, facing the hills', outline: 'M0.2396 -0.0185L0.3562 0.0065L0.3504 0.0385L0.297 0.1486L0.303 0.1123L0.167 0.0763Z' },
];

export interface Line {
  id: string;
  place: string;
  /** What he says, in English */
  words: string;
  /** Loudness of the recording, 64 steps, 0..100 */
  peaks: { en: number[]; ur: number[] };
}

export const LINES: Line[] = [
  {
    id: '8',
    place: 'Lounge',
    words: 'Every apartment comes semi-furnished. The sofa and so on, that’s only to give you an idea.',
    peaks: {
      en: [1,0,76,88,29,83,78,15,88,100,56,39,18,65,62,43,22,11,94,92,54,13,54,40,40,32,8,6,2,1,1,1,9,21,22,23,15,75,95,15,34,14,32,39,37,31,18,4,38,23,8,8,34,26,29,36,32,28,37,17,0,0,1,0],
      ur: [99,99,100,54,80,68,33,4,95,71,76,40,94,90,44,54,71,18,65,80,29,0,2,4,4,1,69,85,81,21,12,96,70,94,90,81,93,93,65,90,92,91,51,19,79,93,82,11,78,59,34,73,94,5,67,47,68,54,47,44,21,24,20,0],
    },
  },
  {
    id: '11',
    place: 'Balcony',
    words: 'Those are the Margalla Hills. All the apartments at the back face this way.',
    peaks: {
      en: [63,60,36,28,30,4,4,10,36,44,43,27,31,27,29,42,46,44,4,89,77,52,58,20,39,46,27,21,15,10,5,1,0,0,0,0,0,7,0,56,56,84,68,9,96,84,30,24,19,31,22,78,100,8,3,49,35,6,22,7,21,32,7,0],
      ur: [19,16,86,91,67,91,89,87,81,76,82,81,84,52,61,74,41,93,40,61,42,29,6,3,1,0,0,0,0,91,100,39,71,52,84,73,49,71,2,66,70,76,87,89,72,83,61,98,74,69,79,36,82,90,78,16,9,62,81,32,22,16,7,0],
    },
  },
  {
    id: '12',
    place: 'Roof garden',
    words: 'Now, the rooftop isn’t on the drawings yet. The idea is a garden and a pool, roughly like this.',
    peaks: {
      en: [11,40,64,68,41,53,47,95,96,7,86,97,20,52,49,49,33,37,22,63,60,33,17,27,38,37,0,0,0,37,100,80,66,72,49,68,3,1,81,94,84,27,26,32,30,17,12,22,28,20,68,89,35,25,13,1,6,91,13,47,69,54,32,1],
      ur: [90,94,51,71,72,72,73,73,94,67,90,92,91,73,40,18,7,1,0,0,0,5,94,89,83,65,74,73,81,88,80,93,88,90,70,9,91,96,94,94,88,67,1,41,54,57,30,8,0,0,0,0,0,4,61,30,70,7,100,85,44,36,0,0],
    },
  },
];
