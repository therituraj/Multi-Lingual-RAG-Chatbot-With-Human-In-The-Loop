import React, { useState } from 'react';
import Breadcrumb from '../../Components/common/BreadCrumb';

// Integration Page Component
export const Integration = () => {
  const [selectedMethod, setSelectedMethod] = useState('iframe');
  const [copied, setCopied] = useState(false);

  const iframeCode = `<iframe
  src="https://chatbot.yourdomain.com/widget?key=YOUR_API_KEY"
  width="400"
  height="600"
  frameborder="0"
  allow="microphone"
></iframe>`;

  const scriptCode = `<script src="https://chatbot.yourdomain.com/widget.js"></script>
<script>
  ChatbotWidget.init({
    apiKey: 'YOUR_API_KEY',
    position: 'bottom-right',
    theme: 'light'
  });
</script>`;

  const reactCode = `import { ChatbotWidget } from '@chatbot/react';

function App() {
  return (
    <ChatbotWidget
      apiKey="YOUR_API_KEY"
      position="bottom-right"
      theme="light"
    />
  );
}`;

  const getCode = () => {
    switch(selectedMethod) {
      case 'iframe': return iframeCode;
      case 'script': return scriptCode;
      case 'react': return reactCode;
      default: return iframeCode;
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(getCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
    <Breadcrumb pageTitle='Integration' pageDesc='Integrate chatbot into your web/app'/>
    
    <div className="">
     

      {/* Integration Methods */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 lg:p-6 dark:border-gray-800 dark:bg-white/[0.03]">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 lg:mb-7 dark:text-white/90">
          Website Integration
        </h3>

        <div className="mb-6 rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800">
          <h4 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
            Choose Integration Method
          </h4>
          
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mb-6">
            <button
              onClick={() => setSelectedMethod('iframe')}
              className={`flex flex-col items-center gap-3 rounded-xl border p-5 transition-all ${
                selectedMethod === 'iframe'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
              }`}
            >
              <svg className="fill-current text-gray-700 dark:text-gray-400" width="32" height="32" viewBox="0 0 24 24" fill="none">
                <path d="M21 3H3C1.9 3 1 3.9 1 5V19C1 20.1 1.9 21 3 21H21C22.1 21 23 20.1 23 19V5C23 3.9 22.1 3 21 3ZM21 19H3V5H21V19Z"/>
                <path d="M7 7H9V17H7V7ZM11 7H13V17H11V7ZM15 7H17V17H15V7Z"/>
              </svg>
              <div className="text-center">
                <p className="font-medium text-gray-800 dark:text-white/90">iFrame</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Embed directly</p>
              </div>
            </button>

            <button
              onClick={() => setSelectedMethod('script')}
              className={`flex flex-col items-center gap-3 rounded-xl border p-5 transition-all ${
                selectedMethod === 'script'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
              }`}
            >
              <svg className="fill-current text-gray-700 dark:text-gray-400" width="32" height="32" viewBox="0 0 24 24">
                <path d="M9.4 16.6L4.8 12L9.4 7.4L8 6L2 12L8 18L9.4 16.6ZM14.6 16.6L19.2 12L14.6 7.4L16 6L22 12L16 18L14.6 16.6Z"/>
              </svg>
              <div className="text-center">
                <p className="font-medium text-gray-800 dark:text-white/90">Script Tag</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">JavaScript widget</p>
              </div>
            </button>

            <button
              onClick={() => setSelectedMethod('react')}
              className={`flex flex-col items-center gap-3 rounded-xl border p-5 transition-all ${
                selectedMethod === 'react'
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
              }`}
            >
              <svg className="fill-current text-gray-700 dark:text-gray-400" width="32" height="32" viewBox="0 0 24 24">
                <path d="M12 10.11C13.03 10.11 13.87 10.95 13.87 12C13.87 13.04 13.03 13.88 12 13.88C10.97 13.88 10.13 13.04 10.13 12C10.13 10.95 10.97 10.11 12 10.11M7.37 20C8 20.38 9.38 19.8 10.97 18.3C9.54 16.87 8.27 15.21 7.37 13.5C5.27 14.07 3.75 14.35 3.75 15C3.75 16.62 5.37 18.23 7.37 20M14.5 9C15.59 9 16.5 9.91 16.5 11C16.5 12.09 15.59 13 14.5 13C13.41 13 12.5 12.09 12.5 11C12.5 9.91 13.41 9 14.5 9M16.63 20C18.63 18.23 20.25 16.62 20.25 15C20.25 14.35 18.73 14.07 16.63 13.5C15.73 15.21 14.46 16.87 13.03 18.3C14.62 19.8 16 20.38 16.63 20M4 15C4 16.27 5.96 18.59 9 20.5C12.04 18.59 14 16.27 14 15C14 13.73 12.04 11.41 9 9.5C5.96 11.41 4 13.73 4 15Z"/>
              </svg>
              <div className="text-center">
                <p className="font-medium text-gray-800 dark:text-white/90">React</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Component</p>
              </div>
            </button>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900/50">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Code Snippet</p>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/[0.03]"
              >
                {copied ? (
                  <>
                    <svg className="fill-current text-green-600" width="14" height="14" viewBox="0 0 24 24">
                      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg className="fill-current" width="14" height="14" viewBox="0 0 24 24">
                      <path d="M16 1H4C2.9 1 2 1.9 2 3V17H4V3H16V1ZM19 5H8C6.9 5 6 5.9 6 7V21C6 22.1 6.9 23 8 23H19C20.1 23 21 22.1 21 21V7C21 5.9 20.1 5 19 5ZM19 21H8V7H19V21Z"/>
                    </svg>
                    Copy
                  </>
                )}
              </button>
            </div>
            <pre className="text-xs text-gray-800 dark:text-gray-300 overflow-x-auto">
              <code>{getCode()}</code>
            </pre>
          </div>
        </div>

        {/* Configuration Options */}
        <div className="rounded-2xl border border-gray-200 p-5 lg:p-6 dark:border-gray-800">
          <h4 className="mb-4 text-base font-semibold text-gray-800 dark:text-white/90">
            Configuration Options
          </h4>
          
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-7">
            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Position</p>
              <select className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90">
                <option>Bottom Right</option>
                <option>Bottom Left</option>
                <option>Top Right</option>
                <option>Top Left</option>
              </select>
            </div>

            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Theme</p>
              <select className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90">
                <option>Light</option>
                <option>Dark</option>
                <option>Auto</option>
              </select>
            </div>

            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Default Language</p>
              <select className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90">
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
                <option>German</option>
              </select>
            </div>

            <div>
              <p className="mb-2 text-xs leading-normal text-gray-500 dark:text-gray-400">Size</p>
              <select className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white/90">
                <option>Medium</option>
                <option>Small</option>
                <option>Large</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
};