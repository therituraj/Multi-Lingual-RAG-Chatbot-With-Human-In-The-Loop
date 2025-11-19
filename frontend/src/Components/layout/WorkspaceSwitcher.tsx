import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PiPlusBold } from "react-icons/pi"
const WorkspaceSwitcher = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const dropdownRef = useRef(null);

  // Sample Workspaces - replace with your actual data
  const Workspaces = [
    { id: '1', name: 'Acme Corporation', avatar: 'AC' },
    { id: '2', name: 'Tech Innovations', avatar: 'TI' },
    { id: '3', name: 'Digital Solutions', avatar: 'DS' },
    { id: '4', name: 'Cloud Services Inc', avatar: 'CS' },
  ];

  // Load selected Workspace from memory on mount
  useEffect(() => {
    const storedWorkspaceId = localStorage.getItem('selectedWorkspace');
    if (storedWorkspaceId) {
      const Workspace = Workspaces.find(o => o.id === storedWorkspaceId);
      if (Workspace) {
        setSelectedWorkspace(Workspace);
      }
    } else {
      // Set first Workspace as default
      setSelectedWorkspace(Workspaces[0]);
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleWorkspaceChange = (Workspace) => {
    setSelectedWorkspace(Workspace);
    localStorage.setItem('selectedWorkspace', Workspace.id);
    setIsOpen(false);
    
    // You can dispatch a custom event here if other components need to react
    window.dispatchEvent(new CustomEvent('WorkspaceChanged', { detail: Workspace }));
  };

  if (!selectedWorkspace) return null;

  return (
    <div className="hidden lg:block">
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-11 w-full items-center gap-3 rounded-lg border border-gray-200 bg-transparent px-3 py-2.5 text-sm text-gray-800 shadow-theme-xs transition-colors hover:bg-gray-50 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-800 dark:bg-gray-900 dark:bg-white/[0.03] dark:text-white/90 dark:hover:bg-white/[0.06] dark:focus:border-brand-800 xl:w-[280px]"
        >
          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-brand-500 text-xs font-semibold text-white">
            {selectedWorkspace.avatar}
          </div>
          <span className="flex-1 truncate text-left font-medium">
            {selectedWorkspace.name}
          </span>
          <svg
            className={`h-4 w-4 flex-shrink-0 fill-gray-500 transition-transform dark:fill-gray-400 ${
              isOpen ? 'rotate-180' : ''
            }`}
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.Workspace/2000/svg"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M5.29289 7.29289C5.68342 6.90237 6.31658 6.90237 6.70711 7.29289L10 10.5858L13.2929 7.29289C13.6834 6.90237 14.3166 6.90237 14.7071 7.29289C15.0976 7.68342 15.0976 8.31658 14.7071 8.70711L10.7071 12.7071C10.3166 13.0976 9.68342 13.0976 9.29289 12.7071L5.29289 8.70711C4.90237 8.31658 4.90237 7.68342 5.29289 7.29289Z"
            />
          </svg>
        </button>

        {isOpen && (
          <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-800 dark:bg-gray-900">
            <div className="max-h-[300px] overflow-y-auto">
              <div className="px-2 py-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                Switch Workspace
              </div>
              
              {Workspaces.map((Workspace) => (
                <button
                  key={Workspace.id}
                  onClick={() => handleWorkspaceChange(Workspace)}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-gray-50 dark:hover:bg-white/[0.06] ${
                    selectedWorkspace.id === Workspace.id
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400'
                      : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <div
                    className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-xs font-semibold ${
                      selectedWorkspace.id === Workspace.id
                        ? 'bg-brand-500 text-white'
                        : 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                    }`}
                  >
                    {Workspace.avatar}
                  </div>
                  <span className="flex-1 truncate font-medium">{Workspace.name}</span>
                  {selectedWorkspace.id === Workspace.id && (
                    <svg
                      className="h-4 w-4 flex-shrink-0 fill-brand-600 dark:fill-brand-400"
                      viewBox="0 0 20 20"
                      fill="none"
                      xmlns="http://www.w3.Workspace/2000/svg"
                    >
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M16.7071 5.29289C17.0976 5.68342 17.0976 6.31658 16.7071 6.70711L8.70711 14.7071C8.31658 15.0976 7.68342 15.0976 7.29289 14.7071L3.29289 10.7071C2.90237 10.3166 2.90237 9.68342 3.29289 9.29289C3.68342 8.90237 4.31658 8.90237 4.70711 9.29289L8 12.5858L15.2929 5.29289C15.6834 4.90237 16.3166 4.90237 16.7071 5.29289Z"
                      />
                    </svg>
                  )}
                </button>
              ))}
              <div className='bg-gray-50 p-4 text-center dark:bg-gray-800'>

                <Link to="/" className="px-2 block bg-brand-500 w-full py-3 rounded-xl text-md font-medium text-white">
                   <div className='flex items-center gap-2 justify-center'>
                    
                    <PiPlusBold className='text-white'/> Create Workspace
                    </div>
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkspaceSwitcher;