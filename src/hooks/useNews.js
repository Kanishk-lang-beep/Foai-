import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const CACHE_KEY = 'dashboard_news_cache';
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes in milliseconds

export const useNews = (category = 'general') => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNews = useCallback(async (forceRefresh = false) => {
    setLoading(true);
    setError(null);

    try {
      // Check cache first
      if (!forceRefresh) {
        const cachedData = localStorage.getItem(`${CACHE_KEY}_${category}`);
        if (cachedData) {
          const { timestamp, data } = JSON.parse(cachedData);
          if (Date.now() - timestamp < CACHE_DURATION) {
            setArticles(data);
            setLoading(false);
            return;
          }
        }
      }

      // Fetch from Spaceflight News API (No API key required!)
      // We will map it to match the NewsAPI structure the UI expects
      const res = await axios.get(`https://api.spaceflightnewsapi.net/v4/articles/?limit=10`);
      
      if (res.data && res.data.results) {
        const fetchedArticles = res.data.results.map(a => ({
          title: a.title,
          url: a.url,
          urlToImage: a.image_url,
          description: a.summary,
          publishedAt: a.published_at,
          source: { name: a.news_site },
          author: a.news_site // Spaceflight API doesn't always have authors, use site as fallback
        }));

        setArticles(fetchedArticles);
        
        // Update cache
        localStorage.setItem(`${CACHE_KEY}_${category}`, JSON.stringify({
          timestamp: Date.now(),
          data: fetchedArticles
        }));
      } else {
        setError('Failed to fetch news.');
      }
    } catch (err) {
      console.error('Error fetching news:', err);
      // Fallback to cache if available
      const cachedData = localStorage.getItem(`${CACHE_KEY}_${category}`);
      if (cachedData) {
        const { data } = JSON.parse(cachedData);
        setArticles(data);
        setError('Using cached news (API failed).');
      } else {
        setError('Failed to connect to News API.');
      }
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  return { articles, loading, error, refetch: () => fetchNews(true) };
};
