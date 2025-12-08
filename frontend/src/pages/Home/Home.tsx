import { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';

import Logo from '../../Components/common/Logo';
import { 
  FiMessageSquare, 
  FiGlobe, 
  FiZap, 
  FiFileText, 
  FiUsers, 
  FiShield,
  FiMail,
  FiMenu,
  FiX,
  FiCheck,
  FiArrowRight,
  FiUpload,
  FiLink,
  FiBarChart,
  FiExternalLink
} from 'react-icons/fi';
import grid_img from "./../../assets/grid-01.svg"
import ThemeToggle from '../../Components/common/ThemeToggler';

// Navigation
const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <Logo variant="icon" size="md" useImage={true} />
          </div>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              Home
            </Link>
            <Link to="#features" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              Features
            </Link>
            <Link to="#how-it-works" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              How It Works
            </Link>
            <Link to="/docs" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
              <div className='flex items-center gap-1.5'>
                <p>Docs</p>
                <FiExternalLink/>
              </div>
            </Link>
            <NavLink to={'/signin'} className="px-4 py-2 text-sm font-medium  text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-brand-300 dark:hover:border-brand-700 transition-all shadow-lg hover:shadow-xl">
              Sign In
            </NavLink>
            <NavLink to={'/signup'} className="px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-colors shadow-lg shadow-brand-500/30">
              Get Started
            </NavLink>
            <ThemeToggle variant='outline'/>
          </div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800"
        >
          <div className="px-4 py-4 space-y-3">
            <Link to="/" className="block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              Home
            </Link>
            <Link to="#features" className="block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              Features
            </Link>
            <Link to="#how-it-works" className="block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              How It Works
            </Link>
            <Link to="/docs" className="block px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              Docs
            </Link>
            <NavLink to={'/signin'} className="w-full block text-center px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              Sign In
            </NavLink>
            <NavLink to={'/signup'} className="w-full block text-center px-4 py-2 text-sm font-medium text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-colors">
              Get Started
            </NavLink>
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
};

import { AnimatePresence } from 'framer-motion';
import { FiSend } from 'react-icons/fi';

// Chat messages data with multilingual support
const chatMessages = [
  { id: 1, text: "Hello! I need help with my college fees", lang: "English", sender: "user" },
  { id: 2, text: "Sure! I'd be happy to help. What would you like to know?", lang: "English", sender: "bot" },
  { id: 3, text: "मेरी फीस का भुगतान कब तक करना है?", lang: "Hindi", sender: "user" },
  { id: 4, text: "आपकी फीस का अंतिम भुगतान 15 दिसंबर तक है।", lang: "Hindi", sender: "bot" },
  { id: 5, text: "¿Cuándo son los exámenes finales?", lang: "Spanish", sender: "user" },
  { id: 6, text: "Los exámenes finales comienzan el 20 de diciembre.", lang: "Spanish", sender: "bot" },
];

// Floating Chat Button Component
const FloatingChatButton = ({ onClick, isOpen }) => {
  return (
    <motion.button
      onClick={onClick}
      className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full shadow-2xl flex items-center justify-center z-50 hover:shadow-purple-500/50 transition-shadow"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      animate={isOpen ? { scale: 0 } : { scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <FiMessageSquare className="w-7 h-7 text-white" />
      <motion.div
        className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
      />
    </motion.button>
  );
};

// Animated Cursor Component
const AnimatedCursor = ({ show, position }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1, x: position.x, y: position.y }}
          exit={{ opacity: 0, scale: 0 }}
          className="fixed pointer-events-none z-[60]"
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
        >
          <div className="relative">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 3L19 12L12 13L9 19L5 3Z"
                fill="#3B82F6"
                stroke="white"
                strokeWidth="1.5"
              />
            </svg>
            <motion.div
              className="absolute -top-8 left-6 bg-gray-900 text-white px-3 py-1 rounded-lg text-sm whitespace-nowrap"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              User
              <div className="absolute bottom-0 left-2 transform translate-y-1/2 rotate-45 w-2 h-2 bg-gray-900" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Chat Window Component
const ChatWindow = ({ isOpen, onClose, messages, currentMessageIndex }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          className="fixed bottom-8 right-8 w-96 h-[500px] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 z-50 flex flex-col overflow-hidden"
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <FiMessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold">College Assistant</h3>
                <p className="text-xs text-white/80">Online</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-800/50">
            {messages.slice(0, currentMessageIndex + 1).map((msg, index) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: index * 0.3 }}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] px-4 py-3 rounded-2xl ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-br-sm'
                      : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-sm shadow-md'
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.sender === 'user' ? 'text-white/70' : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {msg.lang}
                  </p>
                </div>
              </motion.div>
            ))}

            {/* Typing Indicator */}
            {currentMessageIndex < messages.length - 1 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="bg-white dark:bg-gray-700 px-4 py-3 rounded-2xl rounded-bl-sm shadow-md">
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                        animate={{ y: [0, -8, 0] }}
                        transition={{
                          duration: 0.6,
                          repeat: Infinity,
                          delay: i * 0.2,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type your message..."
                className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 dark:text-gray-200"
              />
              <button className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center hover:shadow-lg transition-shadow">
                <FiSend className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Main Demo Component
const ChatAnimationDemo = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showCursor, setShowCursor] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [currentMessageIndex, setCurrentMessageIndex] = useState(-1);
  const [animationPhase, setAnimationPhase] = useState('idle');

  useEffect(() => {
    const runAnimation = async () => {
      // Wait initial delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Show cursor and move to button
      setShowCursor(true);
      setAnimationPhase('moving-to-button');
      
      await new Promise(resolve => setTimeout(resolve, 500));
      setCursorPosition({ x: window.innerWidth - 100, y: window.innerHeight - 100 });
      
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Click button - open chat
      setIsOpen(true);
      setShowCursor(false);
      setAnimationPhase('chat-open');
      
      await new Promise(resolve => setTimeout(resolve, 800));

      // Show messages one by one
      for (let i = 0; i < chatMessages.length; i++) {
        setCurrentMessageIndex(i);
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      // Wait before closing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Close chat
      setIsOpen(false);
      setCurrentMessageIndex(-1);
      setAnimationPhase('idle');

      // Wait before restarting
      await new Promise(resolve => setTimeout(resolve, 2000));
    };

    const loop = async () => {
      while (true) {
        await runAnimation();
      }
    };

    loop();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.8 }}
      className="mt-16 relative"
    >
      <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
        {/* Browser Header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
          <div className="ml-4 text-xs text-gray-500 dark:text-gray-400">
            college-portal.edu
          </div>
        </div>

        {/* Browser Content */}
        <div className="relative p-8 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 min-h-[500px]">
          {/* Floating Chat Button */}
          <FloatingChatButton isOpen={isOpen} onClick={() => setIsOpen(!isOpen)} />

          {/* Animated Cursor */}
          <AnimatedCursor show={showCursor} position={cursorPosition} />

          {/* Chat Window */}
          <ChatWindow
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            messages={chatMessages}
            currentMessageIndex={currentMessageIndex}
          />

          {/* Demo Content */}
          <div className="text-center py-12">
            <FiMessageSquare className="w-20 h-20 mx-auto text-blue-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-2">
              Interactive Chat Demo
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Watch the automated chat animation
            </p>
            <div className="mt-8 flex justify-center gap-2">
              {['English', 'हिंदी', 'Español'].map((lang, i) => (
                <motion.span
                  key={lang}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm"
                >
                  {lang}
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Glow Effects */}
      <div className="absolute -bottom-6 -right-6 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl"></div>
      <div className="absolute -top-6 -left-6 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl"></div>
    </motion.div>
  );
};


// Hero Section
const Hero = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-50 via-white to-brand-50/30 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 pt-16">
      <div className="absolute inset-0 bg-grid-pattern opacity-80"></div>
 
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50 dark:bg-brand-500/10 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-400 text-sm font-medium mb-6"
          >
            <FiZap size={16} />
            <span>Lightning-fast multilingual responses</span>
          </motion.div>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            Break Language Barriers
            <br />
            <span className="bg-gradient-to-r from-brand-500 to-brand-600 bg-clip-text text-transparent">
              Answer Every Query
            </span>
          </h1>

          <p className="text-xl text-gray-600 dark:text-gray-400 mb-10 max-w-3xl mx-auto leading-relaxed">
            NeuraLearn is your intelligent multilingual chatbot that understands 5+ regional languages, 
            processes documents instantly, and integrates seamlessly into your website or messaging platforms.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <button className="group px-8 py-4 text-base font-semibold text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-all shadow-xl shadow-brand-500/30 hover:shadow-2xl hover:shadow-brand-500/40 hover:-translate-y-0.5 flex items-center gap-2">
              Start Free Trial
              <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="px-8 py-4 text-base font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-brand-300 dark:hover:border-brand-700 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5">
              Watch Demo
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <FiCheck className="text-green-500" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <FiCheck className="text-green-500" />
              <span>5 minutes setup</span>
            </div>
            <div className="flex items-center gap-2">
              <FiCheck className="text-green-500" />
              <span>24/7 support</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="mt-16 relative"
        >
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
            </div>
            <div className="p-8 bg-gradient-to-br from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 min-h-[400px] flex items-center justify-center">
              <div className="text-center">
                <FiMessageSquare className="w-20 h-20 mx-auto text-brand-500 mb-4" />
                <p className="text-gray-600 dark:text-gray-400">Interactive chat demo preview</p>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-6 -right-6 w-72 h-72 bg-brand-500/10 rounded-full blur-3xl"></div>
          <div className="absolute -top-6 -left-6 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl"></div>
        </motion.div>
        <div className="relative">
          {/* <ChatAnimationDemo/> */}
        </div>
      </div>
    </section>
  );
};

// Features Section
const Features = () => {
  const features = [
    {
      icon: <FiGlobe />,
      title: 'Multilingual Support',
      description: 'Understands and responds in 5+ regional languages including Hindi, English, and local dialects.',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: <FiZap />,
      title: 'Ultra-Low Latency',
      description: 'Lightning-fast responses with optimized AI models ensuring real-time conversations.',
      color: 'from-yellow-500 to-orange-500'
    },
    {
      icon: <FiFileText />,
      title: 'Document Intelligence',
      description: 'Upload PDFs, docs, and FAQs. NeuraLearn extracts and answers from your knowledge base instantly.',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: <FiUsers />,
      title: 'Context Management',
      description: 'Maintains conversation context across multiple turns for natural, flowing interactions.',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: <FiShield />,
      title: 'Privacy First',
      description: 'Your data stays secure with enterprise-grade encryption and compliance standards.',
      color: 'from-red-500 to-rose-500'
    },
    {
      icon: <FiBarChart />,
      title: 'Analytics & Logs',
      description: 'Daily conversation logs and insights to continuously improve your chatbot performance.',
      color: 'from-indigo-500 to-blue-500'
    }
  ];

  return (
    <section id="features" className="py-24 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Powerful Features for Modern Communication
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            Everything you need to deploy an intelligent, multilingual chatbot that serves your users 24/7
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative"
            >
              <div className="h-full p-8 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800/50 hover:border-brand-300 dark:hover:border-brand-700 transition-all hover:shadow-xl hover:-translate-y-1">
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center text-white text-2xl mb-4 shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

// How It Works Section
const HowItWorks = () => {
  const steps = [
    {
      number: '01',
      icon: <FiUsers />,
      title: 'Create Workspaces',
      description: 'Sign up and create your workspace in seconds. Assign Role to team members and set permissions.'
    },
    {
      number: '02',
      icon: <FiUpload />,
      title: 'Upload Documents',
      description: 'Upload FAQs, PDFs, and documents. Our AI processes and creates a knowledge base automatically.'
    },
    {
      number: '03',
      icon: <FiLink />,
      title: 'Generate Embed Code',
      description: 'Get your unique embed link and add it to your website, Telegram, or WhatsApp in one click.'
    },
    {
      number: '04',
      icon: <FiMessageSquare />,
      title: 'Start Chatting',
      description: 'Your multilingual chatbot is live! Users can ask questions in their preferred language 24/7.'
    }
  ];

  return (
    <section id="how-it-works" className="py-24 bg-gradient-to-br from-gray-50 to-brand-50/20 dark:from-gray-800 dark:to-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Get Started in 4 Simple Steps
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            From setup to deployment in less than 5 minutes
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-brand-500/50 to-transparent -translate-x-4"></div>
              )}
              <div className="relative p-6 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-brand-300 dark:hover:border-brand-700 transition-all hover:shadow-xl">
                <div className="absolute -top-4 -left-4 w-12 h-12 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                  {step.number}
                </div>
                <div className="w-12 h-12 rounded-lg bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-600 dark:text-brand-400 text-2xl mb-4 mt-4">
                  {step.icon}
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <button className="group px-8 py-4 text-base font-semibold text-white bg-brand-500 rounded-lg hover:bg-brand-600 transition-all shadow-xl shadow-brand-500/30 hover:shadow-2xl hover:shadow-brand-500/40 hover:-translate-y-0.5 inline-flex items-center gap-2">
            Start Building Now
            <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>
      </div>
    </section>
  );
};


// CTA Section
const CTA = () => {
  return (
    <section className="py-24 bg-gradient-to-br from-brand-500 to-brand-600 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Chatbot ?
          </h2>
          <p className="text-xl text-brand-50 mb-10 max-w-3xl mx-auto">
            Join hundreds of organizations using NeuraLearn to provide instant, multilingual support to their users.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button className="group px-8 py-4 text-base font-semibold text-brand-600 bg-white rounded-lg hover:bg-gray-50 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5 inline-flex items-center gap-2">
              Get Started for Free
              <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Footer Component
const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-2">
              <Logo variant="icon" size="md" useImage={true} />
          </div>

            </div>
            <p className="text-sm mb-4">
              Breaking language barriers with intelligent, multilingual chatbots.
            </p>
            <div className="flex gap-4">
              <a href="mailto:neuralearnai@gmail.com" className="hover:text-brand-400 transition-colors">
                <FiMail size={20} />
              </a>
            </div>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-brand-400 transition-colors">Features</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Pricing</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Integrations</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">API Docs</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-brand-400 transition-colors">About</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Blog</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-brand-400 transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Cookie Policy</a></li>
            </ul>
          </div>
        </div>
        <div className="pt-8 border-t border-gray-800 text-center text-sm">
        <p>© {new Date().getFullYear()} NeuraLearn. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

// Main App Component
const Home = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <Navigation />
      <Hero />
      <Features />
      <HowItWorks />
      <CTA />
      <Footer />
    </div>
  );
};

export default Home;