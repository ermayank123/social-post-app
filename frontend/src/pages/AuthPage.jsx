import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Alert, Box, Button, Link, Paper, TextField, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';

// One reusable page for both Login and Signup
export default function AuthPage({ mode }) {
  const isLogin = mode === 'login';
  const { login, signup } = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await signup(form.username, form.email, form.password);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2, background: 'linear-gradient(135deg,#1E6FFF,#5B3FD9)' }}>
      <Paper component="form" onSubmit={submit} sx={{ p: 4, width: '100%', maxWidth: 400 }}>
        <Typography variant="h4" fontWeight={800} color="primary" gutterBottom>
          Social
        </Typography>
        <Typography color="text.secondary" mb={2}>
          {isLogin ? 'Welcome back! Login to continue.' : 'Create your account to start posting.'}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {!isLogin && <TextField fullWidth required label="Username" name="username" value={form.username} onChange={change} margin="dense" />}
        <TextField fullWidth required type="email" label="Email" name="email" value={form.email} onChange={change} margin="dense" />
        <TextField fullWidth required type="password" label="Password" name="password" value={form.password} onChange={change} margin="dense" />

        <Button fullWidth type="submit" variant="contained" size="large" disabled={busy} sx={{ mt: 2 }}>
          {busy ? 'Please wait...' : isLogin ? 'Login' : 'Sign up'}
        </Button>

        <Typography variant="body2" mt={2} textAlign="center">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <Link component={RouterLink} to={isLogin ? '/signup' : '/login'}>
            {isLogin ? 'Sign up' : 'Login'}
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
}
