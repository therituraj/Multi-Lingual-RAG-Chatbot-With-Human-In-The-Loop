import React, { useState } from 'react';
import {
  FiTrash2 as Trash2,
  FiPlus as Plus,
  FiEdit2 as Edit2,
  FiMessageSquare as MessageSquare,
  FiUsers as Users,
  FiSettings as Settings,
  FiUpload as Upload,
  FiCpu as Bot
} from "react-icons/fi";
import Breadcrumb from '../../Components/common/BreadCrumb';

// Types
interface Workspace {
  id: string;
  name: string;
  description: string;
  chatbotName: string;
  isActive: boolean;
  createdAt: string;
}

interface Member {
  id: string;
  name: string;
  email: string;
  role: 'document_uploader' | 'query_resolver';
  status: 'active' | 'pending';
  invitedAt: string;
  accessLink?: string;
}

// Workspace Settings Component
export const WorkspaceSettings = () => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([
    {
      id: '1',
      name: 'Customer Support',
      description: 'Main customer support chatbot workspace',
      chatbotName: 'SupportBot Alpha',
      isActive: true,
      createdAt: '2024-01-15'
    },
    {
      id: '2',
      name: 'Sales Assistant',
      description: 'Sales inquiry and product information',
      chatbotName: 'SalesBot Pro',
      isActive: false,
      createdAt: '2024-02-20'
    }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    chatbotName: ''
  });

  const handleAdd = () => {
    setEditingWorkspace(null);
    setFormData({ name: '', description: '', chatbotName: '' });
    setShowModal(true);
  };

  const handleEdit = (workspace: Workspace) => {
    setEditingWorkspace(workspace);
    setFormData({
      name: workspace.name,
      description: workspace.description,
      chatbotName: workspace.chatbotName
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (editingWorkspace) {
      setWorkspaces(workspaces.map(w => 
        w.id === editingWorkspace.id 
          ? { ...w, ...formData }
          : w
      ));
    } else {
      const newWorkspace: Workspace = {
        id: Date.now().toString(),
        ...formData,
        isActive: false,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setWorkspaces([...workspaces, newWorkspace]);
    }
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this workspace?')) {
      setWorkspaces(workspaces.filter(w => w.id !== id));
    }
  };

  const handleSetActive = (id: string) => {
    setWorkspaces(workspaces.map(w => ({
      ...w,
      isActive: w.id === id
    })));
  };

  return (
    <div className="">
      <Breadcrumb pageTitle='Workspace Settings' pageDesc='manage your workspaces and associated chatbots'/>

      {/* Main Content */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-5 flex items-center justify-between lg:mb-7">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Manage Workspaces
          </h3>
          <button
            onClick={handleAdd}
            className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
          >
            <Plus size={18} />
            Add Workspace
          </button>
        </div>

        {/* Workspaces List */}
        <div className="space-y-4">
          {workspaces.map((workspace) => (
            <div
              key={workspace.id}
              className="rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1">
                  <div className="mb-3 flex items-center gap-3">
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                      {workspace.name}
                    </h4>
                    {workspace.isActive && (
                      <span className="inline-flex items-center rounded-md bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700 dark:bg-green-500/10 dark:text-green-400">
                        Active
                      </span>
                    )}
                  </div>
                  
                  <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                    {workspace.description}
                  </p>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                        Associated Chatbot
                      </p>
                      <div className="flex items-center gap-2">
                        <Bot size={16} className="text-gray-500 dark:text-gray-400" />
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {workspace.chatbotName}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                        Created On
                      </p>
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                        {new Date(workspace.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!workspace.isActive && (
                    <button
                      onClick={() => handleSetActive(workspace.id)}
                      className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                    >
                      Set Active
                    </button>
                  )}
                  <button
                    onClick={() => handleEdit(workspace)}
                    className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                  >
                    <Edit2 size={16} />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(workspace.id)}
                    className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
              {editingWorkspace ? 'Edit Workspace' : 'Add New Workspace'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Workspace Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  placeholder="Enter workspace name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  placeholder="Enter description"
                  rows={3}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Chatbot Name
                </label>
                <input
                  type="text"
                  value={formData.chatbotName}
                  onChange={(e) => setFormData({ ...formData, chatbotName: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  placeholder="Enter chatbot name"
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {editingWorkspace ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};