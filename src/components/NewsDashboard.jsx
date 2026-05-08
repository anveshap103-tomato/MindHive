import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { RefreshCw, Search, ExternalLink, Calendar, User, Newspaper } from 'lucide-react';
import { fetchNews } from '../services/news';
import './NewsDashboard.css';

const CATEGORIES = ['all', 'technology', 'science', 'health', 'business', 'sports'];

function ArticleCard({ article }) {
  const dateStr = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Unknown date';

  return (
    <article className="glass-card article-card">
      {article.urlToImage ? (
        <img
          src={article.urlToImage}
          alt={article.title}
          className="article-img"
          onError={e => { e.target.style.display = 'none'; }}
        />
      ) : (
        <div className="article-img-placeholder">
          <Newspaper size={36} />
        </div>
      )}
      <div className="article-body">
        <div className="article-meta-row">
          <span className="article-source">{article.source?.name || 'Unknown'}</span>
          <span className="article-date">
            <Calendar size={11} /> {dateStr}
          </span>
        </div>
        <h3 className="article-title">{article.title}</h3>
        {article.description && (
          <p className="article-desc">{article.description}</p>
        )}
        {article.author && (
          <p className="article-author">
            <User size={11} /> {String(article.author).split(',')[0].slice(0, 40)}
          </p>
        )}
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary article-btn"
        >
          Read More <ExternalLink size={12} />
        </a>
      </div>
    </article>
  );
}

function SkeletonCard() {
  return (
    <div className="glass-card article-card">
      <div className="article-img skeleton"></div>
      <div className="article-body">
        <div className="skeleton skeleton-line w-20 mb-2"></div>
        <div className="skeleton skeleton-line w-full mb-1"></div>
        <div className="skeleton skeleton-line w-3/4 mb-3"></div>
        <div className="skeleton skeleton-btn"></div>
      </div>
    </div>
  );
}

export default function NewsDashboard({ onNewsUpdate }) {
  const [articles,        setArticles]        = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [error,           setError]           = useState(null);
  const [activeCategory,  setActiveCategory]  = useState('all');
  const [searchQuery,     setSearchQuery]     = useState('');
  const [sortBy,          setSortBy]          = useState('date');

  const loadNews = useCallback(async (category, force = false) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNews(category, force);
      setArticles(data);
      onNewsUpdate(data.map(a => ({ ...a, category })));
      if (force) toast.success('News refreshed!');
    } catch {
      setError('Failed to load news. Please check your API key or try again.');
      toast.error('Failed to load news');
    } finally {
      setLoading(false);
    }
  }, [onNewsUpdate]);

  useEffect(() => { loadNews(activeCategory); }, [activeCategory, loadNews]);

  const filtered = articles
    .filter(a => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        a.title?.toLowerCase().includes(q) ||
        a.description?.toLowerCase().includes(q) ||
        a.source?.name?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'date')   return new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0);
      if (sortBy === 'source') return (a.source?.name || '').localeCompare(b.source?.name || '');
      return 0;
    });

  return (
    <div className="news-root">
      {/* Header */}
      <div className="section-header">
        <h2 className="news-title">
          <Newspaper size={22} className="icon-rose" /> News Dashboard
        </h2>
        <button
          onClick={() => loadNews(activeCategory, true)}
          className="btn btn-secondary"
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Search + Sort */}
      <div className="news-controls">
        <div className="search-wrap">
          <Search size={15} className="search-icon" />
          <input
            type="text"
            placeholder="Search articles…"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          className="sort-select"
        >
          <option value="date">Sort by Date</option>
          <option value="source">Sort by Source</option>
        </select>
      </div>

      {/* Category Tabs */}
      <div className="category-tabs">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`cat-tab ${activeCategory === cat ? 'cat-tab--active' : ''}`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button className="btn btn-secondary" onClick={() => loadNews(activeCategory, true)}>Retry</button>
        </div>
      )}

      <p className="news-count">
        {loading ? 'Loading…' : `${filtered.length} article${filtered.length !== 1 ? 's' : ''} found`}
      </p>

      {/* Articles grid */}
      <div className="articles-grid">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
          : filtered.map((article, i) => <ArticleCard key={i} article={article} />)
        }
      </div>

      {!loading && filtered.length === 0 && !error && (
        <div className="news-empty">
          <Newspaper size={48} style={{ opacity: 0.25 }} />
          <p>No articles found. Try a different search term or category.</p>
        </div>
      )}
    </div>
  );
}
