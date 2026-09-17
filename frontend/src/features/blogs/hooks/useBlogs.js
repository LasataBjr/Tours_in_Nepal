import { useState, useEffect, useCallback } from 'react';
import { blogService } from '../services/blogService';

export function useBlogs(initialParams = {}) {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [meta, setMeta] = useState(null);
  const [params, setParams] = useState(initialParams);

  const fetchPosts = useCallback(async (currentParams) => {
    try {
      setLoading(true);
      setError(null);
      const data = await blogService.getPosts(currentParams);
      setPosts(data.data);
      setMeta(data.meta);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load blog posts.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    blogService.getCategories()
      .then((res) => setCategories(res.data))
      .catch((err) => console.error('Failed to load categories', err));
  }, []);

  useEffect(() => {
    fetchPosts(params);
  }, [params, fetchPosts]);

  return {
    posts,
    categories,
    loading,
    error,
    meta,
    params,
    setParams,
  };
}

export function useBlog(slug) {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    blogService.getPostBySlug(slug)
      .then((res) => {
        setPost(res.data);
        setError(null);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Article not found.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [slug]);

  return { post, loading, error };
}