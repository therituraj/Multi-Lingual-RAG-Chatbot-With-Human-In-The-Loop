import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PiChartLineUpBold, 
  PiChatsBold, 
  PiUsersBold, 
  PiFileBold,
  PiGlobeBold,
  PiWarningBold,
  PiCheckCircleBold,
  PiClockBold,
  PiTrendUpBold,
  PiDotsThreeVerticalBold,
  PiCaretDownBold,
  PiPlusBold,
  PiDownloadBold,
  PiLinkBold,
  PiRobotBold,
  PiBookOpenBold
} from "react-icons/pi";

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, change, trend }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
  >
    <div className="flex items-start justify-between">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/10">
        <Icon className="h-6 w-6 text-brand-600 dark:text-brand-400" />
      </div>
      {change && (
        <div className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium ${
          trend === 'up' 
            ? 'bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400'
            : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'
        }`}>
          <PiTrendUpBold className={trend === 'down' ? 'rotate-180' : ''} />
          {change}
        </div>
      )}
    </div>
    <div className="mt-4">
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
      <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{label}</p>
    </div>
  </motion.div>
);

// Frequent Questions Component
const FrequentQuestions = ({ questions }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
  >
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        Most Asked Questions
      </h3>
      <PiChartLineUpBold className="h-5 w-5 text-gray-400" />
    </div>
    <div className="space-y-3">
      {questions.map((q, idx) => (
        <div key={idx} className="flex items-start gap-3 rounded-lg border border-gray-100 p-3 dark:border-gray-800">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-brand-50 text-sm font-semibold text-brand-600 dark:bg-brand-500/10 dark:text-brand-400">
            {idx + 1}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2">
              {q.question}
            </p>
            <div className="mt-1 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span>{q.count} asks</span>
              <span>•</span>
              <span className="truncate">{q.language}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  </motion.div>
);

// Human Fallback Component
const HumanFallback = ({ fallbacks }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: 0.1 }}
    className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
  >
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        Requires Human Support
      </h3>
      <PiWarningBold className="h-5 w-5 text-orange-500" />
    </div>
    <div className="space-y-3">
      {fallbacks.map((item, idx) => (
        <div key={idx} className="rounded-lg border border-orange-100 bg-orange-50/50 p-3 dark:border-orange-900/50 dark:bg-orange-500/5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2">
                {item.question}
              </p>
              <div className="mt-2 flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                <PiClockBold className="h-3 w-3" />
                <span>{item.time}</span>
                <span>•</span>
                <span>{item.user}</span>
              </div>
            </div>
            <button className="flex-shrink-0 rounded-md bg-brand-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-600">
              Respond
            </button>
          </div>
        </div>
      ))}
    </div>
  </motion.div>
);

// Language Distribution Component
const LanguageDistribution = ({ languages }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.2 }}
    className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
  >
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
      Language Distribution
    </h3>
    <div className="space-y-4">
      {languages.map((lang, idx) => (
        <div key={idx}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {lang.name}
            </span>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {lang.percentage}%
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-gray-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${lang.percentage}%` }}
              transition={{ duration: 0.8, delay: idx * 0.1 }}
              className="h-full rounded-full bg-brand-500"
            />
          </div>
        </div>
      ))}
    </div>
  </motion.div>
);

// Knowledge Base Component
const KnowledgeBase = ({ documents }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.3 }}
    className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
  >
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        Knowledge Base
      </h3>
      <button className="flex items-center gap-2 rounded-lg bg-brand-500 px-3 py-2 text-sm font-medium text-white hover:bg-brand-600">
        <PiPlusBold />
        Add Document
      </button>
    </div>
    <div className="space-y-2">
      {documents.map((doc, idx) => (
        <div key={idx} className="flex items-center justify-between rounded-lg border border-gray-100 p-3 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-white/[0.03]">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800">
              <PiFileBold className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {doc.name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {doc.size} • Uploaded {doc.uploaded}
              </p>
            </div>
          </div>
          <button className="flex-shrink-0 rounded-md p-2 hover:bg-gray-100 dark:hover:bg-gray-800">
            <PiDotsThreeVerticalBold className="h-4 w-4 text-gray-500" />
          </button>
        </div>
      ))}
    </div>
  </motion.div>
);

// Active Chatbots Component
const ActiveChatbots = ({ chatbots }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.4 }}
    className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
  >
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        Active Chatbots
      </h3>
      <button className="flex items-center gap-2 rounded-lg bg-brand-500 px-3 py-2 text-sm font-medium text-white hover:bg-brand-600">
        <PiPlusBold />
        Create Bot
      </button>
    </div>
    <div className="grid gap-3">
      {chatbots.map((bot, idx) => (
        <div key={idx} className="rounded-lg border border-gray-100 p-4 dark:border-gray-800">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-500/10">
                <PiRobotBold className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                  {bot.name}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {bot.description}
                </p>
                <div className="mt-2 flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
                  <span className="flex items-center gap-1">
                    <PiChatsBold className="h-3 w-3" />
                    {bot.conversations} chats
                  </span>
                  <span className="flex items-center gap-1">
                    <PiCheckCircleBold className="h-3 w-3 text-green-500" />
                    {bot.resolved}% resolved
                  </span>
                </div>
              </div>
            </div>
            <button className="rounded-md p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800">
              <PiLinkBold className="h-4 w-4 text-gray-500" />
            </button>
          </div>
        </div>
      ))}
    </div>
  </motion.div>
);

// Response Time Chart Component
const ResponseTimeChart = () => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const data = [2.3, 1.8, 2.1, 1.5, 2.0, 1.9, 1.7];
  const maxValue = Math.max(...data);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="rounded-xl border border-gray-200 bg-white p-6 shadow-theme-xs dark:border-gray-800 dark:bg-gray-900"
    >
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Avg Response Time (seconds)
      </h3>
      <div className="flex items-end justify-between gap-2 h-40">
        {days.map((day, idx) => (
          <div key={idx} className="flex flex-col items-center flex-1 gap-2">
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(data[idx] / maxValue) * 100}%` }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="w-full rounded-t-md bg-brand-500 dark:bg-brand-400 relative group"
            >
              <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap">
                {data[idx]}s
              </div>
            </motion.div>
            <span className="text-xs text-gray-600 dark:text-gray-400">{day}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

// Main Dashboard Component
const Dashboard = () => {
  const [selectedOrg, setSelectedOrg] = useState({ name: 'Campus Central', id: '1' });
  
  // Sample data
  const stats = [
    { icon: PiChatsBold, label: 'Total Conversations', value: '12,458', change: '+12.5%', trend: 'up' },
    { icon: PiUsersBold, label: 'Active Users', value: '3,247', change: '+8.2%', trend: 'up' },
    { icon: PiCheckCircleBold, label: 'Resolution Rate', value: '94.3%', change: '+2.1%', trend: 'up' },
    { icon: PiClockBold, label: 'Avg Response Time', value: '1.8s', change: '-0.3s', trend: 'up' },
  ];

  const frequentQuestions = [
    { question: 'What are the fee payment deadlines?', count: 234, language: 'Hindi, English' },
    { question: 'How do I apply for scholarships?', count: 189, language: 'English' },
    { question: 'Where can I find the exam timetable?', count: 167, language: 'Hindi' },
    { question: 'What documents needed for admission?', count: 145, language: 'Hindi, Marathi' },
    { question: 'How to access digital library?', count: 132, language: 'English' },
  ];

  const fallbacks = [
    { question: 'Need help with admission withdrawal process', time: '5 min ago', user: 'Student #2847' },
    { question: 'Special case: Fee waiver for medical emergency', time: '12 min ago', user: 'Student #3901' },
    { question: 'Certificate issuance taking too long', time: '23 min ago', user: 'Student #1256' },
  ];

  const languages = [
    { name: 'Hindi', percentage: 42 },
    { name: 'English', percentage: 35 },
    { name: 'Marathi', percentage: 15 },
    { name: 'Tamil', percentage: 5 },
    { name: 'Others', percentage: 3 },
  ];

  const documents = [
    { name: 'Student Handbook 2024.pdf', size: '2.4 MB', uploaded: '2 days ago' },
    { name: 'Fee Structure & Deadlines.pdf', size: '856 KB', uploaded: '1 week ago' },
    { name: 'Scholarship Guidelines.pdf', size: '1.2 MB', uploaded: '2 weeks ago' },
    { name: 'Academic Calendar.pdf', size: '445 KB', uploaded: '3 weeks ago' },
  ];

  const chatbots = [
    { name: 'Admission Assistant', description: 'Handles admission queries', conversations: 4523, resolved: 96 },
    { name: 'Fee & Finance Helper', description: 'Fee payment and financial queries', conversations: 3891, resolved: 93 },
    { name: 'Academic Guide', description: 'Course and timetable information', conversations: 2844, resolved: 95 },
  ];

  return (
    <>
      <main>
        {/* Organization Info */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {selectedOrg.name} Dashboard
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Monitor your chatbot performance and user interactions
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat, idx) => (
            <StatCard key={idx} {...stat} />
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            <ResponseTimeChart />
            <LanguageDistribution languages={languages} />
            <KnowledgeBase documents={documents} />
            <ActiveChatbots chatbots={chatbots} />
          </div>

          {/* Right Column - 1/3 width */}
          <div className="space-y-6">
            <FrequentQuestions questions={frequentQuestions} />
            <HumanFallback fallbacks={fallbacks} />
          </div>
        </div>
      </main>
    </>
  );
};

export default Dashboard;