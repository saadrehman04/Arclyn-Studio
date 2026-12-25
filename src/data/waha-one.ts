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

export interface Ask {
  /** Picture name, in the ask folder */
  id: string;
  question: string;
  answer: string;
  /** Where the answer is in the live tour, and the words that take you there */
  stop: string;
  go: string;
  alt: string;
  /** Where the picture opens from, and which side to keep when the frame is narrow: 0..100 */
  from: [number, number];
  keep: [number, number];
  /** Pen lines over the picture, in a 1600 by 1200 frame. Projected from the tour's own 3D model. */
  lines: string[];
  /** The short slashes that end a measurement */
  ticks?: string;
  areas?: string[];
  notes: { text: string; at: [number, number] }[];
}

/** Sizes are taken from the tour's depth maps, to the nearest quarter of a foot. */
export const ASKS: Ask[] = [
  {
    id: 'bed',
    question: 'Will our bed fit?',
    answer: 'There is a double bed in the main bedroom already, and 3½ feet of clear floor between it and the TV wall.',
    stop: 'a3',
    go: 'Stand in the bedroom',
    alt: 'The main bedroom of the furnished apartment, with the width of the room and the clear floor beside the bed measured',
    from: [28, 88],
    keep: [12, 100],
    lines: ['M397 295L1059 325', 'M180 1144L651 1076'],
    ticks: 'M382 310L412 280M1044 340L1074 310M165 1159L195 1129M636 1091L666 1061',
    notes: [{ text: '10¼ ft', at: [45.5, 26] }, { text: '3½ ft', at: [26, 92.4] }],
  },
  {
    id: 'hills',
    question: 'What will we see from the balcony?',
    answer: 'The Margalla Hills. This is the view from the fourth-floor balcony, at the height you would be standing.',
    stop: 'a5',
    go: 'Stand on the balcony',
    alt: 'The view from the balcony across the road to the Margalla Hills, with the ridge traced',
    from: [47, 34],
    keep: [50, 50],
    lines: ['M120 459L130 459L140 461L150 462L160 462L170 460L180 460L190 458L200 457L210 453L220 450L230 447L240 443L250 439L260 438L270 440L280 443L290 448L300 453L310 456L320 455L330 448L340 440L350 434L360 434L370 433L380 436L390 445L400 445L410 444L420 446L430 448L440 448L450 451L460 447L470 444L480 442L490 442L500 444L510 443L520 444L530 445L540 442L550 440L560 439L570 438L580 442L590 447L600 446L610 444L620 443L630 444L640 444L650 442L660 446L670 447L680 443L690 437L700 434L710 432L720 432L730 430L740 422L750 410L760 413L770 412L780 423L790 431L800 435L810 438L820 438L830 446L840 450L850 451L860 444L870 444L880 445L890 450L900 445L910 443L920 440L930 444L940 451L950 454L960 452L970 451L980 447L990 444L1000 442L1010 446L1020 448L1030 446L1040 445L1050 447L1060 452L1070 458L1080 458L1090 455L1100 450L1110 451L1120 451L1130 449L1140 452L1150 454L1160 455L1170 455L1180 454L1190 452L1200 452L1210 450L1220 448L1230 447L1240 446L1250 444L1260 441L1270 436L1280 431L1290 429L1300 425L1310 426L1320 426L1330 424L1340 421L1350 422L1360 421L1370 421L1380 424L1390 429L1400 434L1410 431L1420 432L1430 437L1440 439L1450 439L1460 440L1470 444L1480 445L1490 444L1500 443L1510 444L1520 443L1530 444L1540 443L1550 443L1560 443L1570 444L1580 443L1590 443L1599 443'],
    notes: [{ text: 'Margalla Hills', at: [47.3, 29] }],
  },
  {
    id: 'floor',
    question: 'Which apartments face the hills?',
    answer: 'The four at the back. Three have two bedrooms and one has one. The other four face the road.',
    stop: 'f4',
    go: 'Open the fourth floor',
    alt: 'The fourth floor pulled out of the building, with the four apartments at the back marked',
    from: [52, 47],
    keep: [54, 50],
    lines: [],
    areas: ['M622 440L755 467L601 578L452 540Z', 'M755 467L902 496L769 622L601 578Z', 'M902 496L1064 529L959 670L769 622Z', 'M1064 529L1208 558L1143 690L975 648Z'],
    notes: [{ text: 'Facing the hills', at: [66, 40.5] }],
  },
  {
    id: 'ceiling',
    question: 'How high are the ceilings?',
    answer: '8¾ feet around the edge of the lounge, rising to 9¼ feet in the middle.',
    stop: 'a2',
    go: 'Stand in the lounge',
    alt: 'The lounge, with the wall measured from floor to ceiling',
    from: [47.5, 74],
    keep: [36, 50],
    lines: ['M760 895L759 348'],
    ticks: 'M745 910L775 880M744 363L774 333',
    notes: [{ text: '8¾ ft', at: [47.5, 52] }],
  },
  {
    id: 'roof',
    question: 'What is up on the roof?',
    answer: 'The idea is a pool and a garden. They are not on the drawings yet, and the tour tells buyers so.',
    stop: 'p3',
    go: 'Go up to the roof',
    alt: 'The proposed rooftop pool above the rooftops of Taxila, with its edge traced',
    from: [66, 66],
    keep: [92, 50],
    lines: ['M1530 694L681 1168L560 692L1148 556Z'],
    notes: [{ text: 'Proposed', at: [62, 68] }],
  },
];
