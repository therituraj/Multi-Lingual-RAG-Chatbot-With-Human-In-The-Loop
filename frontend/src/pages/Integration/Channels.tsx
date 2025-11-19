import { useState } from "react";
import Breadcrumb from "../../Components/common/BreadCrumb";

export const Channels = () => {
  const [channels, setChannels] = useState([
    { id: 1, name: 'Telegram Bot', type: 'telegram', status: 'connected', username: '@mybot' },
    { id: 2, name: 'WhatsApp Group', type: 'whatsapp', status: 'disconnected', username: '' }
  ]);

  return (

    <>
    
    <Breadcrumb pageTitle="Channels" pageDesc="Manage your channels"/>
    <div className="">
      

      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            Connected Channels
          </h3>
          <button className="shadow-theme-xs flex items-center justify-center gap-2 rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700">
            <svg className="fill-current" width="18" height="18" viewBox="0 0 24 24">
              <path d="M19 13H13V19H11V13H5V11H11V5H13V11H19V13Z"/>
            </svg>
            Add Channel
          </button>
        </div>

        {/* Available Channels */}
        <div className="mb-6 rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800">
          <h4 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
            Available Platforms
          </h4>
          
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-blue-100 dark:bg-blue-900/20">
                  <svg className="fill-current text-blue-600 dark:text-blue-400" width="24" height="24" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.64 9.8C16.49 12.38 15.84 17.22 15.51 19.41C15.37 20.32 15.09 20.62 14.82 20.65C14.24 20.71 13.81 20.29 13.25 19.93C12.37 19.33 11.87 18.95 11.02 18.37C10.03 17.68 10.67 17.3 11.24 16.72C11.39 16.56 13.95 14.24 14 14.03C14.0069 13.999 14.0069 13.9661 13.9919 13.9377C13.977 13.9094 13.9499 13.8872 13.918 13.876C13.88 13.864 13.84 13.871 13.81 13.88C13.77 13.89 12.95 14.45 11.34 15.54C11.1 15.72 10.88 15.81 10.69 15.8C10.48 15.79 10.08 15.68 9.79 15.59C9.42 15.48 9.13 15.42 9.15 15.21C9.16 15.1 9.31 14.98 9.6 14.86C11.39 14.03 12.58 13.46 13.18 13.15C14.88 12.39 15.23 12.26 15.46 12.26C15.51 12.26 15.63 12.28 15.71 12.34C15.78 12.39 15.8 12.47 15.81 12.53C15.81 12.57 15.82 12.72 15.81 12.83C15.74 13.85 15.39 16.58 15.21 17.85L16.64 9.8Z"/>
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-white/90">Telegram</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Connect bot or group</p>
                </div>
              </div>
              <button className="shadow-theme-xs rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]">
                Connect
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-gray-800">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-green-100 dark:bg-green-900/20">
                  <svg className="fill-current text-green-600 dark:text-green-400" width="24" height="24" viewBox="0 0 24 24">
                    <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2ZM12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 15 3.8 13.47 3.8 11.91C3.81 7.37 7.5 3.67 12.05 3.67ZM8.53 7.33C8.37 7.33 8.1 7.39 7.87 7.64C7.65 7.89 7 8.5 7 9.71C7 10.93 7.89 12.1 8 12.27C8.14 12.44 9.76 14.94 12.25 16C12.84 16.27 13.3 16.42 13.66 16.53C14.25 16.72 14.79 16.69 15.22 16.63C15.7 16.56 16.68 16.03 16.89 15.45C17.1 14.87 17.1 14.38 17.04 14.27C16.97 14.17 16.81 14.11 16.56 14C16.31 13.86 15.09 13.26 14.87 13.18C14.64 13.1 14.5 13.06 14.31 13.3C14.15 13.55 13.67 14.11 13.53 14.27C13.38 14.44 13.24 14.46 13 14.34C12.74 14.21 11.94 13.95 11 13.11C10.26 12.45 9.77 11.64 9.62 11.39C9.5 11.15 9.61 11 9.73 10.89C9.84 10.78 10 10.6 10.1 10.45C10.23 10.31 10.27 10.2 10.35 10.04C10.43 9.87 10.39 9.73 10.33 9.61C10.27 9.5 9.77 8.26 9.56 7.77C9.36 7.29 9.16 7.35 9 7.34C8.86 7.34 8.7 7.33 8.53 7.33Z"/>
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-800 dark:text-white/90">WhatsApp</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Connect bot or group</p>
                </div>
              </div>
              <button className="shadow-theme-xs rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]">
                Connect
              </button>
            </div>
          </div>
        </div>

        {/* Active Channels */}
        <div className="rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800">
          <h4 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
            Active Integrations
          </h4>
          
          <div className="space-y-4">
            {channels.map((channel) => (
              <div key={channel.id} className="flex flex-col gap-4 rounded-xl border border-gray-200 p-4 md:flex-row md:items-center md:justify-between dark:border-gray-800">
                <div className="flex items-center gap-4">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-md ${
                    channel.type === 'telegram' ? 'bg-blue-100 dark:bg-blue-900/20' : 'bg-green-100 dark:bg-green-900/20'
                  }`}>
                    {channel.type === 'telegram' ? (
                      <svg className="fill-current text-blue-600 dark:text-blue-400" width="24" height="24" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z"/>
                      </svg>
                    ) : (
                      <svg className="fill-current text-green-600 dark:text-green-400" width="24" height="24" viewBox="0 0 24 24">
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92Z"/>
                      </svg>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-white/90">{channel.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {channel.username || 'Not configured'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium ${
                    channel.status === 'connected'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                  }`}>
                    <span className={`h-1.5 w-1.5 rounded-md ${
                      channel.status === 'connected' ? 'bg-green-600' : 'bg-gray-400'
                    }`}></span>
                    {channel.status === 'connected' ? 'Connected' : 'Disconnected'}
                  </span>
                  <button className="shadow-theme-xs rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03]">
                    Configure
                  </button>
                  <button className="shadow-theme-xs rounded-md border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:bg-gray-800 dark:text-red-400 dark:hover:bg-red-900/10">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
    </div>
    </>
  );
};