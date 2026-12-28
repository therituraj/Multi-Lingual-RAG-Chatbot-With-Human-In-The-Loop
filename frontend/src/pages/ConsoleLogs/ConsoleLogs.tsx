import { useState, useEffect } from "react";
import Breadcrumb from "../../Components/common/BreadCrumb";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { format } from "date-fns";
import clsx from "clsx";

import { useAuthStore } from "../../store/authStore";

interface ChatLog {
  log_id: string;
  session_id: string;
  user_message: string;
  bot_response: string;
  similarity_score: number | null;
  passed_guardrails: boolean;
  escalated_to_human: boolean;
  created_at: string;
  response_time_ms: number | null;
}

interface LogsResponse {
  workspace_id: string;
  count: number;
  logs: ChatLog[];
}

export const ConsoleLogs = () => {
  const { workspaces, currentWorkspace, setCurrentWorkspace } = useAuthStore();
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>(currentWorkspace?.id || '');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'success' | 'escalated' | 'failed'>('all');

  // Sync state with store
  useEffect(() => {
    if (currentWorkspace?.id && !selectedWorkspace) {
      setSelectedWorkspace(currentWorkspace.id);
    }
  }, [currentWorkspace, selectedWorkspace]);

  // Update store when local selection changes
  const handleWorkspaceChange = (workspaceId: string) => {
    setSelectedWorkspace(workspaceId);
    const workspace = workspaces.find(w => w.id === workspaceId);
    if (workspace) {
      setCurrentWorkspace(workspace);
    }
  };

  // Fetch Logs
  const { data: logsData, refetch, isLoading } = useQuery({
    queryKey: ['chatLogs', selectedWorkspace],
    queryFn: async () => {
      if (!selectedWorkspace) return null;
      const token = localStorage.getItem('accessToken'); // Ensure correct token key
      // Fetch more logs to allow client-side filtering comfortably for now
      const response = await axios.get<LogsResponse>(`${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}/chatbot/logs?workspace_id=${selectedWorkspace}&limit=100`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    },
    enabled: !!selectedWorkspace,
    refetchInterval: autoRefresh ? 5000 : false, // Auto refresh every 5s if enabled
  });

  // Filter Logs
  const filteredLogs = logsData?.logs.filter(log => {
    // Search Filter
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      log.user_message.toLowerCase().includes(searchLower) ||
      (log.bot_response || '').toLowerCase().includes(searchLower) ||
      log.session_id.toLowerCase().includes(searchLower);

    if (!matchesSearch) return false;

    // Status Filter
    if (statusFilter === 'all') return true;
    if (statusFilter === 'escalated') return log.escalated_to_human;
    if (statusFilter === 'failed') return !log.passed_guardrails; // Or other failure criteria
    if (statusFilter === 'success') return !log.escalated_to_human && log.passed_guardrails;

    return true;
  }) || [];

  // Calculate Stats
  const stats = {
    total: logsData?.count || 0,
    success: logsData?.logs.filter(l => !l.escalated_to_human && l.passed_guardrails).length || 0,
    escalated: logsData?.logs.filter(l => l.escalated_to_human).length || 0,
    failed: logsData?.logs.filter(l => !l.passed_guardrails).length || 0,
    avgResponseTime: logsData?.logs.length
      ? Math.round(logsData.logs.reduce((acc, l) => acc + (l.response_time_ms || 0), 0) / logsData.logs.length)
      : 0
  };

  const getStatusBadge = (log: ChatLog) => {
    if (!log.passed_guardrails) {
      return {
        label: 'Guardrail Failed',
        className: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400 border-red-200 dark:border-red-900',
        icon: '✕'
      };
    }
    if (log.escalated_to_human) {
      return {
        label: 'Escalated',
        className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400 border-yellow-200 dark:border-yellow-900',
        icon: '⚠'
      };
    }
    return {
      label: 'Success',
      className: 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400 border-green-200 dark:border-green-900',
      icon: '✓'
    };
  };

  return (
    <div className="min-h-screen pb-8">
      <Breadcrumb pageTitle="Console Logs" pageDesc="Monitor real-time chatbot interactions and performance" />

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">

        {/* Main Content */}
        <div className="flex-1 order-2 lg:order-1">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-gray-900/50 shadow-sm">

            {/* Toolbar */}
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              {/* Workspace Selector & Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={selectedWorkspace}
                  onChange={(e) => handleWorkspaceChange(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-2 text-sm font-medium text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                >
                  <option value="" disabled>Select Workspace</option>
                  {workspaces?.map(ws => (
                    <option key={ws.id} value={ws.id}>{ws.name}</option>
                  ))}
                </select>

                <div className="h-8 w-px bg-gray-200 dark:bg-gray-700 hidden sm:block"></div>

                <div className="flex gap-1 p-1 bg-gray-100 dark:bg-gray-800/80 rounded-lg">
                  {(['all', 'success', 'escalated', 'failed'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setStatusFilter(filter)}
                      className={clsx(
                        "px-3 py-1.5 text-xs font-semibold rounded-md transition-all",
                        statusFilter === filter
                          ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm"
                          : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                      )}
                    >
                      {filter.charAt(0).toUpperCase() + filter.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search & Refresh */}
              <div className="flex items-center gap-3">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search logs..."
                    className="w-full sm:w-64 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-2 pl-9 text-sm text-gray-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                  />
                  <svg className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>

                <button
                  onClick={() => {
                    setAutoRefresh(!autoRefresh);
                    if (!autoRefresh) refetch();
                  }}
                  className={clsx(
                    "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                    autoRefresh
                      ? "border-green-200 bg-green-50 text-green-700 dark:border-green-900/30 dark:bg-green-500/10 dark:text-green-400"
                      : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                  )}
                >
                  <span className={clsx("relative flex h-2 w-2", autoRefresh && "animate-pulse")}>
                    <span className={clsx("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", autoRefresh ? "bg-green-500" : "hidden")}></span>
                    <span className={clsx("relative inline-flex rounded-full h-2 w-2", autoRefresh ? "bg-green-500" : "bg-gray-400")}></span>
                  </span>
                  {autoRefresh ? 'Live' : 'Paused'}
                </button>
              </div>
            </div>

            {/* Logs Timeline */}
            <div className="relative border-l-2 border-gray-100 dark:border-gray-800 ml-3 space-y-8 pl-6">
              {isLoading ? (
                <div className="py-12 text-center text-sm text-gray-500">Loading logs...</div>
              ) : filteredLogs.length === 0 ? (
                <div className="py-12 text-center text-sm text-gray-500">No logs found matching your criteria</div>
              ) : (
                filteredLogs.map((log) => {
                  const status = getStatusBadge(log);
                  return (
                    <div key={log.log_id} className="relative">
                      {/* Timeline Dot */}
                      <span className={clsx(
                        "absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full bg-white ring-4 ring-white dark:bg-gray-900 dark:ring-[#0a0a0a]",
                        status.className.replace('bg-', 'text-') // simple hack to use text color for dot
                      )}>
                        <span className={clsx("h-2 w-2 rounded-full", status.className.split(' ')[1].replace('text-', 'bg-'))}></span>
                      </span>

                      <div className="group rounded-xl border border-gray-200 bg-white p-4 transition-all hover:shadow-md dark:border-gray-800 dark:bg-gray-900 dark:hover:border-gray-700">
                        {/* Header */}
                        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className={clsx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", status.className)}>
                              {status.icon} {status.label}
                            </span>
                            <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
                              {log.session_id.slice(0, 8)}...
                            </span>
                          </div>
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            {format(new Date(log.created_at), 'MMM d, HH:mm:ss')}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="space-y-3">
                          {/* User Message */}
                          <div className="flex gap-3">
                            <div className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                            </div>
                            <div className="flex-1 rounded-lg bg-gray-50 p-3 text-sm text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
                              {log.user_message}
                            </div>
                          </div>

                          {/* Bot Response */}
                          <div className="flex gap-3">
                            <div className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400">
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                              </svg>
                            </div>
                            <div className={clsx(
                              "flex-1 rounded-lg border border-transparent p-3 text-sm",
                              status.label === 'Guardrail Failed'
                                ? "bg-red-50 text-red-700 dark:bg-red-900/10 dark:text-red-300 dark:border-red-900/30"
                                : "bg-purple-50 text-gray-700 dark:bg-purple-900/10 dark:text-gray-300 dark:border-purple-900/20"
                            )}>
                              {log.bot_response || <span className="italic opacity-50">No response</span>}
                            </div>
                          </div>
                        </div>

                        {/* Footer Metrics */}
                        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                          <div className="flex gap-4">
                            {log.response_time_ms && (
                              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {Math.round(log.response_time_ms)}ms
                              </div>
                            )}
                            {log.similarity_score !== null && (
                              <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                {(log.similarity_score * 100).toFixed(0)}% Match
                              </div>
                            )}
                          </div>
                          <button className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                            View Details →
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Stats Sidebar */}
        <div className="lg:w-80 order-1 lg:order-2 space-y-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900/50">
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4">Overview</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/50">
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Chats</p>
                <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              </div>
              <div className="rounded-xl bg-green-50 p-3 dark:bg-green-900/10">
                <p className="text-xs text-green-600 dark:text-green-400">Success Rate</p>
                <p className="mt-1 text-2xl font-bold text-green-700 dark:text-green-400">
                  {stats.total > 0 ? Math.round((stats.success / stats.total) * 100) : 0}%
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-yellow-400"></span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Escalated</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">{stats.escalated}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-400"></span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Success</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">{stats.success}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-red-400"></span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Failed</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">{stats.failed}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-blue-400"></span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">Avg Time</span>
                </div>
                <span className="font-semibold text-gray-900 dark:text-white">{stats.avgResponseTime}ms</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
