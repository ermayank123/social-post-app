import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

// App-wide theme: TaskPlanet-like blue, rounded corners, pill buttons
const theme = createTheme({
  palette: { primary: { main: '#1E6FFF' }, background: { default: '#F5F6FA' } },
  shape: { borderRadius: 16 },
  typography: { fontFamily: 'Roboto, Arial, sans-serif' },
  components: {
    MuiButton: { styleOverrides: { root: { borderRadius: 999, textTransform: 'none', fontWeight: 600 } } },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </React.StrictMode>
);
