import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Breadcrumb from '../../Components/common/BreadCrumb';
import { useAuthStore } from '../../store/authStore';
import axios from 'axios';

// Types
interface UIConfig {
  headerColor: string;
  buttonColor: string;
  fontFamily: string;
  borderRadius: string;
  position: 'bottom-right' | 'bottom-left';
  botName: string;
  welcomeMessage: string;
}

interface Widget {
  id: string;
  workspace_id: string;
  api_key: string;
  widget_name: string;
  ui_config: UIConfig;
  is_active: boolean;
  allowed_domains: string[] | null;
  total_conversations: string;
  total_messages: string;
  created_at: string;
  updated_at: string;
}

interface WidgetCreate {
  widget_name: string;
  ui_config?: UIConfig;
  allowed_domains?: string[];
}

// API Base URL
const API_BASE_URL = 'http://localhost:8000';

export const Integration = () => {
  const { currentWorkspace } = useAuthStore();
  const currentWorkspaceId = currentWorkspace?.id || '';
  const queryClient = useQueryClient();

  // State
  const [selectedMethod, setSelectedMethod] = useState('script');
  const [copied, setCopied] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedWidget, setSelectedWidget] = useState<Widget | null>(null);
  const [showEmbedCode, setShowEmbedCode] = useState(false);

  // Form state for creating widget
  const [widgetName, setWidgetName] = useState('');
  const [botName, setBotName] = useState('Chat Support');
  const [headerColor, setHeaderColor] = useState('#2563eb');
  const [buttonColor, setButtonColor] = useState('#2563eb');
  const [position, setPosition] = useState<'bottom-right' | 'bottom-left'>('bottom-right');
  const [welcomeMessage, setWelcomeMessage] = useState('👋 Hi! How can I help you today?');
  const [allowedDomains, setAllowedDomains] = useState('');

  // Fetch widgets
  const { data: widgets, isLoading, error } = useQuery<Widget[]>({
    queryKey: ['widgets', currentWorkspaceId],
    queryFn: async () => {
      const token = localStorage.getItem('accessToken');
      const response = await axios.get(
        `${API_BASE_URL}/api/widgets?workspace_id=${currentWorkspaceId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    },
    enabled: !!currentWorkspaceId
  });

  // Create widget mutation
  const createWidgetMutation = useMutation({
    mutationFn: async (data: WidgetCreate) => {
      const token = localStorage.getItem('accessToken');
      const response = await axios.post(
        `${API_BASE_URL}/api/widgets?workspace_id=${currentWorkspaceId}`,
        data,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['widgets', currentWorkspaceId] });
      setShowCreateModal(false);
      resetForm();
    }
  });

  // Delete widget mutation
  const deleteWidgetMutation = useMutation({
    mutationFn: async (widgetId: string) => {
      const token = localStorage.getItem('accessToken');
      await axios.delete(
        `${API_BASE_URL}/api/widgets/${widgetId}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['widgets', currentWorkspaceId] });
      setSelectedWidget(null);
      setShowEmbedCode(false);
    }
  });

  // Toggle active status mutation
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ widgetId, isActive }: { widgetId: string; isActive: boolean }) => {
      const token = localStorage.getItem('accessToken');
      const response = await axios.put(
        `${API_BASE_URL}/api/widgets/${widgetId}`,
        { is_active: !isActive },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['widgets', currentWorkspaceId] });
    }
  });

  // Reset form
  const resetForm = () => {
    setWidgetName('');
    setBotName('Chat Support');
    setHeaderColor('#2563eb');
    setButtonColor('#2563eb');
    setPosition('bottom-right');
    setWelcomeMessage('👋 Hi! How can I help you today?');
    setAllowedDomains('');
  };

  // Handle create widget
  const handleCreateWidget = () => {
    if (!widgetName.trim()) {
      alert('Please enter a widget name');
      return;
    }

    const domains = allowedDomains
      .split(',')
      .map(d => d.trim())
      .filter(d => d.length > 0);

    createWidgetMutation.mutate({
      widget_name: widgetName,
      ui_config: {
        headerColor,
        buttonColor,
        fontFamily: 'system-ui, -apple-system, sans-serif',
        borderRadius: '12px',
        position,
        botName,
        welcomeMessage
      },
      allowed_domains: domains.length > 0 ? domains : undefined
    });
  };

  // Generate embed code
  const getEmbedCode = (widget: Widget) => {
    const baseUrl = window.location.origin.replace(':5173', ':8000');
    return `<!-- Chatbot Widget - ${widget.widget_name} -->
<script>
  (function() {
    window.chatbotConfig = {
      apiKey: "${widget.api_key}",
      chatbotId: "${widget.id}",
      baseUrl: "${baseUrl}"
    };
    var script = document.createElement('script');
    script.src = "${baseUrl}/chatbot-widget.js";
    script.async = true;
    document.head.appendChild(script);
  })();
</script>`;
  };

  // Copy to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Breadcrumb pageTitle='Integration' pageDesc='Integrate chatbot into your website' />
      
      <div className="space-y-6">
        {/* Header with Create Button */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
              Chatbot Widgets
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Create and manage chatbot widgets for your websites
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            <svg className="fill-current" width="18" height="18" viewBox="0 0 24 24">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
            </svg>
            Create Widget
          </button>
        </div>

        {/* Widgets List */}
        {isLoading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 dark:border-gray-800 dark:bg-white/[0.03]">
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-900/20">
            <p className="text-sm text-red-600 dark:text-red-400">Error loading widgets</p>
          </div>
        ) : !widgets || widgets.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-white/[0.03]">
            <svg className="mx-auto mb-4 fill-current text-gray-400" width="48" height="48" viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
            </svg>
            <h3 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
              No widgets yet
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Create your first widget to start embedding chatbot on your website
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <svg className="fill-current" width="18" height="18" viewBox="0 0 24 24">
                <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
              </svg>
              Create First Widget
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {widgets.map((widget) => (
              <div
                key={widget.id}
                className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                        {widget.widget_name}
                      </h3>
                      <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                        widget.is_active
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                      }`}>
                        {widget.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Bot: {widget.ui_config.botName}
                    </p>
                  </div>
                  
                  {/* Toggle Active */}
                  <button
                    onClick={() => toggleActiveMutation.mutate({
                      widgetId: widget.id,
                      isActive: widget.is_active
                    })}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      widget.is_active ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                    }`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      widget.is_active ? 'translate-x-6' : 'translate-x-1'
                    }`} />
                  </button>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900/50">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Conversations</p>
                    <p className="text-lg font-semibold text-gray-800 dark:text-white/90">
                      {widget.total_conversations}
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900/50">
                    <p className="text-xs text-gray-500 dark:text-gray-400">Messages</p>
                    <p className="text-lg font-semibold text-gray-800 dark:text-white/90">
                      {widget.total_messages}
                    </p>
                  </div>
                </div>

                {/* Config Preview */}
                <div className="mb-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-500 dark:text-gray-400">Position:</span>
                    <span className="text-gray-700 dark:text-gray-300">{widget.ui_config.position}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-gray-500 dark:text-gray-400">Colors:</span>
                    <div className="flex items-center gap-1">
                      <span
                        className="h-4 w-4 rounded border border-gray-300 dark:border-gray-700"
                        style={{ backgroundColor: widget.ui_config.headerColor }}
                      />
                      <span
                        className="h-4 w-4 rounded border border-gray-300 dark:border-gray-700"
                        style={{ backgroundColor: widget.ui_config.buttonColor }}
                      />
                    </div>
                  </div>
                  {widget.allowed_domains && widget.allowed_domains.length > 0 && (
                    <div className="flex items-start gap-2 text-xs">
                      <span className="text-gray-500 dark:text-gray-400">Domains:</span>
                      <span className="text-gray-700 dark:text-gray-300">
                        {widget.allowed_domains.join(', ')}
                      </span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedWidget(widget);
                      setShowEmbedCode(true);
                    }}
                    className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Get Code
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this widget?')) {
                        deleteWidgetMutation.mutate(widget.id);
                      }
                    }}
                    className="rounded-lg border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Widget Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
              <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                  Create New Widget
                </h3>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                  className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <svg className="fill-current" width="20" height="20" viewBox="0 0 24 24">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* Widget Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Widget Name *
                  </label>
                  <input
                    type="text"
                    value={widgetName}
                    onChange={(e) => setWidgetName(e.target.value)}
                    placeholder="e.g., Main Website Chat"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  />
                </div>

                {/* Bot Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Bot Name
                  </label>
                  <input
                    type="text"
                    value={botName}
                    onChange={(e) => setBotName(e.target.value)}
                    placeholder="e.g., Support Assistant"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  />
                </div>

                {/* Welcome Message */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Welcome Message
                  </label>
                  <textarea
                    value={welcomeMessage}
                    onChange={(e) => setWelcomeMessage(e.target.value)}
                    rows={2}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  />
                </div>

                {/* Colors */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Header Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={headerColor}
                        onChange={(e) => setHeaderColor(e.target.value)}
                        className="h-10 w-14 rounded border border-gray-300 dark:border-gray-700"
                      />
                      <input
                        type="text"
                        value={headerColor}
                        onChange={(e) => setHeaderColor(e.target.value)}
                        className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Button Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={buttonColor}
                        onChange={(e) => setButtonColor(e.target.value)}
                        className="h-10 w-14 rounded border border-gray-300 dark:border-gray-700"
                      />
                      <input
                        type="text"
                        value={buttonColor}
                        onChange={(e) => setButtonColor(e.target.value)}
                        className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                      />
                    </div>
                  </div>
                </div>

                {/* Position */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Position
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setPosition('bottom-right')}
                      className={`rounded-lg border p-3 text-sm font-medium transition-all ${
                        position === 'bottom-right'
                          ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                          : 'border-gray-300 text-gray-700 hover:border-gray-400 dark:border-gray-700 dark:text-gray-300'
                      }`}
                    >
                      Bottom Right
                    </button>
                    <button
                      onClick={() => setPosition('bottom-left')}
                      className={`rounded-lg border p-3 text-sm font-medium transition-all ${
                        position === 'bottom-left'
                          ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                          : 'border-gray-300 text-gray-700 hover:border-gray-400 dark:border-gray-700 dark:text-gray-300'
                      }`}
                    >
                      Bottom Left
                    </button>
                  </div>
                </div>

                {/* Allowed Domains */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Allowed Domains (Optional)
                  </label>
                  <input
                    type="text"
                    value={allowedDomains}
                    onChange={(e) => setAllowedDomains(e.target.value)}
                    placeholder="example.com, www.example.com"
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Comma-separated list of domains where widget can be used
                  </p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowCreateModal(false);
                      resetForm();
                    }}
                    className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateWidget}
                    disabled={createWidgetMutation.isPending}
                    className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    {createWidgetMutation.isPending ? 'Creating...' : 'Create Widget'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Embed Code Modal */}
        {showEmbedCode && selectedWidget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
              <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                  Widget Integration Code
                </h3>
                <button
                  onClick={() => {
                    setShowEmbedCode(false);
                    setSelectedWidget(null);
                  }}
                  className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <svg className="fill-current" width="20" height="20" viewBox="0 0 24 24">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                  </svg>
                </button>
              </div>

              <div className="p-5 space-y-4">
                {/* Instructions */}
                <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-900/20">
                  <h4 className="mb-2 text-sm font-semibold text-blue-900 dark:text-blue-300">
                    📋 Integration Steps
                  </h4>
                  <ol className="space-y-1 text-sm text-blue-800 dark:text-blue-300">
                    <li>1. Copy the code snippet below</li>
                    <li>2. Paste it before the closing <code className="rounded bg-blue-100 px-1 dark:bg-blue-900/50">&lt;/body&gt;</code> tag of your website</li>
                    <li>3. The chatbot will appear on your website automatically</li>
                  </ol>
                </div>

                {/* Code Snippet */}
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/50">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Embed Code
                    </p>
                    <button
                      onClick={() => copyToClipboard(getEmbedCode(selectedWidget))}
                      className="flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
                    >
                      {copied ? (
                        <>
                          <svg className="fill-current text-green-600" width="14" height="14" viewBox="0 0 24 24">
                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                          </svg>
                          Copied!
                        </>
                      ) : (
                        <>
                          <svg className="fill-current" width="14" height="14" viewBox="0 0 24 24">
                            <path d="M16 1H4C2.9 1 2 1.9 2 3V17H4V3H16V1ZM19 5H8C6.9 5 6 5.9 6 7V21C6 22.1 6.9 23 8 23H19C20.1 23 21 22.1 21 21V7C21 5.9 20.1 5 19 5ZM19 21H8V7H19V21Z"/>
                          </svg>
                          Copy Code
                        </>
                      )}
                    </button>
                  

                                    </div>

                  {/* Code Box */}
                  <pre className="text-xs text-gray-800 dark:text-gray-300 overflow-x-auto whitespace-pre-wrap">
<code>{getEmbedCode(selectedWidget)}</code>
                  </pre>
                </div>

                {/* Widget Details */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-white/90">
                    Widget Details
                  </h4>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900/50">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">API Key</p>
                      <p className="text-xs font-mono text-gray-800 dark:text-white/90 break-all">
                        {selectedWidget.api_key}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-900/50">
                      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Widget ID</p>
                      <p className="text-xs font-mono text-gray-800 dark:text-white/90 break-all">
                        {selectedWidget.id}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Security Notice */}
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-900/20">
                  <h4 className="mb-2 text-sm font-semibold text-amber-900 dark:text-amber-300">
                    🔒 Security Note
                  </h4>
                  <p className="text-sm text-amber-800 dark:text-amber-300">
                    {selectedWidget.allowed_domains && selectedWidget.allowed_domains.length > 0
                      ? `This widget is restricted to: ${selectedWidget.allowed_domains.join(', ')}`
                      : 'This widget can be used on any domain. For security, configure allowed domains in widget settings.'}
                  </p>
                </div>

                {/* Test Widget */}
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/50">
                  <h4 className="mb-2 text-sm font-semibold text-gray-800 dark:text-white/90">
                    🧪 Test Widget
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Before deploying, test the widget to ensure it works correctly.
                  </p>

                  <a
                    href={`${window.location.origin}/test-widget.html?widget=${selectedWidget.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                  >
                    <svg className="fill-current" width="16" height="16" viewBox="0 0 24 24">
                      <path d="M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z"/>
                    </svg>
                    Open Test Page
                  </a>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => {
                    setShowEmbedCode(false);
                    setSelectedWidget(null);
                  }}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};
