import { AppBar, Avatar, Button, Chip, Toolbar, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { useAuth } from '../context/AuthContext';

// stats = { posts, likes, comments } of the logged-in user's own posts
export default function Navbar({ stats }) {
  const { user, logout } = useAuth();
  return (
    <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #e5e7eb' }}>
      <Toolbar sx={{ maxWidth: 600, width: '100%', mx: 'auto' }}>
        <Typography variant="h5" fontWeight={800} sx={{ flexGrow: 1 }}>
          Social
        </Typography>
        {stats && (
          <Chip
            size="small"
            icon={<FavoriteIcon sx={{ fontSize: 16 }} />}
            label={`${stats.likes} likes`}
            color="error"
            variant="outlined"
            sx={{ mr: 1 }}
          />
        )}
        <Avatar sx={{ bgcolor: 'primary.main', width: 34, height: 34, mr: 1 }}>{user.username[0].toUpperCase()}</Avatar>
        <Button size="small" onClick={logout}>Logout</Button>
      </Toolbar>
    </AppBar>
  );
}
