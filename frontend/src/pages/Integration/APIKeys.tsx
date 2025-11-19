import { useState } from "react";
import Breadcrumb from "../../Components/common/BreadCrumb";

export const APIKeys = () => {
  const [keys, setKeys] = useState([
    { id: 1, name: 'Production Key', key: 'pk_live_xxxxxxxxxxxxx', created: '2024-01-15', lastUsed: '2024-11-19' },
    { id: 2, name: 'Development Key', key: 'pk_test_xxxxxxxxxxxxx', created: '2024-02-20', lastUsed: '2024-11-18' }
  ]);
  const [showKey, setShowKey] = useState({});

  const toggleKeyVisibility = (id) => {
    setShowKey(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const maskKey = (key) => {
    return key.substring(0, 10) + '••••••••••••';
  };

  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
  };

  return (
    <>
    
    <Breadcrumb pageTitle="API Keys" pageDesc="Manage your api keys"/>
    <div className="flex justify-between gap-4 md:flex-row flex-col">
      
      <div className="w-full rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/3">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
              Manage API Keys
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Create and manage API keys for your applications
            </p>
          </div>
          <button className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            <svg className="fill-current" width="18" height="18" viewBox="0 0 24 24">
              <path d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z"/>
            </svg>
            Create New Key
          </button>
        </div>

        {/* API Keys List */}
        <div className="space-y-4">
          {keys.map((apiKey) => (
            <div key={apiKey.id} className="rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
                        {apiKey.name}
                      </h4>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Created on {apiKey.created}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
                      <span className="h-1.5 w-1.5 rounded-md bg-green-600"></span>
                      Active
                    </span>
                  </div>

                  <div className="mb-4">
                    <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">API Key</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 font-mono text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900/50 dark:text-gray-300">
                        {showKey[apiKey.id] ? apiKey.key : maskKey(apiKey.key)}
                      </div>
                      <button
                        onClick={() => toggleKeyVisibility(apiKey.id)}
                        className="shadow-theme-xs flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-white/[0.03]"
                      >
                        {showKey[apiKey.id] ? (
                          <svg className="fill-current text-gray-700 dark:text-gray-400" width="18" height="18" viewBox="0 0 24 24">
                            <path d="M12 7C14.76 7 17 9.24 17 12C17 14.76 14.76 17 12 17C9.24 17 7 14.76 7 12C7 9.24 9.24 7 12 7ZM12 9C10.34 9 9 10.34 9 12C9 13.66 10.34 15 12 15C13.66 15 15 13.66 15 12C15 10.34 13.66 9 12 9ZM12 4.5C7 4.5 2.73 7.61 1 12C2.73 16.39 7 19.5 12 19.5C17 19.5 21.27 16.39 23 12C21.27 7.61 17 4.5 12 4.5Z"/>
                          </svg>
                        ) : (
                          <svg className="fill-current text-gray-700 dark:text-gray-400" width="18" height="18" viewBox="0 0 24 24">
                            <path d="M11.83 9L15 12.16V12C15 10.34 13.66 9 12 9H11.83ZM7.53 9.8L9.08 11.35C9.03 11.56 9 11.77 9 12C9 13.66 10.34 15 12 15C12.22 15 12.44 14.97 12.65 14.92L14.2 16.47C13.53 16.8 12.79 17 12 17C9.24 17 7 14.76 7 12C7 11.21 7.2 10.47 7.53 9.8ZM2 4.27L4.28 6.55L4.73 7C3.08 8.3 1.78 10 1 12C2.73 16.39 7 19.5 12 19.5C13.55 19.5 15.03 19.2 16.38 18.66L16.81 19.08L19.73 22L21 20.73L3.27 3M12 7C14.76 7 17 9.24 17 12C17 12.64 16.87 13.26 16.64 13.82L19.57 16.75C21.07 15.5 22.27 13.86 23 12C21.27 7.61 17 4.5 12 4.5C10.6 4.5 9.26 4.75 8 5.2L10.17 7.35C10.74 7.13 11.35 7 12 7Z"/>
                          </svg>
                        )}
                      </button>
                      <button
                        onClick={() => copyKey(apiKey.key)}
                        className="shadow-theme-xs flex h-10 w-10 items-center justify-center rounded-lg border border-gray-300 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-white/[0.03]"
                      >
                        <svg className="fill-current text-gray-700 dark:text-gray-400" width="18" height="18" viewBox="0 0 24 24">
                          <path d="M16 1H4C2.9 1 2 1.9 2 3V17H4V3H16V1ZM19 5H8C6.9 5 6 5.9 6 7V21C6 22.1 6.9 23 8 23H19C20.1 23 21 22.1 21 21V7C21 5.9 20.1 5 19 5ZM19 21H8V7H19V21Z"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Last Used</p>
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                        {apiKey.lastUsed}
                      </p>
                    </div>
                    <div>
                      <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">Usage This Month</p>
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                        {apiKey.id === 1 ? '45,230 requests' : '12,450 requests'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 lg:flex-col">
                  <button className="shadow-theme-xs flex flex-1 items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 lg:w-auto dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]">
                    <svg className="fill-current" width="16" height="16" viewBox="0 0 24 24">
                      <path fillRule="evenodd" clipRule="evenodd" d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206Z"/>
                    </svg>
                    Edit
                  </button>
                  <button className="shadow-theme-xs flex flex-1 items-center justify-center gap-2 rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 lg:w-auto dark:border-red-900/50 dark:bg-gray-800 dark:text-red-400 dark:hover:bg-red-900/10">
                    <svg className="fill-current" width="16" height="16" viewBox="0 0 24 24">
                      <path d="M6 19C6 20.1 6.9 21 8 21H16C17.1 21 18 20.1 18 19V7H6V19ZM19 4H15.5L14.5 3H9.5L8.5 4H5V6H19V4Z"/>
                    </svg>
                    Revoke
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>


      </div>

        {/* Usage Stats */}
        <div className="md:w-1/3 w-full rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800 bg-white dark:bg-white/3">
          <h4 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
            Usage Statistics
          </h4>
          
          <div className="grid grid-col-1 gap-4">
            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Total Requests</p>
              <p className="text-2xl font-semibold text-gray-800 dark:text-white/90">57,680</p>
              <p className="mt-1 text-xs text-green-600 dark:text-green-400">+12.5% from last month</p>
            </div>

            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Active Keys</p>
              <p className="text-2xl font-semibold text-gray-800 dark:text-white/90">2</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">No change</p>
            </div>

            <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">Success Rate</p>
              <p className="text-2xl font-semibold text-gray-800 dark:text-white/90">99.8%</p>
              <p className="mt-1 text-xs text-green-600 dark:text-green-400">+0.3% from last month</p>
            </div>
          </div>

        {/* Security Notice */}
        <div className="mt-6 rounded-xl border border-yellow-200 bg-yellow-50 p-4 dark:border-yellow-900/50 dark:bg-yellow-900/10">
          <div className="flex gap-3">
            <svg className="flex-shrink-0 fill-current text-yellow-600 dark:text-yellow-400" width="20" height="20" viewBox="0 0 24 24">
              <path d="M1 21H23L12 2L1 21ZM13 18H11V16H13V18ZM13 14H11V10H13V14Z"/>
            </svg>
            <div>
              <p className="font-medium text-yellow-800 dark:text-yellow-400">Keep your API keys secure</p>
              <p className="mt-1 text-sm text-yellow-700 dark:text-yellow-500">
                Never share your API keys publicly or commit them to version control. Rotate your keys regularly and use environment variables in production.
              </p>
            </div>
          </div>
        </div>
        </div>

    </div>
    </>
  );
};