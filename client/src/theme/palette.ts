import { PaletteOptions } from '@mui/material/styles';

const palette: PaletteOptions = {
  mode: 'light',
  primary: {
    main: '#4F46E5',
    light: '#818CF8',
    dark: '#3730A3',
    contrastText: '#FFFFFF'
  },
  secondary: {
    main: '#F59E0B',
    light: '#FBBF24',
    dark: '#D97706',
    contrastText: '#0F172A'
  },
  background: {
    default: '#F8FAFC',
    paper: '#FFFFFF'
  },
  text: {
    primary: '#0F172A',
    secondary: '#475569'
  },
  divider: '#E2E8F0',
  success: {
    main: '#10B981',
    light: '#D1FAE5',
    dark: '#047857'
  },
  warning: {
    main: '#F59E0B',
    light: '#FEF3C7',
    dark: '#B45309'
  },
  error: {
    main: '#EF4444',
    light: '#FEE2E2',
    dark: '#B91C1C'
  },
  info: {
    main: '#0EA5E9',
    light: '#E0F2FE',
    dark: '#0369A1'
  }
};

export default palette;
