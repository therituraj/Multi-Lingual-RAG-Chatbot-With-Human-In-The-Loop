import React, { useState, useRef, useEffect } from 'react';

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
import Breadcrumb from '../../Components/common/BreadCrumb';


interface Organization {
  id: string;
  name: string;
  avatar: string;
}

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

// Knowledge Base Page Component
export const KnowledgeBase: React.FC = () => {
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('auto');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const languages = [
    { code: 'auto', name: 'Auto-detect' },
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'ar', name: 'Arabic' },
    { code: 'hi', name: 'Hindi' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' },
    { code: 'it', name: 'Italian' }
  ];

  const categories = [
    'Technical Documentation',
    'User Guides',
    'Legal Documents',
    'Marketing Materials',
    'Research Papers',
    'Training Materials',
    'Other'
  ];

  useEffect(() => {
    const storedOrgId = localStorage.getItem('selectedOrganization');
    if (storedOrgId) {
      setSelectedOrg({
        id: storedOrgId,
        name: 'Selected Organization',
        avatar: 'SO'
      });
    }
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setUploadedFiles(prev => [...prev, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleUpload = async () => {
    if (uploadedFiles.length === 0) return;
    
    setIsProcessing(true);
    // Simulate upload
    setTimeout(() => {
      setIsProcessing(false);
      setUploadedFiles([]);
      setTags([]);
      alert('Documents uploaded successfully!');
    }, 2000);
  };

  return (
    <div className="">
      
    <Breadcrumb pageTitle='Knowlege Base' pageDesc='Manage your chatbots Knowldge'/>
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Upload Documents</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Add documents to your organization's knowledge base for multilingual RAG processing
            </p>
          </div>
          <Globe className="h-8 w-8 text-brand-500" />
        </div>

        {/* Language Selection */}
        <div className="mb-6 rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
          <div className="mb-4 flex items-center gap-2">
            <Languages className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            <h4 className="font-semibold text-gray-800 dark:text-white/90">Language Settings</h4>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Document Language
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Category
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="mb-6 rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
          <h4 className="mb-4 font-semibold text-gray-800 dark:text-white/90">Tags</h4>
          <div className="flex flex-wrap gap-2 mb-3">
            {tags.map(tag => (
              <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-sm text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
                {tag}
                <button onClick={() => removeTag(tag)} className="hover:text-brand-900 dark:hover:text-brand-300">
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addTag()}
              placeholder="Add tags (press Enter)"
              className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
            />
            <button
              onClick={addTag}
              className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
            >
              Add
            </button>
          </div>
        </div>

        {/* Upload Area */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`mb-6 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
            isDragging
              ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
              : 'border-gray-300 dark:border-gray-700'
          }`}
        >
          <Upload className="mx-auto mb-4 h-12 w-12 text-gray-400 dark:text-gray-500" />
          <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
            Drop files here or click to upload
          </h4>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            Supports PDF, DOC, DOCX, TXT, and more
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600"
          >
            <Upload className="h-4 w-4" />
            Select Files
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,.doc,.docx,.txt,.csv,.xls,.xlsx"
          />
        </div>

        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className="mb-6 rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
            <h4 className="mb-4 font-semibold text-gray-800 dark:text-white/90">
              Selected Files ({uploadedFiles.length})
            </h4>
            <div className="space-y-2">
              {uploadedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-brand-50 p-2 dark:bg-brand-500/10">
                      {getFileIcon(file.type)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90">{file.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFile(index)}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Button */}
        <div className="flex justify-end gap-3">
          <button
            onClick={() => {
              setUploadedFiles([]);
              setTags([]);
              setSelectedCategory('');
            }}
            className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={uploadedFiles.length === 0 || isProcessing}
            className="rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'Processing...' : `Upload ${uploadedFiles.length} Document${uploadedFiles.length !== 1 ? 's' : ''}`}
          </button>
        </div>
      </div>
    </div>
  );
};