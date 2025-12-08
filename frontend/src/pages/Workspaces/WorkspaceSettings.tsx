import React, { useState } from 'react';
import {
  FiTrash2 as Trash2,
  FiPlus as Plus,
  FiEdit2 as Edit2,
  FiCpu as Bot
} from "react-icons/fi";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Breadcrumb from '../../Components/common/BreadCrumb';
import { 
  getWorkspaces, 
  createWorkspace, 
  deleteSingleWorkspace 
} from './../../api/workspace/workspace'

// Types
interface Workspace {
  id: string;
  name: string;
  avatar: string;
  user_id: string;
}

interface WorkspaceFormData {
  name: string;
}

export const WorkspaceSettings = () => {
  const queryClient = useQueryClient();
  
  // Fetch workspaces
  const { data: workspaces = [], isLoading, isError } = useQuery({
    queryKey: ['workspaces'],
    queryFn: getWorkspaces
  });

  const [showModal, setShowModal] = useState(false);
  const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null);
  const [formData, setFormData] = useState<WorkspaceFormData>({
    name: ''
  });

  // Create workspace mutation
  const createMutation = useMutation({
    mutationFn: createWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      setShowModal(false);
      setFormData({ name: '' });
    },
    onError: (error) => {
      console.error('Error creating workspace:', error);
      alert('Failed to create workspace. Please try again.');
    }
  });

  // Delete workspace mutation
  const deleteMutation = useMutation({
    mutationFn: deleteSingleWorkspace,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
    },
    onError: (error) => {
      console.error('Error deleting workspace:', error);
      alert('Failed to delete workspace. Please try again.');
    }
  });

  const handleAdd = () => {
    setEditingWorkspace(null);
    setFormData({ name: '' });
    setShowModal(true);
  };

  const handleEdit = (workspace: Workspace) => {
    setEditingWorkspace(workspace);
    setFormData({
      name: workspace.name
    });
    setShowModal(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert('Please enter a workspace name');
      return;
    }

    if (editingWorkspace) {
      // Note: You'll need to add an update endpoint in your API
      alert('Update functionality needs an API endpoint');
    } else {
      createMutation.mutate({ name: formData.name });
    }
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this workspace?')) {
      deleteMutation.mutate(id);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="">
        <Breadcrumb pageTitle='Workspace Settings' pageDesc='manage your workspaces and associated chatbots'/>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500 dark:text-gray-400">Loading workspaces...</div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (isError) {
    console.log(isError)
    return (
      <div className="">
        <Breadcrumb pageTitle='Workspace Settings' pageDesc='manage your workspaces and associated chatbots'/>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center justify-center py-12">
            <div className="text-red-500">Failed to load workspaces. Please try again.</div>
          </div>
        </div>
      </div>
    );
  }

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
            disabled={createMutation.isPending}
            className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-800 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
          >
            <Plus size={18} />
            Add Workspace
          </button>
        </div>

        {/* Workspaces List */}
        {workspaces.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 p-12 text-center dark:border-gray-800">
            <Bot size={48} className="mx-auto mb-4 text-gray-400" />
            <h3 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
              No workspaces yet
            </h3>
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              Get started by creating your first workspace
            </p>
            <button
              onClick={handleAdd}
              className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Create Workspace
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {workspaces.map((workspace) => (
              <div
                key={workspace.id}
                className="rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex-1">
                    <div className="mb-3 flex items-center gap-3">
                      {workspace.avatar && (
                          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-brand-500 text-xs font-semibold text-white">
                          {workspace.avatar}
                        </div>
                        // <img 
                        //   src={workspace.avatar} 
                        //   alt={workspace.name}
                        //   className="h-10 w-10 rounded-lg object-cover"
                        // />
                      )}
                      <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                        {workspace.name}
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                          Workspace ID
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {workspace.id}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                          Owner ID
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {workspace.user_id}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleEdit(workspace)}
                      className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                    >
                      <Edit2 size={16} />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(workspace.id)}
                      disabled={deleteMutation.isPending}
                      className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:border-red-900 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/30"
                    >
                      <Trash2 size={16} />
                      {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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
                  onChange={(e) => setFormData({ name: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  placeholder="Enter workspace name"
                  autoFocus
                />
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setShowModal(false)}
                disabled={createMutation.isPending}
                className="flex-1 rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={createMutation.isPending}
                className="flex-1 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {createMutation.isPending 
                  ? 'Creating...' 
                  : editingWorkspace 
                    ? 'Update' 
                    : 'Create'
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};