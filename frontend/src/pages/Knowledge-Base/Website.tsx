import React, { useState, useMemo } from 'react';
import {
  FiTrash2 as Trash2,
  FiPlus as Plus,
  FiGlobe as Globe,
  FiSearch as Search,
  FiX as X,
  FiDownload as Download,
  FiRefreshCw as RefreshCw,
  FiCheckCircle as CheckCircle,
  FiAlertCircle as AlertCircle,
  FiClock as Clock,
  FiLayers as Layers,
  FiDatabase as Database,
  FiExternalLink as ExternalLink,
  FiFileText as FileText
} from "react-icons/fi";

// Types
interface ScrapedWebsite {
  id: string;
  url: string;
  status: 'pending' | 'scraping' | 'processing' | 'completed' | 'failed';
  progress: number;
  pagesScraped: number;
  totalPages: number;
  vectorsStored: number;
  error?: string;
  startedAt: string;
  completedAt?: string;
  lastScrapedAt?: string;
  metadata: {
    title?: string;
    description?: string;
    favicon?: string;
  };
}

interface WebsiteFormData {
  urls: string[];
  maxDepth: number;
  maxPages: number;
  includeSubdomains: boolean;
}

// Breadcrumb Component
const Breadcrumb = ({ pageTitle, pageDesc }: { pageTitle: string; pageDesc: string }) => (
  <div className="mb-6">
    <h2 className="text-2xl font-bold text-gray-800 dark:text-white/90">{pageTitle}</h2>
    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{pageDesc}</p>
  </div>
);

export default function WebsiteScraper() {
  const [websites, setWebsites] = useState<ScrapedWebsite[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [formData, setFormData] = useState<WebsiteFormData>({
    urls: [''],
    maxDepth: 3,
    maxPages: 100,
    includeSubdomains: false
  });
  const [isProcessing, setIsProcessing] = useState(false);

  // Add URL input field
  const addUrlField = () => {
    setFormData({ ...formData, urls: [...formData.urls, ''] });
  };

  // Remove URL input field
  const removeUrlField = (index: number) => {
    const newUrls = formData.urls.filter((_, i) => i !== index);
    setFormData({ ...formData, urls: newUrls.length ? newUrls : [''] });
  };

  // Update URL at specific index
  const updateUrl = (index: number, value: string) => {
    const newUrls = [...formData.urls];
    newUrls[index] = value;
    setFormData({ ...formData, urls: newUrls });
  };

  // Validate URL
  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  // Simulate scraping process
  const startScraping = async () => {
    const validUrls = formData.urls.filter(url => url.trim() && isValidUrl(url.trim()));
    
    if (validUrls.length === 0) {
      alert('Please enter at least one valid URL');
      return;
    }

    setIsProcessing(true);
    const newWebsites: ScrapedWebsite[] = validUrls.map(url => ({
      id: `site_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      url: url.trim(),
      status: 'pending',
      progress: 0,
      pagesScraped: 0,
      totalPages: 0,
      vectorsStored: 0,
      startedAt: new Date().toISOString(),
      metadata: {}
    }));

    setWebsites(prev => [...newWebsites, ...prev]);
    setShowModal(false);
    setFormData({ urls: [''], maxDepth: 3, maxPages: 100, includeSubdomains: false });

    // Simulate parallel scraping
    await Promise.all(newWebsites.map(site => simulateScraping(site)));
    setIsProcessing(false);
  };

  // Simulate the scraping process
  const simulateScraping = async (website: ScrapedWebsite) => {
    const updateWebsite = (updates: Partial<ScrapedWebsite>) => {
      setWebsites(prev => prev.map(w => 
        w.id === website.id ? { ...w, ...updates } : w
      ));
    };

    // Scraping phase
    updateWebsite({ status: 'scraping', totalPages: formData.maxPages });
    
    for (let i = 0; i <= formData.maxPages; i += Math.floor(Math.random() * 5) + 1) {
      await new Promise(resolve => setTimeout(resolve, 200));
      const progress = Math.min((i / formData.maxPages) * 50, 50);
      updateWebsite({ 
        pagesScraped: Math.min(i, formData.maxPages),
        progress 
      });
    }

    // Processing phase
    updateWebsite({ status: 'processing', progress: 50 });
    const totalVectors = formData.maxPages * Math.floor(Math.random() * 10) + 5;
    
    for (let i = 0; i <= totalVectors; i += Math.floor(Math.random() * 20) + 10) {
      await new Promise(resolve => setTimeout(resolve, 150));
      const progress = 50 + Math.min((i / totalVectors) * 50, 50);
      updateWebsite({ 
        vectorsStored: Math.min(i, totalVectors),
        progress 
      });
    }

    // Completed
    const success = Math.random() > 0.1; // 90% success rate
    updateWebsite({
      status: success ? 'completed' : 'failed',
      progress: success ? 100 : 0,
      pagesScraped: formData.maxPages,
      vectorsStored: success ? totalVectors : 0,
      completedAt: new Date().toISOString(),
      lastScrapedAt: new Date().toISOString(),
      error: success ? undefined : 'Failed to scrape website. Please check the URL and try again.',
      metadata: success ? {
        title: `${new URL(website.url).hostname}`,
        description: 'Successfully scraped and vectorized',
        favicon: `https://www.google.com/s2/favicons?domain=${website.url}&sz=32`
      } : {}
    });
  };

  // Delete website
  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this website data?')) {
      setWebsites(prev => prev.filter(w => w.id !== id));
    }
  };

  // Rescrape website
  const handleRescrape = async (website: ScrapedWebsite) => {
    const updatedSite: ScrapedWebsite = {
      ...website,
      status: 'pending',
      progress: 0,
      pagesScraped: 0,
      vectorsStored: 0,
      error: undefined,
      startedAt: new Date().toISOString(),
      completedAt: undefined
    };
    
    setWebsites(prev => prev.map(w => w.id === website.id ? updatedSite : w));
    await simulateScraping(updatedSite);
  };

  // Filtered websites
  const filteredWebsites = useMemo(() => {
    return websites.filter(site => {
      const matchesSearch = site.url.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || site.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [websites, searchQuery, statusFilter]);

  // Stats
  const stats = {
    total: websites.length,
    completed: websites.filter(w => w.status === 'completed').length,
    processing: websites.filter(w => ['pending', 'scraping', 'processing'].includes(w.status)).length,
    failed: websites.filter(w => w.status === 'failed').length,
    totalVectors: websites.reduce((sum, w) => sum + w.vectorsStored, 0)
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6">
      <div className="mx-auto max-w-7xl">
        <Breadcrumb 
          pageTitle="Website Scraper" 
          pageDesc="Scrape websites and store content in vector database for AI search"
        />

        {/* Stats Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Sites</p>
                <p className="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">{stats.total}</p>
              </div>
              <Globe className="text-blue-500" size={24} />
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Completed</p>
                <p className="mt-1 text-2xl font-semibold text-green-600 dark:text-green-400">{stats.completed}</p>
              </div>
              <CheckCircle className="text-green-500" size={24} />
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Processing</p>
                <p className="mt-1 text-2xl font-semibold text-blue-600 dark:text-blue-400">{stats.processing}</p>
              </div>
              <RefreshCw className="text-blue-500" size={24} />
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Failed</p>
                <p className="mt-1 text-2xl font-semibold text-red-600 dark:text-red-400">{stats.failed}</p>
              </div>
              <AlertCircle className="text-red-500" size={24} />
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Vectors</p>
                <p className="mt-1 text-2xl font-semibold text-purple-600 dark:text-purple-400">{stats.totalVectors.toLocaleString()}</p>
              </div>
              <Database className="text-purple-500" size={24} />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <div className="mb-6 space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                Scraped Websites
              </h3>
              <button
                onClick={() => setShowModal(true)}
                disabled={isProcessing}
                className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Plus size={18} />
                Add Website
              </button>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search websites..."
                  className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="scraping">Scraping</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          {/* Websites List */}
          <div className="space-y-3">
            {filteredWebsites.length === 0 ? (
              <div className="py-12 text-center">
                <Globe className="mx-auto mb-3 text-gray-300 dark:text-gray-700" size={48} />
                <p className="text-gray-500 dark:text-gray-400">
                  {searchQuery ? 'No websites found matching your search' : 'No websites yet. Add your first one!'}
                </p>
              </div>
            ) : (
              filteredWebsites.map((site) => (
                <div
                  key={site.id}
                  className="group rounded-xl border border-gray-200 bg-white transition-all hover:shadow-md dark:border-gray-800 dark:bg-gray-900/50"
                >
                  <div className="p-4 lg:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex-1">
                        <div className="mb-3 flex items-start gap-3">
                          {site.metadata.favicon && (
                            <img 
                              src={site.metadata.favicon} 
                              alt="" 
                              className="mt-1 h-6 w-6 rounded"
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                          )}
                          <div className="flex-1">
                            <div className="mb-2 flex items-center gap-2">
                              <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
                                {site.metadata.title || new URL(site.url).hostname}
                              </h4>
                              <a 
                                href={site.url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
                              >
                                <ExternalLink size={14} />
                              </a>
                            </div>
                            <p className="mb-3 text-sm text-gray-600 dark:text-gray-400">
                              {site.url}
                            </p>

                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
                                site.status === 'completed' 
                                  ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400'
                                  : site.status === 'failed'
                                  ? 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
                                  : 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
                              }`}>
                                {site.status === 'completed' && <CheckCircle size={12} />}
                                {site.status === 'failed' && <AlertCircle size={12} />}
                                {['pending', 'scraping', 'processing'].includes(site.status) && <Clock size={12} />}
                                {site.status.charAt(0).toUpperCase() + site.status.slice(1)}
                              </span>

                              <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                <FileText size={12} />
                                {site.pagesScraped} pages
                              </span>

                              <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                <Layers size={12} />
                                {site.vectorsStored.toLocaleString()} vectors
                              </span>
                            </div>

                            {/* Progress Bar */}
                            {['pending', 'scraping', 'processing'].includes(site.status) && (
                              <div className="mt-3">
                                <div className="mb-1 flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                                  <span>
                                    {site.status === 'scraping' ? 'Scraping pages...' : 'Processing and vectorizing...'}
                                  </span>
                                  <span>{Math.round(site.progress)}%</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                                  <div 
                                    className="h-full rounded-full bg-blue-600 transition-all dark:bg-blue-500"
                                    style={{ width: `${site.progress}%` }}
                                  />
                                </div>
                              </div>
                            )}

                            {/* Error Message */}
                            {site.status === 'failed' && site.error && (
                              <div className="mt-3 rounded-lg bg-red-50 p-3 dark:bg-red-950/20">
                                <p className="text-sm text-red-700 dark:text-red-400">
                                  {site.error}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2 lg:ml-4">
                        {site.status === 'completed' && (
                          <button
                            onClick={() => handleRescrape(site)}
                            className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                          >
                            <RefreshCw size={16} />
                            Rescrape
                          </button>
                        )}
                        {site.status === 'failed' && (
                          <button
                            onClick={() => handleRescrape(site)}
                            className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-blue-300 bg-white px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 dark:border-blue-900 dark:bg-blue-950/20 dark:text-blue-400 dark:hover:bg-blue-950/30"
                          >
                            <RefreshCw size={16} />
                            Retry
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(site.id)}
                          disabled={['pending', 'scraping', 'processing'].includes(site.status)}
                          className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:border-red-900 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Add Website Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
              Add Websites to Scrape
            </h3>
            
            <div className="space-y-4">
              {/* URL Inputs */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Website URLs
                </label>
                <div className="space-y-2">
                  {formData.urls.map((url, index) => (
                    <div key={index} className="flex gap-2">
                      <input
                        type="url"
                        value={url}
                        onChange={(e) => updateUrl(index, e.target.value)}
                        className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                        placeholder="https://example.com"
                      />
                      {formData.urls.length > 1 && (
                        <button
                          onClick={() => removeUrlField(index)}
                          className="rounded-lg border border-red-300 bg-white p-2.5 text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  onClick={addUrlField}
                  className="mt-2 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  <Plus size={16} />
                  Add another URL
                </button>
              </div>

              {/* Settings */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Max Depth
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.maxDepth}
                    onChange={(e) => setFormData({ ...formData, maxDepth: parseInt(e.target.value) || 1 })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    How many levels deep to crawl
                  </p>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Max Pages
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={formData.maxPages}
                    onChange={(e) => setFormData({ ...formData, maxPages: parseInt(e.target.value) || 1 })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Maximum pages to scrape per site
                  </p>
                </div>
              </div>

              {/* Include Subdomains */}
              <div>
                <label className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.includeSubdomains}
                    onChange={(e) => setFormData({ ...formData, includeSubdomains: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300">Include subdomains</span>
                </label>
                <p className="ml-6 mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Scrape all subdomains (e.g., blog.example.com, docs.example.com)
                </p>
              </div>

              {/* Info Box */}
              <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-950/20">
                <div className="flex gap-3">
                  <Database className="mt-0.5 flex-shrink-0 text-blue-600 dark:text-blue-400" size={18} />
                  <div className="text-sm text-blue-900 dark:text-blue-300">
                    <p className="font-medium">How it works:</p>
                    <ul className="mt-2 list-inside list-disc space-y-1 text-blue-800 dark:text-blue-400">
                      <li>Websites will be scraped in parallel</li>
                      <li>Content is cleaned and chunked automatically</li>
                      <li>Vectors are stored in pgvector for AI search</li>
                      <li>Progress is tracked in real-time</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                disabled={isProcessing}
                className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]"
              >
                Cancel
              </button>
              <button
                onClick={startScraping}
                disabled={isProcessing || !formData.urls.some(url => url.trim() && isValidUrl(url.trim()))}
                className="flex-1 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {isProcessing ? 'Starting...' : 'Start Scraping'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}