// import React, { useState, useRef, useEffect } from 'react';

// import {
//   FiUpload as Upload,
//   FiFile as File,
//   FiFolder as Folder,
//   FiSearch as Search,
//   FiFilter as Filter,
//   FiX as X,
//   FiCheck as Check,
//   FiClock as Clock,
//   FiAlertCircle as AlertCircle,
//   FiFileText as FileText,
//   FiImage as Image,
//   FiCode as FileCode,
//   FiArchive as Archive,
//   FiChevronDown as ChevronDown,
//   FiChevronRight as ChevronRight,
//   FiMoreVertical as MoreVertical,
//   FiDownload as Download,
//   FiTrash2 as Trash2,
//   FiEye as Eye,
//   FiGlobe as Globe,
//   FiGlobe as Languages // closest equivalent
// } from "react-icons/fi";
// import Breadcrumb from '../../Components/common/BreadCrumb';


// interface Organization {
//   id: string;
//   name: string;
//   avatar: string;
// }

// // Utility functions
// const formatFileSize = (bytes: number): string => {
//   if (bytes === 0) return '0 Bytes';
//   const k = 1024;
//   const sizes = ['Bytes', 'KB', 'MB', 'GB'];
//   const i = Math.floor(Math.log(bytes) / Math.log(k));
//   return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
// };


// const getFileIcon = (type: string) => {
//   if (type.includes('pdf')) return <FileText className="w-5 h-5" />;
//   if (type.includes('image')) return <Image className="w-5 h-5" />;
//   if (type.includes('code') || type.includes('text')) return <FileCode className="w-5 h-5" />;
//   if (type.includes('zip') || type.includes('archive')) return <Archive className="w-5 h-5" />;
//   return <File className="w-5 h-5" />;
// };

// // Knowledge Base Page Component
// export const KnowledgeBase: React.FC = () => {
//   const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
//   const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
//   const [isDragging, setIsDragging] = useState(false);
//   const [tags, setTags] = useState<string[]>([]);
//   const [tagInput, setTagInput] = useState('');
//   const [isProcessing, setIsProcessing] = useState(false);
//   const fileInputRef = useRef<HTMLInputElement>(null);

//   useEffect(() => {
//     const workspaceId = localStorage.getItem('selectedWorkspaceId');
//     if (workspaceId) {
//       setSelectedOrg({
//         id: workspaceId,
//       });
//     }
//   }, []);

//   const handleDragOver = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragging(true);
//   };

//   const handleDragLeave = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragging(false);
//   };

//   const handleDrop = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragging(false);
//     const files = Array.from(e.dataTransfer.files);
//     setUploadedFiles(prev => [...prev, ...files]);
//   };

//   const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
//     if (e.target.files) {
//       const files = Array.from(e.target.files);
//       setUploadedFiles(prev => [...prev, ...files]);
//     }
//   };

//   const removeFile = (index: number) => {
//     setUploadedFiles(prev => prev.filter((_, i) => i !== index));
//   };

//   const addTag = () => {
//     if (tagInput.trim() && !tags.includes(tagInput.trim())) {
//       setTags([...tags, tagInput.trim()]);
//       setTagInput('');
//     }
//   };

//   const removeTag = (tag: string) => {
//     setTags(tags.filter(t => t !== tag));
//   };

//   const handleUpload = async () => {
//     if (uploadedFiles.length === 0) return;
    
//     setIsProcessing(true);
//     // Simulate upload
//     setTimeout(() => {
//       setIsProcessing(false);
//       setUploadedFiles([]);
//       setTags([]);
//       alert('Documents uploaded successfully!');
//     }, 2000);
//   };

//   return (
//     <div className="">
      
//     <Breadcrumb pageTitle='Knowlege Base' pageDesc='Manage your chatbots Knowldge'/>
//       <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
//         <div className="mb-6 flex items-center justify-between">
//           <div>
//             <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Upload Documents</h3>
//             <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
//               Add documents to your organization's knowledge base for multilingual RAG processing
//             </p>
//           </div>
//           <Globe className="h-8 w-8 text-brand-500" />
//         </div>

//         {/* Tags */}
//         <div className="mb-6 rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
//           <h4 className="mb-4 font-semibold text-gray-800 dark:text-white/90">Tags</h4>
//           <div className="flex flex-wrap gap-2 mb-3">
//             {tags.map(tag => (
//               <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-3 py-1 text-sm text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
//                 {tag}
//                 <button onClick={() => removeTag(tag)} className="hover:text-brand-900 dark:hover:text-brand-300">
//                   <X className="h-3 w-3" />
//                 </button>
//               </span>
//             ))}
//           </div>
//           <div className="flex gap-2">
//             <input
//               type="text"
//               value={tagInput}
//               onChange={(e) => setTagInput(e.target.value)}
//               onKeyPress={(e) => e.key === 'Enter' && addTag()}
//               placeholder="Add tags (press Enter)"
//               className="flex-1 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 shadow-theme-xs focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white/90"
//             />
//             <button
//               onClick={addTag}
//               className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-600"
//             >
//               Add
//             </button>
//           </div>
//         </div>

//         {/* Upload Area */}
//         <div
//           onDragOver={handleDragOver}
//           onDragLeave={handleDragLeave}
//           onDrop={handleDrop}
//           className={`mb-6 rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${
//             isDragging
//               ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
//               : 'border-gray-300 dark:border-gray-700'
//           }`}
//         >
//           <Upload className="mx-auto mb-4 h-12 w-12 text-gray-400 dark:text-gray-500" />
//           <h4 className="mb-2 text-lg font-semibold text-gray-800 dark:text-white/90">
//             Drop files here or click to upload
//           </h4>
//           <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
//             Supports PDF, DOC, DOCX, TXT, and more
//           </p>
//           <button
//             onClick={() => fileInputRef.current?.click()}
//             className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600"
//           >
//             <Upload className="h-4 w-4" />
//             Select Files
//           </button>
//           <input
//             ref={fileInputRef}
//             type="file"
//             multiple
//             onChange={handleFileSelect}
//             className="hidden"
//             accept=".pdf,.doc,.docx,.txt,.csv,.xls,.xlsx"
//           />
//         </div>

//         {/* Uploaded Files List */}
//         {uploadedFiles.length > 0 && (
//           <div className="mb-6 rounded-2xl border border-gray-200 p-5 dark:border-gray-800">
//             <h4 className="mb-4 font-semibold text-gray-800 dark:text-white/90">
//               Selected Files ({uploadedFiles.length})
//             </h4>
//             <div className="space-y-2">
//               {uploadedFiles.map((file, index) => (
//                 <div key={index} className="flex items-center justify-between rounded-lg border border-gray-200 p-3 dark:border-gray-700">
//                   <div className="flex items-center gap-3">
//                     <div className="rounded-lg bg-brand-50 p-2 dark:bg-brand-500/10">
//                       {getFileIcon(file.type)}
//                     </div>
//                     <div>
//                       <p className="text-sm font-medium text-gray-800 dark:text-white/90">{file.name}</p>
//                       <p className="text-xs text-gray-500 dark:text-gray-400">{formatFileSize(file.size)}</p>
//                     </div>
//                   </div>
//                   <button
//                     onClick={() => removeFile(index)}
//                     className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
//                   >
//                     <X className="h-4 w-4" />
//                   </button>
//                 </div>
//               ))}
//             </div>
//           </div>
//         )}

//         {/* Upload Button */}
//         <div className="flex justify-end gap-3">
//           <button
//             onClick={() => {
//               setUploadedFiles([]);
//               setTags([]);
//               setSelectedCategory('');
//             }}
//             className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
//           >
//             Cancel
//           </button>
//           <button
//             onClick={handleUpload}
//             disabled={uploadedFiles.length === 0 || isProcessing}
//             className="rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {isProcessing ? 'Processing...' : `Upload ${uploadedFiles.length} Document${uploadedFiles.length !== 1 ? 's' : ''}`}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

import React, { useState, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FiUpload as Upload,
  FiFile as File,
  FiX as X,
  FiGlobe as Globe,
  FiFileText as FileText,
  FiTrash2 as Trash2,
  FiDownload as Download,
  FiAlertCircle as AlertCircle
} from "react-icons/fi";
import Breadcrumb from '../../Components/common/BreadCrumb';
import { useAuthStore } from '../../store/authStore';
import { 
  uploadKnowledgeBaseFile, 
  getKnowledgeBaseFiles, 
  deleteKnowledgeBaseFile,
  getCloudinarySignature 
} from '../../api/knowledge-base/knowledge-base';

interface UploadedFile extends File {
  progress?: number;
  error?: string;
}

// Utility functions
const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const KnowledgeBase: React.FC = () => {
  const queryClient = useQueryClient();
  const { currentWorkspace } = useAuthStore();
  const currentWorkspaceId = currentWorkspace?.id || '';
  
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [uploadProgress, setUploadProgress] = useState<{[key: string]: number}>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch existing knowledge base files
  const { data: knowledgeBaseFiles = [], isLoading } = useQuery({
    queryKey: ['knowledgeBaseFiles', currentWorkspaceId],
    queryFn: () => getKnowledgeBaseFiles(currentWorkspaceId),
    enabled: !!currentWorkspaceId
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (fileId: string) => deleteKnowledgeBaseFile(currentWorkspaceId, fileId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['knowledgeBaseFiles', currentWorkspaceId] });
    }
  });

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_FILE_SIZE) {
      return 'File size exceeds 10MB limit';
    }
    if (file.type !== 'application/pdf') {
      return 'Only PDF files are allowed';
    }
    return null;
  };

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
    addFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      addFiles(files);
    }
  };

  const addFiles = (files: File[]) => {
    const validatedFiles = files.map(file => {
      const error = validateFile(file);
      return Object.assign(file, { error }) as UploadedFile;
    });
    setUploadedFiles(prev => [...prev, ...validatedFiles]);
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

  const uploadToCloudinary = async (file: File, signature: any): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('timestamp', signature.timestamp);
    formData.append('signature', signature.signature);
    formData.append('api_key', signature.api_key);
    formData.append('folder', signature.folder);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${signature.cloud_name}/auto/upload`,
      {
        method: 'POST',
        body: formData
      }
    );

    if (!response.ok) {
      throw new Error('Cloudinary upload failed');
    }

    const data = await response.json();
    return data.secure_url;
  };

  const handleUpload = async () => {
        console.log("upload")

    const validFiles = uploadedFiles.filter(f => !f.error);
    if (validFiles.length === 0) return;

    for (const file of validFiles) {
      try {
        // Get signature from backend
        const signature = await getCloudinarySignature(currentWorkspaceId);
        console.log(signature)
        // Upload to Cloudinary
        const cloudinaryUrl = await uploadToCloudinary(file, signature);
        
        // Save to database
        await uploadKnowledgeBaseFile(currentWorkspaceId, {
          file_name: file.name,
          file_size: file.size,
          file_url: cloudinaryUrl,
          file_type: file.type,
          tags: tags
        });
        
      } catch (error) {
        console.error('Upload failed:', error);
        alert(`Failed to upload ${file.name}`);
      }
    }

    // Reset form
    setUploadedFiles([]);
    setTags([]);
    queryClient.invalidateQueries({ queryKey: ['knowledgeBaseFiles', currentWorkspaceId] });
  };

  const handleDelete = (fileId: string) => {
    if (confirm('Are you sure you want to delete this file?')) {
      deleteMutation.mutate(fileId);
    }
  };

  return (
    <div className="">
      <Breadcrumb pageTitle='Knowledge Base' pageDesc='Manage your chatbots Knowledge'/>
      
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">Upload Documents</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Add PDF documents to your organization's knowledge base (Max 10MB per file)
            </p>
          </div>
          <Globe className="h-8 w-8 text-brand-500" />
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
            Drop PDF files here or click to upload
          </h4>
          <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
            Only PDF files up to 10MB are supported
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
            accept=".pdf"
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
                <div key={index} className={`flex items-center justify-between rounded-lg border p-3 ${
                  file.error ? 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/10' : 'border-gray-200 dark:border-gray-700'
                }`}>
                  <div className="flex items-center gap-3 flex-1">
                    <div className={`rounded-lg p-2 ${
                      file.error ? 'bg-red-100 dark:bg-red-800/20' : 'bg-brand-50 dark:bg-brand-500/10'
                    }`}>
                      {file.error ? <AlertCircle className="w-5 h-5 text-red-500" /> : <FileText className="w-5 h-5 text-gray-500 dark:text-brand-50" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90 truncate">{file.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatFileSize(file.size)}
                      </p>
                      {file.error && (
                        <p className="text-xs text-red-500 mt-1">{file.error}</p>
                      )}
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
            }}
            className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={uploadedFiles.filter(f => !f.error).length === 0}
            className="rounded-lg bg-brand-500 px-6 py-3 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Upload {uploadedFiles.filter(f => !f.error).length} Document{uploadedFiles.filter(f => !f.error).length !== 1 ? 's' : ''}
          </button>
        </div>
      </div>

      {/* Existing Files */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <h3 className="mb-4 text-lg font-semibold text-gray-800 dark:text-white/90">
          Knowledge Base Files
        </h3>
        
        {isLoading ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading files...</p>
        ) : knowledgeBaseFiles.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No files uploaded yet.</p>
        ) : (
          <div className="space-y-3">
            {knowledgeBaseFiles.map((file: any) => (
              <div key={file.id} className="flex items-center justify-between rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                <div className="flex items-center gap-3 flex-1">
                  <div className="rounded-lg bg-brand-50 p-2 dark:bg-brand-500/10">
                    <FileText className="w-5 h-5 bg-brand-50 p-2 dark:bg-brand-500/10" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-white/90 truncate">
                      {file.file_name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatFileSize(file.file_size)} • Uploaded {new Date(file.created_at).toLocaleDateString()}
                    </p>
                    {file.tags && file.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {file.tags.map((tag: string) => (
                          <span key={tag} className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={file.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                  <button
                    onClick={() => handleDelete(file.id)}
                    disabled={deleteMutation.isPending}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/10 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};