import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#E50914', // Netflix Red
      contrastText: '#fff',
    },
    background: {
      default: '#0B0B0B',
      paper: '#141414',
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#B3B3B3',
    },
    priority: {
      high: '#FF0000',
      medium: '#FFA500',
      low: '#00FF00',
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: '2.5rem', fontWeight: 800 },
    h4: { fontWeight: 700 },
    h6: { fontWeight: 600 },
    subtitle1: { color: '#B3B3B3' },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 600,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: '#141414',
          border: '1px solid rgba(255, 255, 255, 0.05)',
        },
      },
    },
  },
});

export default theme;
