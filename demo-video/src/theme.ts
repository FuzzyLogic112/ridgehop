import {loadFont} from '@remotion/google-fonts/Inter';

const inter = loadFont('normal', {weights: ['400', '500', '700', '800'], subsets: ['latin']});

export const FONT = inter.fontFamily;
export const MONO = "'DejaVu Sans Mono', monospace";

export const C = {
  navy: '#071330',
  navy2: '#0c1f4a',
  blue: '#1e4fd8',
  blue2: '#2b6cf0',
  sky: '#7dd3fc',
  sky2: '#38bdf8',
  white: '#ffffff',
  sub: '#a9b8d8',
  card: 'rgba(255,255,255,0.06)',
  cardBorder: 'rgba(125,211,252,0.28)',
};
