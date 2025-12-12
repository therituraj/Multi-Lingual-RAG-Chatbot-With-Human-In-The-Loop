import React, { useState, useMemo } from 'react';
import Breadcrumb from '../../Components/common/BreadCrumb';
import {
  FiTrash2 as Trash2,
  FiPlus as Plus,
  FiEdit2 as Edit2,
  FiSearch as Search,
  FiX as X,
  FiChevronDown as ChevronDown,
  FiChevronUp as ChevronUp,
  FiEye as Eye,
  FiEyeOff as EyeOff,
  FiHelpCircle as HelpCircle,
  FiCalendar as Calendar,
  FiTag as Tag
} from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/authStore';
import {
  getFAQs,
  createFAQ,
  updateFAQ,
  deleteFAQ,
  toggleFAQPublish
} from './../../api/faqs/faqs';

// Types
interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  isPublished: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  workspace_id: string;
}

interface FAQFormData {
  question: string;
  answer: string;
  category: string;
  isPublished: boolean;
}

export default function FAQS() {
  const queryClient = useQueryClient();
  const { currentWorkspace } = useAuthStore();
  const currentWorkspaceId = currentWorkspace?.id || '';
  console.log(currentWorkspaceId)
  const { data: faqs = [], isLoading, isError } = useQuery({
    queryKey: ['faqs', currentWorkspaceId],
    queryFn: () => getFAQs(currentWorkspaceId),
    enabled: !!currentWorkspaceId
  });

  const [showModal, setShowModal] = useState(false);
  const [editingFAQ, setEditingFAQ] = useState<FAQ | null>(null);
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'views' | 'alphabetical'>('recent');
  const [formData, setFormData] = useState<FAQFormData>({
    question: '',
    answer: '',
    category: '',
    isPublished: true
  });

  const categories = ['Account', 'Billing', 'Technical', 'General', 'Support', 'Other'];

  // Create FAQ mutation
  const createMutation = useMutation({
    mutationFn: createFAQ,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs', currentWorkspaceId] });
      setShowModal(false);
      setFormData({ question: '', answer: '', category: '', isPublished: true });
    },
    onError: (error) => {
      console.error('Error creating FAQ:', error);
      alert('Failed to create FAQ. Please try again.');
    }
  });

  // Update FAQ mutation
  const updateMutation = useMutation({
    mutationFn: updateFAQ,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs', currentWorkspaceId] });
      setShowModal(false);
      setEditingFAQ(null);
    },
    onError: (error) => {
      console.error('Error updating FAQ:', error);
      alert('Failed to update FAQ. Please try again.');
    }
  });

  // Delete FAQ mutation
  const deleteMutation = useMutation({
    mutationFn: deleteFAQ,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['faqs', currentWorkspaceId] });
    },
    onError: (error) => {
      console.error('Error deleting FAQ:', error);
      alert('Failed to delete FAQ. Please try again.');
    }
  });

  // Toggle publish mutation
  const togglePublishMutation = useMutation({
    mutationFn: toggleFAQPublish,
    onSuccess: () => {
      console.log("toogle get hit")
      queryClient.invalidateQueries({ queryKey: ['faqs', currentWorkspaceId] });
    },
    onError: (error) => {
      console.error('Error toggling publish status:', error);
      alert('Failed to update publish status. Please try again.');
    }
  });

  // Filtered and sorted FAQs
  const filteredFAQs = useMemo(() => {
    let filtered = faqs.filter(faq => {
      const matchesSearch = 
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'recent') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      } else if (sortBy === 'views') {
        return b.views - a.views;
      } else {
        return a.question.localeCompare(b.question);
      }
    });

    return filtered;
  }, [faqs, searchQuery, selectedCategory, sortBy]);

  const handleAdd = () => {
    setEditingFAQ(null);
    setFormData({ question: '', answer: '', category: '', isPublished: true });
    setShowModal(true);
  };

  const handleEdit = (faq: FAQ) => {
    setEditingFAQ(faq);
    setFormData({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      isPublished: faq.isPublished
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.question || !formData.answer || !formData.category) {
      alert('Please fill in all fields');
      return;
    }

    if (editingFAQ) {
      updateMutation.mutate({
        id: editingFAQ.id,
        data: formData
      });
    } else {
      createMutation.mutate({
        ...formData,
        workspace_id: currentWorkspaceId
      });
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this FAQ?')) {
      deleteMutation.mutate(id);
    }
  };

  const togglePublish = (id: string) => {
    console.log(id)
    togglePublishMutation.mutate(id);
  };

  const stats = {
    total: faqs.length,
    published: faqs.filter(f => f.isPublished).length,
    draft: faqs.filter(f => !f.isPublished).length,
    totalViews: faqs.reduce((sum, f) => sum + f.views, 0)
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="">
        <Breadcrumb 
          pageTitle="FAQ Management" 
          pageDesc="Create, edit, and manage frequently asked questions"
        />
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500 dark:text-gray-400">Loading FAQs...</div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div className="">
        <Breadcrumb 
          pageTitle="FAQ Management" 
          pageDesc="Create, edit, and manage frequently asked questions"
        />
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <div className="flex items-center justify-center py-12">
            <div className="text-red-500">Failed to load FAQs. Please try again.</div>
          </div>
        </div>
      </div>
    );
  }

  // No workspace selected
  if (!currentWorkspaceId) {
    return (
      <div className="">
        <Breadcrumb 
          pageTitle="FAQ Management" 
          pageDesc="Create, edit, and manage frequently asked questions"
        />
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500 dark:text-gray-400">Please select a workspace first</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <div className="">
        <Breadcrumb 
          pageTitle="FAQ Management" 
          pageDesc="Create, edit, and manage frequently asked questions"
        />
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
          <div className="mb-6 space-y-4">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                All FAQs
              </h3>
              <button
                onClick={handleAdd}
                disabled={createMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm disabled:opacity-50"
              >
                <Plus size={18} />
                Add New FAQ
              </button>
            </div>
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search FAQs..."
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
              <div className="flex gap-3">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                >
                  <option value="all">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                >
                  <option value="recent">Most Recent</option>
                  <option value="views">Most Viewed</option>
                  <option value="alphabetical">A-Z</option>
                </select>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            {filteredFAQs.length === 0 ? (
              <div className="py-12 text-center">
                <HelpCircle className="mx-auto mb-3 text-gray-300 dark:text-gray-700" size={48} />
                <p className="text-gray-500 dark:text-gray-400">
                  {searchQuery ? 'No FAQs found matching your search' : 'No FAQs yet. Create your first one!'}
                </p>
              </div>
            ) : (
              filteredFAQs.map((faq) => (
                <div
                  key={faq.id}
                  className="group rounded-xl border border-gray-200 bg-white transition-all hover:shadow-md dark:border-gray-800 dark:bg-gray-900/50"
                >
                  <div className="p-4 lg:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex-1">
                        <div className="mb-3 flex items-start gap-3">
                          <button
                            onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                            className="mt-1 text-gray-400 transition-transform hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            {expandedFAQ === faq.id ? (
                              <ChevronUp size={20} />
                            ) : (
                              <ChevronDown size={20} />
                            )}
                          </button>
                          <div className="flex-1">
                            <h4 className="mb-2 text-base font-semibold text-gray-800 dark:text-white/90">
                              {faq.question}
                            </h4>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                                <Tag size={12} />
                                {faq.category}
                              </span>

                              <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${
                                faq.isPublished 
                                  ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400'
                                  : 'bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400'
                              }`}>
                                {faq.isPublished ? <Eye size={12} /> : <EyeOff size={12} />}
                                {faq.isPublished ? 'Published' : 'Draft'}
                              </span>

                              <span className="inline-flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                                <Eye size={12} />
                                {faq.views} views
                              </span>
                            </div>
                          </div>
                        </div>
                        {expandedFAQ === faq.id && (
                          <div className="ml-8 mt-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800/50">
                            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                              {faq.answer}
                            </p>
                            <div className="mt-3 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <Calendar size={12} />
                                Updated: {new Date(faq.updatedAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2 lg:ml-4">
                        <button
                          onClick={() => togglePublish(faq.id)}
                          disabled={togglePublishMutation.isPending}
                          className={`shadow-theme-xs flex items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
                            faq.isPublished
                              ? 'border-orange-300 bg-white text-orange-600 hover:bg-orange-50 dark:border-orange-900 dark:bg-orange-950/20 dark:text-orange-400 dark:hover:bg-orange-950/30'
                              : 'border-green-300 bg-white text-green-600 hover:bg-green-50 dark:border-green-900 dark:bg-green-950/20 dark:text-green-400 dark:hover:bg-green-950/30'
                          }`}
                        >
                          {faq.isPublished ? <EyeOff size={16} /> : <Eye size={16} />}
                          {faq.isPublished ? "Unpublish"  : "Publish"}
                        </button>
                        <button
                          onClick={() => handleEdit(faq)}
                          className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                        >
                          <Edit2 size={16} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(faq.id)}
                          disabled={deleteMutation.isPending}
                          className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-red-300 bg-white px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:border-red-900 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/30"
                        >
                          <Trash2 size={16} />
                          {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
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
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
              {editingFAQ ? 'Edit FAQ' : 'Add New FAQ'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Question
                </label>
                <input
                  type="text"
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  placeholder="Enter the question"
                  autoFocus
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Answer
                </label>
                <textarea
                  value={formData.answer}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  placeholder="Enter the answer"
                  rows={5}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Status
                  </label>
                  <div className="flex h-[42px] items-center">
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.isPublished}
                        onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">Publish immediately</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="flex-1 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? editingFAQ ? 'Updating...' : 'Creating...'
                  : editingFAQ ? 'Update FAQ' : 'Create FAQ'
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}