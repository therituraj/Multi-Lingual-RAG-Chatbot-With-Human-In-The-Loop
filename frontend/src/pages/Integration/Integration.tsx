import React, { useState } from 'react';
import Breadcrumb from '../../Components/common/BreadCrumb';

export const Integration = () => {
  const [selectedMethod, setSelectedMethod] = useState('script');
  const [copied, setCopied] = useState(false);


  const scriptCode = `
  <script>
  (function() {
    window.chatbotConfig = {
      apiKey: "chatbot_abc123xyz789",
      chatbotId: "bot_12345",
      baseUrl: "http://localhost:8000"
    };
    var script = document.createElement('script');
    script.src = "http://localhost:5173/chatbot-widget.js";
    script.async = true;
    document.head.appendChild(script);
  })();
</script>

`;


  const getCode = () => {
    if(selectedMethod === 'script'){
      return scriptCode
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