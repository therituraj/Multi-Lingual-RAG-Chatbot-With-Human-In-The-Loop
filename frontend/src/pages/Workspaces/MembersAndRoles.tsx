import { useState } from 'react';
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

interface Member {
  id: string;
  name: string;
  email: string;
  role: 'document_uploader' | 'query_resolver';
  status: 'active' | 'pending';
  invitedAt: string;
  accessLink?: string;
}

export const MembersAndRoles = () => {
  const [members, setMembers] = useState<Member[]>([
    {
      id: '1',
      name: 'John Smith',
      email: 'john.smith@example.com',
      role: 'document_uploader',
      status: 'active',
      invitedAt: '2024-01-10',
      accessLink: 'https://app.example.com/access/abc123'
    },
    {
      id: '2',
      name: 'Sarah Johnson',
      email: 'sarah.j@example.com',
      role: 'query_resolver',
      status: 'active',
      invitedAt: '2024-01-15',
      accessLink: 'https://app.example.com/access/def456'
    },
    {
      id: '3',
      name: 'Mike Davis',
      email: 'mike.davis@example.com',
      role: 'document_uploader',
      status: 'pending',
      invitedAt: '2024-02-01',
      accessLink: 'https://app.example.com/access/ghi789'
    }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'document_uploader' as 'document_uploader' | 'query_resolver'
  });

  const handleInvite = () => {
    const newMember: Member = {
      id: Date.now().toString(),
      ...formData,
      status: 'pending',
      invitedAt: new Date().toISOString().split('T')[0],
      accessLink: `https://app.example.com/access/${Math.random().toString(36).substr(2, 9)}`
    };
    setMembers([...members, newMember]);
    setShowModal(false);
    setFormData({ name: '', email: '', role: 'document_uploader' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to remove this member?')) {
      setMembers(members.filter(m => m.id !== id));
    }
  };

  const copyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    alert('Access link copied to clipboard!');
  };

  const getRoleBadge = (role: string) => {
    if (role === 'document_uploader') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
          <Upload size={12} />
          Document Uploader
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-700 dark:bg-purple-500/10 dark:text-purple-400">
        <MessageSquare size={12} />
        Query Resolver
      </span>
    );
  };

  return (
    <div className="">
      <Breadcrumb pageTitle='Member Roles' pageDesc='manage your member roles and reponsibility'/>

      {/* Info Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-blue-50 dark:bg-blue-500/10">
              <Upload className="text-blue-600 dark:text-blue-400" size={24} />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">Document Uploader</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">Can upload & delete own documents</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Users with this role can access the platform via a unique link to upload and manage their own documents for chatbot training.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-md bg-purple-50 dark:bg-purple-500/10">
              <MessageSquare className="text-purple-600 dark:text-purple-400" size={24} />
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">Query Resolver</h4>
              <p className="text-sm text-gray-500 dark:text-gray-400">Can view & respond to queries</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Users receive messages with user IDs to answer queries. End users can view responses via their ID without privacy leaks.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-5 flex items-center justify-between lg:mb-7">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Team Members
          </h3>
          <button
            onClick={() => setShowModal(true)}
            className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
          >
            <Users size={18} />
            Invite Member
          </button>
        </div>

        {/* Members List */}
        <div className="space-y-4">
          {members.map((member) => (
            <div
              key={member.id}
              className="rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                      {member.name}
                    </h4>
                    {getRoleBadge(member.role)}
                    <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ${
                      member.status === 'active'
                        ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400'
                        : 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400'
                    }`}>
                      {member.status === 'active' ? 'Active' : 'Pending'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                        Email Address
                      </p>
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                        {member.email}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                        Invited On
                      </p>
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                        {new Date(member.invitedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div>
                      <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">
                        Access Link
                      </p>
                      <button
                        onClick={() => copyLink(member.accessLink!)}
                        className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        Copy Link
                      </button>
                    </div>
                  </div>

                  {member.role === 'document_uploader' && (
                    <div className="mt-4 rounded-lg bg-blue-50 p-3 dark:bg-blue-500/10">
                      <p className="text-xs text-blue-800 dark:text-blue-300">
                        <strong>Permissions:</strong> Upload documents, view own uploads, delete own documents
                      </p>
                    </div>
                  )}

                  {member.role === 'query_resolver' && (
                    <div className="mt-4 rounded-lg bg-purple-50 p-3 dark:bg-purple-500/10">
                      <p className="text-xs text-purple-800 dark:text-purple-300">
                        <strong>Permissions:</strong> View incoming queries with user IDs, respond to queries, no access to user personal data
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleDelete(member.id)}
                    className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md border border-red-300 bg-white px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Invite Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
              Invite New Member
            </h3>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Full Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Email Address
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Role
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
                >
                  <option value="document_uploader">Document Uploader</option>
                  <option value="query_resolver">Query Resolver</option>
                </select>
              </div>

              <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/50">
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {formData.role === 'document_uploader' 
                    ? 'This user will receive a unique access link to upload and manage their own documents.'
                    : 'This user will receive messages with user IDs to answer queries without accessing personal data.'
                  }
                </p>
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
                onClick={handleInvite}
                className="flex-1 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                Send Invite
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};