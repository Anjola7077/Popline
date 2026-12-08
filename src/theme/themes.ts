export type ThemeName =
  | 'Spatial Dark'
  | 'Dark+'
  | 'Nocturne'
  | 'Nord'
  | 'Monokai'
  | 'Light+';

export type ThemeColors = {
  bg: string;
  panel: string;
  panel2: string;
  border: string;
  white: string;
  muted: string;
  dim: string;
  lime: string;
  accentText: string;
};

export const themes: Record<ThemeName, ThemeColors> = {
  'Spatial Dark': {
    bg: '#090A0C',
    panel: '#111318',
    panel2: '#191C22',
    border: '#262A32',
    white: '#F5F5F0',
    muted: '#858B95',
    dim: '#555C67',
    lime: '#C8F36B',
    accentText: '#202719',
  },
  'Dark+': {
    bg: '#1E1E1E',
    panel: '#252526',
    panel2: '#2D2D30',
    border: '#3E3E42',
    white: '#D4D4D4',
    muted: '#A0A0A0',
    dim: '#777777',
    lime: '#4FC1FF',
    accentText: '#102A38',
  },
  Nocturne: {
    bg: '#191622',
    panel: '#211D2B',
    panel2: '#2A2438',
    border: '#3B324B',
    white: '#F8F8F2',
    muted: '#B8AECF',
    dim: '#817693',
    lime: '#BD93F9',
    accentText: '#211832',
  },
  Nord: {
    bg: '#2E3440',
    panel: '#3B4252',
    panel2: '#434C5E',
    border: '#4C566A',
    white: '#ECEFF4',
    muted: '#D8DEE9',
    dim: '#A3B0C2',
    lime: '#88C0D0',
    accentText: '#24313A',
  },
  Monokai: {
    bg: '#272822',
    panel: '#30312A',
    panel2: '#3A3B32',
    border: '#494A3E',
    white: '#F8F8F2',
    muted: '#C5C5B5',
    dim: '#8F9082',
    lime: '#A6E22E',
    accentText: '#252719',
  },
  'Light+': {
    bg: '#F5F5F5',
    panel: '#FFFFFF',
    panel2: '#EBEBEB',
    border: '#D6D6D6',
    white: '#242424',
    muted: '#616161',
    dim: '#858585',
    lime: '#007ACC',
    accentText: '#FFFFFF',
  },
};

export const themeNames = Object.keys(themes) as ThemeName[];
