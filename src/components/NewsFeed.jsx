import React, { useState, useMemo } from 'react';
import { useNews } from '../hooks/useNews';
import { RefreshCw, Search, ExternalLink, AlertCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const CATEGORIES = ['general', 'science', 'technology'];

export const NewsFeed = () => {
  const [category, setCategory] = useState('general');
  const { articles, loading, error, refetch } = useNews(category);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' or 'source'
  const [showAll, setShowAll] = useState(false);

  const filteredAndSortedArticles = useMemo(() => {
    let result = [...articles];

    // Search
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(a => 
        (a.title && a.title.toLowerCase().includes(term)) || 
        (a.description && a.description.toLowerCase().includes(term)) ||
        (a.source.name && a.source.name.toLowerCase().includes(term))
      );
    }

    // Sort
    if (sortBy === 'date') {
      result.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    } else if (sortBy === 'source') {
      result.sort((a, b) => a.source.name.localeCompare(b.source.name));
    }

    return result;
  }, [articles, searchTerm, sortBy]);

  const displayedArticles = showAll ? filteredAndSortedArticles : filteredAndSortedArticles.slice(0, 5);

  return (
    <div className="bg-surface rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-6 flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
        <h2 className="text-xl font-bold flex items-center">
          Space & Tech News
          {loading && <RefreshCw className="ml-3 w-4 h-4 animate-spin text-textMuted" />}
        </h2>
        
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            {CATEGORIES.map(c => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors ${category === c ? 'bg-white dark:bg-gray-700 shadow-sm text-primary' : 'text-textMuted hover:text-textMain'}`}
              >
                {c}
              </button>
            ))}
          </div>
          <button 
            onClick={refetch}
            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-textMuted hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Refresh News"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-textMuted" />
          <input 
            type="text" 
            placeholder="Search articles..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
        </div>
        <select 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
          className="py-2 px-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-textMain"
        >
          <option value="date">Sort by Date</option>
          <option value="source">Sort by Source</option>
        </select>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-xl flex items-center mb-4 text-sm">
          <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          {error}
        </div>
      )}

      <div className="flex-1 overflow-y-auto pr-2 space-y-4 min-h-[400px]">
        {loading && articles.length === 0 ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse flex space-x-4">
              <div className="w-24 h-24 bg-gray-200 dark:bg-gray-800 rounded-xl flex-shrink-0"></div>
              <div className="flex-1 space-y-3 py-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/2"></div>
                <div className="h-16 bg-gray-200 dark:bg-gray-800 rounded w-full mt-2"></div>
              </div>
            </div>
          ))
        ) : displayedArticles.length > 0 ? (
          displayedArticles.map((article, idx) => (
            <div key={idx} className="group flex flex-col sm:flex-row gap-4 p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
              {article.urlToImage && (
                <div className="w-full sm:w-32 h-48 sm:h-24 flex-shrink-0 overflow-hidden rounded-xl">
                  <img 
                    src={article.urlToImage} 
                    alt={article.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                </div>
              )}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 text-xs text-textMuted mb-1">
                    <span className="font-semibold text-primary">{article.source.name}</span>
                    <span>•</span>
                    <span>{article.publishedAt ? formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true }) : 'Unknown time'}</span>
                  </div>
                  <h3 className="font-bold text-textMain leading-tight mb-2 line-clamp-2">{article.title}</h3>
                  <p className="text-sm text-textMuted line-clamp-2">{article.description}</p>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-textMuted">{article.author ? `By ${article.author}` : ''}</span>
                  <a 
                    href={article.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-xs font-medium text-primary hover:text-blue-700 dark:hover:text-blue-400"
                  >
                    Read More <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-textMuted">
            <Search className="w-8 h-8 mb-2 opacity-20" />
            <p>No articles found.</p>
          </div>
        )}
      </div>
      
      {filteredAndSortedArticles.length > 5 && (
        <button 
          onClick={() => setShowAll(!showAll)}
          className="mt-4 w-full py-2 text-sm font-medium text-textMuted hover:text-primary transition-colors border border-gray-200 dark:border-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50"
        >
          {showAll ? 'Show Less' : `Show All (${filteredAndSortedArticles.length})`}
        </button>
      )}
    </div>
  );
};
