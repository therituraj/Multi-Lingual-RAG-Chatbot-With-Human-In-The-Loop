import { useState } from "react";
import Breadcrumb from "../../Components/common/BreadCrumb";
export const ConsoleLogs = () => {
  const [selectedWorkspace, setSelectedWorkspace] = useState('1');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'success' | 'error' | 'warning'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const workspaces = [
    { id: '1', name: 'Customer Support', chatbot: 'SupportBot Alpha' },
    { id: '2', name: 'Sales Assistant', chatbot: 'SalesBot Pro' }
  ];

  const logs = [
    {
      id: '1',
      timestamp: '2024-11-19 14:32:45',
      type: 'success',
      userId: 'user_8x9k2m',
      message: 'Query processed successfully',
      query: 'What are your business hours?',
      response: 'Our business hours are Monday to Friday, 9 AM to 6 PM EST.',
      processingTime: '234ms',
      tokensUsed: 145
    },
    {
      id: '2',
      timestamp: '2024-11-19 14:31:12',
      type: 'error',
      userId: 'user_3p7n1q',
      message: 'Rate limit exceeded',
      query: 'How do I reset my password?',
      response: null,
      processingTime: '12ms',
      tokensUsed: 0
    },
    {
      id: '3',
      timestamp: '2024-11-19 14:29:58',
      type: 'success',
      userId: 'user_5m2k8t',
      message: 'Query processed successfully',
      query: 'Do you offer international shipping?',
      response: 'Yes, we ship to over 50 countries worldwide. Shipping costs vary by location.',
      processingTime: '189ms',
      tokensUsed: 132
    },
    {
      id: '4',
      timestamp: '2024-11-19 14:28:34',
      type: 'warning',
      userId: 'user_9w4r5p',
      message: 'Slow response detected',
      query: 'Can you help me with technical support?',
      response: 'I can help with basic troubleshooting. For complex technical issues, please contact our support team.',
      processingTime: '1823ms',
      tokensUsed: 178
    },
    {
      id: '5',
      timestamp: '2024-11-19 14:27:11',
      type: 'success',
      userId: 'user_2x8n6m',
      message: 'Query processed successfully',
      query: 'What payment methods do you accept?',
      response: 'We accept all major credit cards, PayPal, and bank transfers.',
      processingTime: '156ms',
      tokensUsed: 98
    },
    {
      id: '6',
      timestamp: '2024-11-19 14:25:47',
      type: 'error',
      userId: 'user_7k3p9w',
      message: 'Context retrieval failed',
      query: 'Tell me about your return policy',
      response: null,
      processingTime: '45ms',
      tokensUsed: 0
    },
    {
      id: '7',
      timestamp: '2024-11-19 14:24:22',
      type: 'success',
      userId: 'user_4m1n8q',
      message: 'Query processed successfully',
      query: 'How can I track my order?',
      response: 'You can track your order using the tracking number sent to your email or through your account dashboard.',
      processingTime: '201ms',
      tokensUsed: 156
    },
    {
      id: '8',
      timestamp: '2024-11-19 14:23:05',
      type: 'warning',
      userId: 'user_6p2k7m',
      message: 'High token usage detected',
      query: 'Can you explain all your product features in detail?',
      response: 'Our products include multiple features: automated workflows, real-time analytics, custom integrations...',
      processingTime: '445ms',
      tokensUsed: 892
    }
  ];

  const filteredLogs = logs.filter(log => {
    const matchesFilter = selectedFilter === 'all' || log.type === selectedFilter;
    const matchesSearch = searchQuery === '' || 
      log.query.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.userId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.message.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-50 dark:bg-green-500/10',
          text: 'text-green-700 dark:text-green-400',
          border: 'border-green-200 dark:border-green-900',
          icon: '✓'
        };
      case 'error':
        return {
          bg: 'bg-red-50 dark:bg-red-500/10',
          text: 'text-red-700 dark:text-red-400',
          border: 'border-red-200 dark:border-red-900',
          icon: '✕'
        };
      case 'warning':
        return {
          bg: 'bg-yellow-50 dark:bg-yellow-500/10',
          text: 'text-yellow-700 dark:text-yellow-400',
          border: 'border-yellow-200 dark:border-yellow-900',
          icon: '⚠'
        };
      default:
        return {
          bg: 'bg-gray-50 dark:bg-gray-800',
          text: 'text-gray-700 dark:text-gray-400',
          border: 'border-gray-200 dark:border-gray-800',
          icon: 'ℹ'
        };
    }
  };

  const stats = {
    total: logs.length,
    success: logs.filter(l => l.type === 'success').length,
    error: logs.filter(l => l.type === 'error').length,
    warning: logs.filter(l => l.type === 'warning').length,
    avgProcessingTime: Math.round(logs.reduce((acc, l) => acc + parseFloat(l.processingTime), 0) / logs.length),
    totalTokens: logs.reduce((acc, l) => acc + l.tokensUsed, 0)
  };

  return (
    <>
      <Breadcrumb pageTitle="Console Logs" pageDesc="view and analyze your chatbot console"/>
    <div className="flex justify-between gap-4 md:flex-row flex-col">


      {/* Main Console */}
      <div className="rounded-2xl md:w-full md:order-1 order-2 border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        {/* Filters and Controls */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedWorkspace}
              onChange={(e) => setSelectedWorkspace(e.target.value)}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
            >
              {workspaces.map(ws => (
                <option key={ws.id} value={ws.id}>{ws.name}</option>
              ))}
            </select>

            <div className="flex gap-2">
              <button
                onClick={() => setSelectedFilter('all')}
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  selectedFilter === 'all'
                    ? 'bg-gray-800 text-white dark:bg-white dark:text-gray-900'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                }`}
              >
                All ({stats.total})
              </button>
              <button
                onClick={() => setSelectedFilter('success')}
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  selectedFilter === 'success'
                    ? 'bg-green-600 text-white dark:bg-green-500'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                }`}
              >
                Success ({stats.success})
              </button>
              <button
                onClick={() => setSelectedFilter('error')}
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  selectedFilter === 'error'
                    ? 'bg-red-600 text-white dark:bg-red-500'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                }`}
              >
                Errors ({stats.error})
              </button>
              <button
                onClick={() => setSelectedFilter('warning')}
                className={`rounded-full px-4 py-2 text-sm font-medium ${
                  selectedFilter === 'warning'
                    ? 'bg-yellow-600 text-white dark:bg-yellow-500'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'
                }`}
              >
                Warnings ({stats.warning})
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 lg:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search logs..."
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 pl-10 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
              />
              <svg
                className="absolute left-3 top-2.5 h-5 w-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium ${
                autoRefresh
                  ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
                  : 'border-gray-300 bg-white text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400'
              }`}
            >
              <svg
                className={`h-4 w-4 ${autoRefresh ? 'animate-spin' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {autoRefresh ? 'Live' : 'Paused'}
            </button>
          </div>
        </div>

        {/* Logs List */}
        <div className="space-y-3">
          {filteredLogs.map((log) => {
            const styles = getTypeStyles(log.type);
            return (
              <div
                key={log.id}
                className={`rounded-xl border p-4 ${styles.border} ${styles.bg}`}
              >
                <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-6 w-6 items-center justify-center rounded-full text-sm font-bold ${styles.bg} ${styles.text}`}>
                      {styles.icon}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`text-sm font-semibold ${styles.text}`}>
                          {log.message}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {log.timestamp}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
                        <span className="font-mono">{log.userId}</span>
                        <span>•</span>
                        <span>{log.processingTime}</span>
                        <span>•</span>
                        <span>{log.tokensUsed} tokens</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="ml-9 space-y-2">
                  <div className="rounded-lg bg-white/60 p-3 dark:bg-gray-900/40">
                    <p className="mb-1 text-xs font-semibold text-gray-500 dark:text-gray-400">Query:</p>
                    <p className="text-sm text-gray-800 dark:text-white/90">{log.query}</p>
                  </div>

                  {log.response && (
                    <div className="rounded-lg bg-white/60 p-3 dark:bg-gray-900/40">
                      <p className="mb-1 text-xs font-semibold text-gray-500 dark:text-gray-400">Response:</p>
                      <p className="text-sm text-gray-800 dark:text-white/90">{log.response}</p>
                    </div>
                  )}

                  {!log.response && (
                    <div className="rounded-lg bg-white/60 p-3 dark:bg-gray-900/40">
                      <p className="text-sm italic text-gray-500 dark:text-gray-400">No response generated</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {filteredLogs.length === 0 && (
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-12 text-center dark:border-gray-800 dark:bg-gray-900/40">
              <p className="text-gray-500 dark:text-gray-400">No logs found matching your filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="mb-6 md:w-1/4 md:order-2 order-1 flex flex-col gap-4">
        <div className="rounded-2xl h-fit border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
          <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Total Requests</p>
          <p className="text-2xl font-semibold text-gray-800 dark:text-white/90">{stats.total}</p>
        </div>
        <div className="rounded-2xl h-fit border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
          <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Success Rate</p>
          <p className="text-2xl font-semibold text-green-600 dark:text-green-400">
            {Math.round((stats.success / stats.total) * 100)}%
          </p>
        </div>
        <div className="rounded-2xl h-fit border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
          <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Avg Processing</p>
          <p className="text-2xl font-semibold text-gray-800 dark:text-white/90">{stats.avgProcessingTime}ms</p>
        </div>
        <div className="rounded-2xl h-fit border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/[0.03]">
          <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Total Tokens</p>
          <p className="text-2xl font-semibold text-gray-800 dark:text-white/90">{stats.totalTokens.toLocaleString()}</p>
        </div>
      </div>
    </div>
    </>
  );
};
