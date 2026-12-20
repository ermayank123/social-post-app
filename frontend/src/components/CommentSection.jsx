import { useState } from 'react';
import { Avatar, Box, Button, Tooltip, TextField, Typography } from '@mui/material';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils';

// Small text-style action button (Like / Reply)
const ActionBtn = ({ children, active, ...props }) => (
  <Button
    size="small"
    color={active ? 'primary' : 'inherit'}
    sx={{ minWidth: 0, p: 0, fontSize: 12, fontWeight: 700, color: active ? undefined : 'text.secondary' }}
    {...props}
  >
    {children}
  </Button>
);

// One comment or reply: bubble + time + Like / Reply buttons underneath
function CommentItem({ item, small, onLike, onReply }) {
  const { user } = useAuth();
  const likes = item.likes || [];
  const liked = likes.some((l) => String(l.user) === String(user.id));
  const size = small ? 24 : 30;

  return (
    <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
      <Avatar sx={{ width: size, height: size, fontSize: 12 }}>{item.username[0].toUpperCase()}</Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ bgcolor: '#F1F3F8', borderRadius: 3, px: 1.5, py: 0.75 }}>
          <Typography variant="body2" fontWeight={700}>{item.username}</Typography>
          <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>{item.text}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, ml: 1.5, mt: 0.25 }}>
          <Typography variant="caption" color="text.secondary">{timeAgo(item.createdAt)}</Typography>
          <Tooltip title={likes.length ? likes.map((l) => l.username).join(', ') : 'No likes yet'}>
            <span>
              <ActionBtn active={liked} onClick={onLike}>
                {liked ? 'Liked' : 'Like'}{likes.length > 0 && ` · ${likes.length}`}
              </ActionBtn>
            </span>
          </Tooltip>
          <ActionBtn onClick={onReply}>Reply</ActionBtn>
        </Box>
      </Box>
    </Box>
  );
}

export default function CommentSection({ post, onUpdate }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [replyTo, setReplyTo] = useState(null); // commentId whose reply box is open
  const [replyText, setReplyText] = useState('');

  const base = `/posts/${post._id}`;

  // Every action returns the updated post, so counts and lists refresh instantly
  const call = async (path, method, body) => {
    try {
      onUpdate(await api(`${base}${path}`, { method, body }));
      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    if (await call('/comment', 'POST', { text })) setText('');
    setBusy(false);
  };

  const openReply = (commentId, mention) => {
    setReplyTo(commentId);
    setReplyText(mention ? `@${mention} ` : '');
  };

  const sendReply = async (e, commentId) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setBusy(true);
    if (await call(`/comments/${commentId}/reply`, 'POST', { text: replyText })) {
      setReplyTo(null);
      setReplyText('');
    }
    setBusy(false);
  };

  return (
    <Box sx={{ mt: 1 }}>
      {post.comments.map((c) => (
        <Box key={c._id}>
          <CommentItem
            item={c}
            onLike={() => call(`/comments/${c._id}/like`, 'PUT')}
            onReply={() => openReply(c._id)}
          />

          {/* Replies (indented) */}
          <Box sx={{ ml: 5 }}>
            {(c.replies || []).map((r) => (
              <CommentItem
                key={r._id}
                item={r}
                small
                onLike={() => call(`/comments/${c._id}/replies/${r._id}/like`, 'PUT')}
                onReply={() => openReply(c._id, r.username)}
              />
            ))}

            {replyTo === c._id && (
              <Box component="form" onSubmit={(e) => sendReply(e, c._id)} sx={{ display: 'flex', gap: 1, mb: 1 }}>
                <TextField
                  autoFocus
                  size="small"
                  fullWidth
                  placeholder="Write a reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  inputProps={{ maxLength: 500 }}
                />
                <Button type="submit" variant="contained" disabled={busy || !replyText.trim()}>Reply</Button>
                <Button color="inherit" onClick={() => setReplyTo(null)}>Cancel</Button>
              </Box>
            )}
          </Box>
        </Box>
      ))}

      <Box component="form" onSubmit={addComment} sx={{ display: 'flex', gap: 1, mt: 1 }}>
        <TextField size="small" fullWidth placeholder="Write a comment..." value={text} onChange={(e) => setText(e.target.value)} inputProps={{ maxLength: 500 }} />
        <Button type="submit" variant="contained" disabled={busy || !text.trim()}>Send</Button>
      </Box>
    </Box>
  );
}
