import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, CircularProgress, Container, Typography } from '@mui/material';
import { api } from '../api';
import Navbar from '../components/Navbar';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';

const LIMIT = 10;

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [stats, setStats] = useState(null);
  const sentinel = useRef();

  const loadPage = useCallback(async (p) => {
    setLoading(true);
    try {
      const data = await api(`/posts?page=${p}&limit=${LIMIT}`);
      // de-duplicate in case a new post shifted the pages
      setPosts((prev) => {
        const ids = new Set(prev.map((x) => x._id));
        return [...prev, ...data.posts.filter((x) => !ids.has(x._id))];
      });
      setHasMore(data.hasMore);
      setPage(p);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

  // Total likes on my own posts; refreshed (debounced) whenever the feed changes
  useEffect(() => {
    const t = setTimeout(() => api('/posts/stats/me').then(setStats).catch(() => {}), 400);
    return () => clearTimeout(t);
  }, [posts]);

  // Infinite scroll: load next page when the bottom sentinel becomes visible
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !loading) loadPage(page + 1);
      },
      { rootMargin: '200px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMore, loading, page, loadPage]);

  const updatePost = (updated) => setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
  const addPost = (post) => setPosts((prev) => [post, ...prev]);

  return (
    <Box>
      <Navbar stats={stats} />
      <Container maxWidth="sm" sx={{ py: 2 }}>
        <CreatePost onCreated={addPost} />
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {posts.map((p) => (
          <PostCard key={p._id} post={p} onUpdate={updatePost} />
        ))}

        <div ref={sentinel} />
        {loading && <Box sx={{ textAlign: 'center', py: 2 }}><CircularProgress size={28} /></Box>}
        {!loading && !hasMore && (
          <Typography textAlign="center" color="text.secondary" py={2}>
            {posts.length ? "You're all caught up" : 'No posts yet. Be the first to post!'}
          </Typography>
        )}
      </Container>
    </Box>
  );
}
