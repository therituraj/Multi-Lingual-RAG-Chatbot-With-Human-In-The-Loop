import { useState } from "react";
import {
  FiUpload as Upload,
  FiFile as File,
  FiFolder as Folder,
  FiSearch as Search,
  FiFilter as Filter,
  FiX as X,
  FiCheck as Check,
  FiClock as Clock,
  FiAlertCircle as AlertCircle,
  FiFileText as FileText,
  FiImage as Image,
  FiCode as FileCode,
  FiArchive as Archive,
  FiChevronDown as ChevronDown,
  FiChevronRight as ChevronRight,
  FiMoreVertical as MoreVertical,
  FiDownload as Download,
  FiTrash2 as Trash2,
  FiEye as Eye,
  FiGlobe as Globe,
  FiGlobe as Languages // closest equivalent
} from "react-icons/fi";
import Breadcrumb from "../../Components/common/BreadCrumb";

// Type definitions
interface Document {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadDate: Date;
  status: 'processing' | 'completed' | 'failed';
  language: string;
  organizationId: string;
  category?: string;
  tags?: string[];
}

const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};
// Utility functions
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};


const getFileIcon = (type: string) => {
  if (type.includes('pdf')) return <FileText className="w-5 h-5" />;
  if (type.includes('image')) return <Image className="w-5 h-5" />;
  if (type.includes('code') || type.includes('text')) return <FileCode className="w-5 h-5" />;
  if (type.includes('zip') || type.includes('archive')) return <Archive className="w-5 h-5" />;
  return <File className="w-5 h-5" />;
};


export const Documents: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Technical Documentation.pdf',
      size: 2457600,
      type: 'application/pdf',
      uploadDate: new Date('2024-03-15'),
      status: 'completed',
      language: 'en',
      organizationId: '1',
      category: 'Technical Documentation',
      tags: ['api', 'reference']
    },
    {
      id: '2',
      name: 'User Guide ES.docx',
      size: 1536000,
      type: 'application/docx',
      uploadDate: new Date('2024-03-14'),
      status: 'completed',
      language: 'es',
      organizationId: '1',
      category: 'User Guides',
      tags: ['guide', 'spanish']
    },
    {
      id: '3',
      name: 'Legal Contract.pdf',
      size: 3072000,
      type: 'application/pdf',
      uploadDate: new Date('2024-03-13'),
      status: 'processing',
      language: 'en',
      organizationId: '1',
      category: 'Legal Documents',
      tags: ['contract', 'legal']
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterLanguage, setFilterLanguage] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [groupBy, setGroupBy] = useState<'none' | 'category' | 'language' | 'status'>('category');
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set(['all']));

  const toggleGroup = (group: string) => {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(group)) {
      newExpanded.delete(group);
    } else {
      newExpanded.add(group);
    }
    setExpandedGroups(newExpanded);
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = filterStatus === 'all' || doc.status === filterStatus;
    const matchesLanguage = filterLanguage === 'all' || doc.language === filterLanguage;
    return matchesSearch && matchesStatus && matchesLanguage;
  });

  const groupedDocuments = () => {
    if (groupBy === 'none') {
      return { 'All Documents': filteredDocuments };
    }

    const groups: { [key: string]: Document[] } = {};
    filteredDocuments.forEach(doc => {
      const key = groupBy === 'category' ? (doc.category || 'Uncategorized') :
                  groupBy === 'language' ? doc.language.toUpperCase() :
                  doc.status.charAt(0).toUpperCase() + doc.status.slice(1);
      if (!groups[key]) groups[key] = [];
      groups[key].push(doc);
    });
    return groups;
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      completed: 'bg-green-100 text-green-700 dark:bg-green-500/10 dark:text-green-400',
      processing: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400',
      failed: 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400'
    };
    const icons = {
      completed: <Check className="h-3 w-3" />,
      processing: <Clock className="h-3 w-3" />,
      failed: <AlertCircle className="h-3 w-3" />
    };
    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {icons[status as keyof typeof icons]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="">
      <Breadcrumb pageTitle="Documents" pageDesc="Mangange your documents"/>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Document Library</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {filteredDocuments.length} documents in your knowledge base
            </p>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search documents..."
                className="w-full rounded-lg border border-gray-300 bg-white pl-10 pr-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
              />
            </div>
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="processing">Processing</option>
            <option value="failed">Failed</option>
          </select>
          <select
            value={groupBy}
            onChange={(e) => setGroupBy(e.target.value as any)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
          >
            <option value="none">No Grouping</option>
            <option value="category">Group by Category</option>
            <option value="language">Group by Language</option>
            <option value="status">Group by Status</option>
          </select>
        </div>

        {/* Documents List */}
        <div className="space-y-6">
          {Object.entries(groupedDocuments()).map(([groupName, docs]) => (
            <div key={groupName} className="rounded-2xl border border-gray-200 dark:border-gray-800">
              <button
                onClick={() => toggleGroup(groupName)}
                className="flex w-full items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-white/[0.03]"
              >
                <div className="flex items-center gap-3">
                  {expandedGroups.has(groupName) ? (
                    <ChevronDown className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  )}
                  <Folder className="h-5 w-5 text-brand-500" />
                  <span className="font-semibold text-gray-800 dark:text-white/90">{groupName}</span>
                  <span className="rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                    {docs.length}
                  </span>
                </div>
              </button>

              {expandedGroups.has(groupName) && (
                <div className="border-t border-gray-200 p-4 dark:border-gray-700">
                  <div className="space-y-2">
                    {docs.map(doc => (
                      <div key={doc.id} className="flex items-center justify-between rounded-lg border border-gray-200 p-4 hover:border-brand-300 dark:border-gray-700 dark:hover:border-brand-800">
                        <div className="flex flex-1 items-center gap-4">
                          <div className="rounded-lg bg-brand-50 p-3 dark:bg-brand-500/10">
                            {getFileIcon(doc.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-gray-800 dark:text-white/90">{doc.name}</h4>
                              {getStatusBadge(doc.status)}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                              <span>{formatFileSize(doc.size)}</span>
                              <span>•</span>
                              <span>{formatDate(doc.uploadDate)}</span>
                              <span>•</span>
                              <span className="uppercase">{doc.language}</span>
                              {doc.tags && doc.tags.length > 0 && (
                                <>
                                  <span>•</span>
                                  <div className="flex gap-1">
                                    {doc.tags.map(tag => (
                                      <span key={tag} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs dark:bg-gray-800">
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200">
                            <Eye className="h-4 w-4" />
                          </button>
                          <button className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200">
                            <Download className="h-4 w-4" />
                          </button>
                          <button className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-red-600 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-red-400">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredDocuments.length === 0 && (
          <div className="rounded-2xl border border-gray-200 p-12 text-center dark:border-gray-800">
            <FileText className="mx-auto mb-4 h-12 w-12 text-gray-400" />
            <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">No documents found</h4>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </div>
    </div>
  );
};