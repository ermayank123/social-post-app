import { useState } from 'react';
import { Avatar, Box, Button, Card, CardContent, Divider, Tooltip, Typography } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { timeAgo } from '../utils';
import CommentSection from './CommentSection';

export default function PostCard({ post, onUpdate }) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);

  const liked = post.likes.some((l) => String(l.user) === String(user.id));

  // Optimistic like: UI changes immediately, reverts if the API fails
  const toggleLike = async () => {
    const optimistic = {
      ...post,
      likes: liked
        ? post.likes.filter((l) => String(l.user) !== String(user.id))
        : [...post.likes, { user: user.id, username: user.username }],
    };
    onUpdate(optimistic);
    try {
      onUpdate(await api(`/posts/${post._id}/like`, { method: 'PUT' }));
    } catch {
      onUpdate(post);
    }
  };

  // Tooltip text listing who liked the post
  const likedBy = post.likes.length ? post.likes.map((l) => l.username).join(', ') : 'No likes yet';

  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>{post.username[0].toUpperCase()}</Avatar>
          <Box>
            <Typography fontWeight={700}>{post.username}</Typography>
            <Typography variant="caption" color="text.secondary">{timeAgo(post.createdAt)}</Typography>
          </Box>
        </Box>

        {post.text && <Typography sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', mb: 1 }}>{post.text}</Typography>}
        {post.image && <img src={post.image} alt="post" loading="lazy" style={{ width: '100%', borderRadius: 12, display: 'block' }} />}

        <Divider sx={{ my: 1.5 }} />

        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title={likedBy}>
            <Button color={liked ? 'error' : 'inherit'} startIcon={liked ? <FavoriteIcon /> : <FavoriteBorderIcon />} onClick={toggleLike}>
              {post.likes.length}
            </Button>
          </Tooltip>
          <Button color="inherit" startIcon={<ChatBubbleOutlineIcon />} onClick={() => setShowComments((s) => !s)}>
            {post.comments.length}
          </Button>
        </Box>

        {showComments && <CommentSection post={post} onUpdate={onUpdate} />}
      </CardContent>
    </Card>
  );
}
