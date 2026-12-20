import { useRef, useState } from 'react';
import { Alert, Box, Button, IconButton, Paper, TextField, Typography } from '@mui/material';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import SendIcon from '@mui/icons-material/Send';
import CloseIcon from '@mui/icons-material/Close';
import { api } from '../api';
import { compressImage } from '../utils';

// Text, image, or both - only one is required
export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  const pickImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setImage(await compressImage(file));
    } catch {
      setError('Could not read that image');
    }
    e.target.value = '';
  };

  const submit = async () => {
    if (!text.trim() && !image) return setError('Write something or add an image');
    setError('');
    setBusy(true);
    try {
      const post = await api('/posts', { method: 'POST', body: { text, image } });
      onCreated(post); // show instantly at top of feed
      setText('');
      setImage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6" fontWeight={700} mb={1}>Create Post</Typography>
      {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}

      <TextField fullWidth multiline minRows={2} placeholder="What's on your mind?" value={text} onChange={(e) => setText(e.target.value)} inputProps={{ maxLength: 1000 }} />

      {image && (
        <Box sx={{ position: 'relative', mt: 1 }}>
          <img src={image} alt="preview" style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 12 }} />
          <IconButton size="small" onClick={() => setImage('')} sx={{ position: 'absolute', top: 6, right: 6, bgcolor: 'rgba(255,255,255,.9)' }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickImage} />
        <IconButton color="primary" onClick={() => fileRef.current.click()}><PhotoCameraIcon /></IconButton>
        <Box sx={{ flexGrow: 1 }} />
        <Button variant="contained" endIcon={<SendIcon />} onClick={submit} disabled={busy}>
          {busy ? 'Posting...' : 'Post'}
        </Button>
      </Box>
    </Paper>
  );
}
