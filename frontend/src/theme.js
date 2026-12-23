import { MD3LightTheme } from 'react-native-paper';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#5B50E6',
    secondaryContainer: '#ECEAFF',
    background: '#F5F6FA',
    surface: '#FFFFFF',
    outline: '#D8DAE5',
  },
};

export const priorityColors = {
  high: '#D93025',
  medium: '#D97706',
  low: '#1E8E3E',
};

export const priorityBg = {
  high: '#FDECEC',
  medium: '#FEF3DC',
  low: '#E6F4EA',
};
