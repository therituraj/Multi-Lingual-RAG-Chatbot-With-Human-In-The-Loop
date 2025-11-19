import { useState } from "react";
import Breadcrumb from "../../Components/common/BreadCrumb";

export const LoginActivity = () => {
  const loginActivities = [
    {
      id: 1,
      device: 'Chrome on Windows',
      location: 'New York, USA',
      ipAddress: '192.168.1.1',
      date: '2024-11-19',
      time: '10:30 AM',
      status: 'success'
    },
    {
      id: 2,
      device: 'Safari on MacBook Pro',
      location: 'San Francisco, USA',
      ipAddress: '192.168.1.45',
      date: '2024-11-18',
      time: '3:45 PM',
      status: 'success'
    },
    {
      id: 3,
      device: 'Firefox on Ubuntu',
      location: 'London, UK',
      ipAddress: '203.0.113.42',
      date: '2024-11-18',
      time: '8:20 AM',
      status: 'failed'
    },
    {
      id: 4,
      device: 'Chrome on Android',
      location: 'Tokyo, Japan',
      ipAddress: '198.51.100.78',
      date: '2024-11-17',
      time: '11:15 PM',
      status: 'success'
    },
    {
      id: 5,
      device: 'Safari on iPhone',
      location: 'Los Angeles, USA',
      ipAddress: '192.168.2.10',
      date: '2024-11-17',
      time: '5:00 PM',
      status: 'success'
    },
    {
      id: 6,
      device: 'Edge on Windows',
      location: 'Berlin, Germany',
      ipAddress: '203.0.113.89',
      date: '2024-11-16',
      time: '9:30 AM',
      status: 'success'
    },
    {
      id: 7,
      device: 'Chrome on MacBook',
      location: 'Sydney, Australia',
      ipAddress: '198.51.100.123',
      date: '2024-11-15',
      time: '2:15 PM',
      status: 'failed'
    },
    {
      id: 8,
      device: 'Firefox on Windows',
      location: 'Toronto, Canada',
      ipAddress: '192.168.3.55',
      date: '2024-11-15',
      time: '7:45 AM',
      status: 'success'
    },
    {
      id: 9,
      device: 'Chrome on iPad',
      location: 'Paris, France',
      ipAddress: '203.0.113.156',
      date: '2024-11-14',
      time: '4:20 PM',
      status: 'success'
    },
    {
      id: 10,
      device: 'Safari on MacBook',
      location: 'Singapore',
      ipAddress: '198.51.100.201',
      date: '2024-11-13',
      time: '10:00 AM',
      status: 'success'
    }
  ];

  return (
    <>
    <Breadcrumb pageTitle="Login Activity" pageDesc="List of last 10 login activity"/>
    <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="mb-5 lg:mb-7">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Login Activity
        </h3>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Recent login activities on your account
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 overflow-hidden dark:border-gray-800">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-800/50">
              <tr>
                <th className="px-5 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Device
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Location
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                  IP Address
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Date & Time
                </th>
                <th className="px-5 py-4 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
              {loginActivities.map((activity) => (
                <tr key={activity.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.02]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
                        <svg className="h-5 w-5 text-gray-600 dark:text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.707l.804-.804L7.22 15H5a2 2 0 01-2-2V5zm5.771 7H5V5h10v7H8.771z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                          {activity.device}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {activity.location}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-sm font-mono text-gray-600 dark:text-gray-400">
                      {activity.ipAddress}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                        {activity.date}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {activity.time}
                      </p>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {activity.status === 'success' ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/20 dark:text-green-400">
                        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Success
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700 dark:bg-red-900/20 dark:text-red-400">
                        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                        Failed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5 lg:p-6 dark:border-gray-800 dark:bg-gray-800/50">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/20">
            <svg className="h-5 w-5 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="mb-1 text-sm font-semibold text-gray-800 dark:text-white/90">
              Security Notice
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              If you notice any suspicious activity or unrecognized login attempts, please change your password immediately and contact support.
            </p>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};