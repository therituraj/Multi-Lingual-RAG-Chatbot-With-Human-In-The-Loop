import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PiPaletteBold, 
  PiTextAaBold, 
  PiChatCircleBold,
  PiUserCircleBold,
  PiCopyBold,
  PiCheckBold,
  PiEyeBold,
  PiCodeBold
} from 'react-icons/pi';

// Components
const SettingSection = ({ title, icon: Icon, children, isOpen, onToggle }) => {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-6 py-4 text-left transition-colors hover:bg-gray-50 dark:hover:bg-white/[0.06]"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white">
          <Icon className="text-lg" />
        </div>
        <span className="flex-1 text-base font-semibold text-gray-800 dark:text-white/90">
          {title}
        </span>
        <svg
          className={`h-5 w-5 fill-gray-500 transition-transform dark:fill-gray-400 ${
            isOpen ? 'rotate-180' : ''
          }`}
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.29289 7.29289C5.68342 6.90237 6.31658 6.90237 6.70711 7.29289L10 10.5858L13.2929 7.29289C13.6834 6.90237 14.3166 6.90237 14.7071 7.29289C15.0976 7.68342 15.0976 8.31658 14.7071 8.70711L10.7071 12.7071C10.3166 13.0976 9.68342 13.0976 9.29289 12.7071L5.29289 8.70711C4.90237 8.31658 4.90237 7.68342 5.29289 7.29289Z"
          />
        </svg>
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="border-t border-gray-200 px-6 py-5 dark:border-gray-800">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ColorPicker = ({ label, value, onChange }) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-20 cursor-pointer rounded-lg border border-gray-200 dark:border-gray-800"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 rounded-lg border border-gray-200 bg-transparent px-3 py-2.5 text-sm text-gray-800 shadow-theme-xs transition-colors hover:bg-gray-50 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90 dark:hover:bg-white/[0.06]"
          placeholder="#000000"
        />
      </div>
    </div>
  );
};

const InputField = ({ label, value, onChange, placeholder, type = 'text' }) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-200 bg-transparent px-3 py-2.5 text-sm text-gray-800 shadow-theme-xs transition-colors hover:bg-gray-50 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90 dark:hover:bg-white/[0.06]"
      />
    </div>
  );
};

const TextArea = ({ label, value, onChange, placeholder, rows = 3 }) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full rounded-lg border border-gray-200 bg-transparent px-3 py-2.5 text-sm text-gray-800 shadow-theme-xs transition-colors hover:bg-gray-50 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90 dark:hover:bg-white/[0.06]"
      />
    </div>
  );
};

const SelectField = ({ label, value, onChange, options }) => {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-200 bg-transparent px-3 py-2.5 text-sm text-gray-800 shadow-theme-xs transition-colors hover:bg-gray-50 focus:border-brand-300 focus:outline-hidden focus:ring-3 focus:ring-brand-500/10 dark:border-gray-800 dark:bg-white/[0.03] dark:text-white/90 dark:hover:bg-white/[0.06]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const ChatPreview = ({ config }) => {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 dark:border-gray-800 dark:bg-gray-950">
      <div className="mx-auto max-w-md">
        <div className="flex items-center gap-3 mb-4">
          <div 
            className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white"
            style={{ backgroundColor: config.primaryColor }}
          >
            {config.botAvatar || 'V'}
          </div>
          <div>
            <div 
              className="font-semibold"
              style={{ 
                fontSize: `${config.fontSize}px`,
                fontFamily: config.fontFamily 
              }}
            >
              {config.botName}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {config.botDescription}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {/* Bot Message */}
          <div className="flex items-start gap-2">
            <div 
              className="rounded-2xl px-4 py-2.5 max-w-[80%]"
              style={{ 
                backgroundColor: config.botBubbleColor,
                color: config.botTextColor,
                fontSize: `${config.fontSize}px`,
                fontFamily: config.fontFamily,
                borderRadius: config.bubbleStyle === 'rounded' ? '16px' : config.bubbleStyle === 'square' ? '8px' : '20px'
              }}
            >
              नमस्ते! मैं आपकी कैसे मदद कर सकता हूं?
            </div>
          </div>

          {/* User Message */}
          <div className="flex items-start gap-2 justify-end">
            <div 
              className="rounded-2xl px-4 py-2.5 max-w-[80%]"
              style={{ 
                backgroundColor: config.userBubbleColor,
                color: config.userTextColor,
                fontSize: `${config.fontSize}px`,
                fontFamily: config.fontFamily,
                borderRadius: config.bubbleStyle === 'rounded' ? '16px' : config.bubbleStyle === 'square' ? '8px' : '20px'
              }}
            >
              फीस जमा करने की अंतिम तिथि क्या है?
            </div>
          </div>

          {/* Bot Message */}
          <div className="flex items-start gap-2">
            <div 
              className="rounded-2xl px-4 py-2.5 max-w-[80%]"
              style={{ 
                backgroundColor: config.botBubbleColor,
                color: config.botTextColor,
                fontSize: `${config.fontSize}px`,
                fontFamily: config.fontFamily,
                borderRadius: config.bubbleStyle === 'rounded' ? '16px' : config.bubbleStyle === 'square' ? '8px' : '20px'
              }}
            >
              इस सेमेस्टर के लिए फीस जमा करने की अंतिम तिथि 15 दिसंबर है।
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Component
export default function ChatbotSettings() {
  const [openSections, setOpenSections] = useState({
    appearance: true,
    branding: false,
    chat: false,
    behavior: false
  });

  const [config, setConfig] = useState({
    // Branding
    botName: 'Vidur',
    botDescription: 'Multilingual Campus Assistant',
    botAvatar: 'V',
    
    // Colors
    primaryColor: '#3b82f6',
    botBubbleColor: '#f3f4f6',
    botTextColor: '#1f2937',
    userBubbleColor: '#3b82f6',
    userTextColor: '#ffffff',
    backgroundColor: '#ffffff',
    
    // Typography
    fontFamily: 'system-ui',
    fontSize: 14,
    
    // Chat Bubbles
    bubbleStyle: 'rounded',
    showAvatar: true,
    showTimestamp: false,
    
    // Behavior
    welcomeMessage: 'नमस्ते! मैं Vidur हूं। मैं आपकी कैसे मदद कर सकता हूं?',
    placeholderText: 'अपना सवाल यहां टाइप करें...',
    language: 'hi',
    enableTypingIndicator: true,
    enableSoundNotifications: false,
  });

  const [copied, setCopied] = useState(false);

  const toggleSection = (section) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const updateConfig = (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  const copyConfig = () => {
    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Chatbot Settings
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Customize your multilingual chatbot's appearance and behavior
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Settings Panel */}
          <div className="space-y-4">
            {/* Branding Section */}
            <SettingSection
              title="Branding & Identity"
              icon={PiUserCircleBold}
              isOpen={openSections.branding}
              onToggle={() => toggleSection('branding')}
            >
              <div className="space-y-4">
                <InputField
                  label="Chatbot Name"
                  value={config.botName}
                  onChange={(val) => updateConfig('botName', val)}
                  placeholder="Enter chatbot name"
                />
                <TextArea
                  label="Description"
                  value={config.botDescription}
                  onChange={(val) => updateConfig('botDescription', val)}
                  placeholder="Brief description of your chatbot"
                  rows={2}
                />
                <InputField
                  label="Avatar Text"
                  value={config.botAvatar}
                  onChange={(val) => updateConfig('botAvatar', val)}
                  placeholder="V"
                />
              </div>
            </SettingSection>

            {/* Appearance Section */}
            <SettingSection
              title="Colors & Appearance"
              icon={PiPaletteBold}
              isOpen={openSections.appearance}
              onToggle={() => toggleSection('appearance')}
            >
              <div className="space-y-4">
                <ColorPicker
                  label="Primary Color"
                  value={config.primaryColor}
                  onChange={(val) => updateConfig('primaryColor', val)}
                />
                <ColorPicker
                  label="Bot Bubble Color"
                  value={config.botBubbleColor}
                  onChange={(val) => updateConfig('botBubbleColor', val)}
                />
                <ColorPicker
                  label="Bot Text Color"
                  value={config.botTextColor}
                  onChange={(val) => updateConfig('botTextColor', val)}
                />
                <ColorPicker
                  label="User Bubble Color"
                  value={config.userBubbleColor}
                  onChange={(val) => updateConfig('userBubbleColor', val)}
                />
                <ColorPicker
                  label="User Text Color"
                  value={config.userTextColor}
                  onChange={(val) => updateConfig('userTextColor', val)}
                />
              </div>
            </SettingSection>

            {/* Typography & Chat Bubbles */}
            <SettingSection
              title="Typography & Chat Bubbles"
              icon={PiTextAaBold}
              isOpen={openSections.chat}
              onToggle={() => toggleSection('chat')}
            >
              <div className="space-y-4">
                <SelectField
                  label="Font Family"
                  value={config.fontFamily}
                  onChange={(val) => updateConfig('fontFamily', val)}
                  options={[
                    { value: 'system-ui', label: 'System UI' },
                    { value: 'Inter', label: 'Inter' },
                    { value: 'Roboto', label: 'Roboto' },
                    { value: 'Arial', label: 'Arial' },
                  ]}
                />
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Font Size: {config.fontSize}px
                  </label>
                  <input
                    type="range"
                    min="12"
                    max="18"
                    value={config.fontSize}
                    onChange={(e) => updateConfig('fontSize', parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
                <SelectField
                  label="Bubble Style"
                  value={config.bubbleStyle}
                  onChange={(val) => updateConfig('bubbleStyle', val)}
                  options={[
                    { value: 'rounded', label: 'Rounded' },
                    { value: 'square', label: 'Square' },
                    { value: 'pill', label: 'Pill' },
                  ]}
                />
              </div>
            </SettingSection>

            {/* Behavior Settings */}
            <SettingSection
              title="Behavior & Messages"
              icon={PiChatCircleBold}
              isOpen={openSections.behavior}
              onToggle={() => toggleSection('behavior')}
            >
              <div className="space-y-4">
                <TextArea
                  label="Welcome Message"
                  value={config.welcomeMessage}
                  onChange={(val) => updateConfig('welcomeMessage', val)}
                  placeholder="Enter welcome message"
                  rows={3}
                />
                <InputField
                  label="Input Placeholder"
                  value={config.placeholderText}
                  onChange={(val) => updateConfig('placeholderText', val)}
                  placeholder="Type your message..."
                />
                <SelectField
                  label="Default Language"
                  value={config.language}
                  onChange={(val) => updateConfig('language', val)}
                  options={[
                    { value: 'hi', label: 'Hindi' },
                    { value: 'en', label: 'English' },
                    { value: 'bn', label: 'Bengali' },
                    { value: 'ta', label: 'Tamil' },
                    { value: 'te', label: 'Telugu' },
                    { value: 'mr', label: 'Marathi' },
                  ]}
                />
              </div>
            </SettingSection>
          </div>

          {/* Preview Panel */}
          <div className="lg:sticky lg:top-8 lg:self-start">
            <div className="rounded-lg border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-4 flex items-center gap-2">
                <PiEyeBold className="text-xl text-brand-500" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Live Preview
                </h2>
              </div>
              <ChatPreview config={config} />

              {/* Export Config */}
              <div className="mt-6 space-y-3">
                <button
                  onClick={copyConfig}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-brand-600"
                >
                  {copied ? (
                    <>
                      <PiCheckBold /> Configuration Copied!
                    </>
                  ) : (
                    <>
                      <PiCodeBold /> Copy JSON Configuration
                    </>
                  )}
                </button>

                <details className="rounded-lg border border-gray-200 dark:border-gray-800" open>
                  <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                    View JSON Configuration
                  </summary>
                  <div className="border-t border-gray-200 p-4 dark:border-gray-800">
                    <pre className="overflow-auto rounded bg-gray-100 p-3 text-xs dark:bg-gray-950 dark:text-gray-300">
                      {JSON.stringify(config, null, 2)}
                    </pre>
                  </div>
                </details>
              </div>
            </div>
          </div>
        </div>
    </>
  );
}