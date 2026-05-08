import axios from 'axios';
import { getItem, setItem } from '../utils/storage';

const CACHE_TTL_MINUTES = 15;
// Use free GNews API or NewsAPI if available
const API_KEY = import.meta.env.VITE_NEWS_API_KEY; 

export const fetchNews = async (category = 'general', forceRefresh = false) => {
  const cacheKey = `news_${category}`;
  
  if (!forceRefresh) {
    const cachedData = getItem(cacheKey);
    if (cachedData) {
      return cachedData;
    }
  }

  try {
    // If we have an API key, try using NewsAPI via our proxy
    let articles = [];
    if (API_KEY && API_KEY !== 'your_newsapi_org_key_here') {
       const response = await axios.get('/api/news/top-headlines', {
          params: {
            country: 'us',
            category: category === 'all' ? 'general' : category,
            pageSize: 10,
            apiKey: API_KEY
          }
       });
       articles = response.data.articles;
    } else {
      // Fallback: Use free generic public api for demo purposes if no key provided
      // JSONPlaceholder doesn't have news, but let's mock it using Spaceflight News API which is free without key
      const response = await axios.get('https://api.spaceflightnewsapi.net/v4/articles', {
        params: { limit: 10 }
      });
      // Map to standardized format
      articles = response.data.results.map(article => ({
        title: article.title,
        description: article.summary,
        url: article.url,
        urlToImage: article.image_url,
        source: { name: article.news_site },
        author: article.news_site,
        publishedAt: article.published_at,
        category: 'space'
      }));
    }

    // Filter out articles with missing essential info (like title) and limit to 10
    const validArticles = articles
      .filter(a => a.title && a.url)
      .slice(0, 10);
      
    // Cache it
    setItem(cacheKey, validArticles, CACHE_TTL_MINUTES);
    
    return validArticles;
  } catch (error) {
    console.error('Error fetching news:', error);
    throw error;
  }
};
