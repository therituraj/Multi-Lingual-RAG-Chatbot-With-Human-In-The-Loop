// chatbot-widget.js
// Place this file in: frontend/public/chatbot-widget.js
// This is a standalone widget that can be embedded on any website

(function() {
  'use strict';

  // Get configuration from window object
  const config = window.chatbotConfig;
  
  if (!config) {
    console.error('Chatbot Error: window.chatbotConfig not found. Please include config before loading widget.');
    return;
  }

  if (!config.apiKey || !config.chatbotId || !config.baseUrl) {
    console.error('Chatbot Error: Missing required config (apiKey, chatbotId, or baseUrl)');
    return;
  }

  // Main ChatbotWidget class
  class ChatbotWidget {
    constructor() {
      this.apiKey = config.apiKey;
      this.chatbotId = config.chatbotId;
      this.baseUrl = config.baseUrl;
      this.sessionId = this.getOrCreateSessionId();
      this.isOpen = false;
      this.uiConfig = null;
      this.isLoading = false;
      this.messageHistory = [];
      
      this.init();
    }

    // Get or create session ID (persists in localStorage)
    getOrCreateSessionId() {
      const storageKey = `chatbot_session_${this.chatbotId}`;
      let sessionId = localStorage.getItem(storageKey);
      
      if (!sessionId) {
        sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem(storageKey, sessionId);
      }
      
      return sessionId;
    }

    // Initialize widget
    async init() {
      try {
        // Fetch UI configuration from backend
        await this.fetchConfig();
        
        // Create widget DOM elements
        this.createWidget();
        
        // Attach event listeners
        this.attachEventListeners();
        
        // Load chat history if exists
        this.loadChatHistory();
        
        console.log('Chatbot widget initialized successfully');
      } catch (error) {
        console.error('Chatbot initialization error:', error);
      }
    }

    // Fetch UI configuration from API
    async fetchConfig() {
      try {
        const response = await fetch(`${this.baseUrl}/chatbot/config/${this.apiKey}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch chatbot configuration');
        }
        
        const data = await response.json();
        this.uiConfig = data.ui_config || this.getDefaultConfig();
      } catch (error) {
        console.error('Error fetching config:', error);
        this.uiConfig = this.getDefaultConfig();
      }
    }

    // Default UI configuration
    getDefaultConfig() {
      return {
        headerColor: '#2563eb',
        buttonColor: '#2563eb',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        borderRadius: '12px',
        position: 'bottom-right',
        botName: 'Chat Support'
      };
    }

    // Create widget HTML and styles
    createWidget() {
      // Inject CSS styles
      this.injectStyles();
      
      // Create floating button
      this.createButton();
      
      // Create chat container
      this.createContainer();
    }

    // Inject CSS styles into page
    injectStyles() {
      const style = document.createElement('style');
      style.id = 'chatbot-widget-styles';
      style.textContent = `
        /* Chatbot Widget Styles */
        .chatbot-widget-button {
          position: fixed;
          ${this.uiConfig.position === 'bottom-left' ? 'left: 20px;' : 'right: 20px;'}
          bottom: 20px;
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: ${this.uiConfig.buttonColor};
          border: none;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          z-index: 999998;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }
        
        .chatbot-widget-button:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
        }
        
        .chatbot-widget-button svg {
          width: 28px;
          height: 28px;
          fill: white;
        }
        
        .chatbot-widget-container {
          position: fixed;
          ${this.uiConfig.position === 'bottom-left' ? 'left: 20px;' : 'right: 20px;'}
          bottom: 90px;
          width: 380px;
          max-width: calc(100vw - 40px);
          height: 550px;
          max-height: calc(100vh - 120px);
          background: white;
          border-radius: ${this.uiConfig.borderRadius};
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
          z-index: 999999;
          display: none;
          flex-direction: column;
          font-family: ${this.uiConfig.fontFamily};
          overflow: hidden;
        }
        
        .chatbot-widget-container.open {
          display: flex;
          animation: slideUp 0.3s ease;
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .chatbot-header {
          background: ${this.uiConfig.headerColor};
          color: white;
          padding: 16px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-shrink: 0;
        }
        
        .chatbot-header h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }
        
        .chatbot-close {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          font-size: 24px;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 4px;
          transition: background 0.2s;
        }
        
        .chatbot-close:hover {
          background: rgba(255, 255, 255, 0.2);
        }
        
        .chatbot-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #f9fafb;
        }
        
        .chatbot-messages::-webkit-scrollbar {
          width: 6px;
        }
        
        .chatbot-messages::-webkit-scrollbar-track {
          background: transparent;
        }
        
        .chatbot-messages::-webkit-scrollbar-thumb {
          background: #d1d5db;
          border-radius: 3px;
        }
        
        .chatbot-message {
          max-width: 80%;
          padding: 10px 14px;
          border-radius: 12px;
          word-wrap: break-word;
          line-height: 1.5;
          font-size: 14px;
          animation: messageSlide 0.3s ease;
        }
        
        @keyframes messageSlide {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .chatbot-message.user {
          background: ${this.uiConfig.buttonColor};
          color: white;
          align-self: flex-end;
          border-bottom-right-radius: 4px;
        }
        
        .chatbot-message.assistant {
          background: white;
          color: #1f2937;
          align-self: flex-start;
          border-bottom-left-radius: 4px;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
        }
        
        .chatbot-message.loading {
          background: white;
          align-self: flex-start;
          padding: 14px;
        }
        
        .chatbot-typing-indicator {
          display: flex;
          gap: 4px;
        }
        
        .chatbot-typing-indicator span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #9ca3af;
          animation: typing 1.4s infinite;
        }
        
        .chatbot-typing-indicator span:nth-child(2) {
          animation-delay: 0.2s;
        }
        
        .chatbot-typing-indicator span:nth-child(3) {
          animation-delay: 0.4s;
        }
        
        @keyframes typing {
          0%, 60%, 100% {
            opacity: 0.3;
            transform: scale(0.8);
          }
          30% {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        .chatbot-input-container {
          padding: 16px;
          background: white;
          border-top: 1px solid #e5e7eb;
          display: flex;
          gap: 8px;
          flex-shrink: 0;
        }
        
        .chatbot-input {
          flex: 1;
          padding: 10px 14px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-family: inherit;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s;
        }
        
        .chatbot-input:focus {
          border-color: ${this.uiConfig.buttonColor};
        }
        
        .chatbot-send {
          padding: 10px 20px;
          background: ${this.uiConfig.buttonColor};
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 500;
          font-size: 14px;
          transition: all 0.2s;
        }
        
        .chatbot-send:hover:not(:disabled) {
          opacity: 0.9;
          transform: translateY(-1px);
        }
        
        .chatbot-send:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .chatbot-welcome {
          text-align: center;
          color: #6b7280;
          font-size: 14px;
          padding: 20px;
        }
        
        /* Mobile responsive */
        @media (max-width: 480px) {
          .chatbot-widget-container {
            width: calc(100vw - 20px);
            height: calc(100vh - 100px);
            left: 10px !important;
            right: 10px !important;
          }
        }
      `;
      
      document.head.appendChild(style);
    }

    // Create floating button
    createButton() {
      const button = document.createElement('button');
      button.className = 'chatbot-widget-button';
      button.setAttribute('aria-label', 'Open chat');
      button.innerHTML = `
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
        </svg>
      `;
      
      document.body.appendChild(button);
      this.button = button;
    }

    // Create chat container
    createContainer() {
      const container = document.createElement('div');
      container.className = 'chatbot-widget-container';
      container.innerHTML = `
        <div class="chatbot-header">
          <h3>${this.uiConfig.botName || 'Chat Support'}</h3>
          <button class="chatbot-close" aria-label="Close chat">×</button>
        </div>
        <div class="chatbot-messages">
          <div class="chatbot-welcome">
            👋 Hi! How can I help you today?
          </div>
        </div>
        <div class="chatbot-input-container">
          <input 
            type="text" 
            class="chatbot-input" 
            placeholder="Type your message..."
            aria-label="Chat message"
          />
          <button class="chatbot-send">Send</button>
        </div>
      `;
      
      document.body.appendChild(container);
      
      this.container = container;
      this.messagesDiv = container.querySelector('.chatbot-messages');
      this.input = container.querySelector('.chatbot-input');
      this.sendButton = container.querySelector('.chatbot-send');
      this.closeButton = container.querySelector('.chatbot-close');
    }

    // Attach event listeners
    attachEventListeners() {
      this.button.addEventListener('click', () => this.toggleWidget());
      this.closeButton.addEventListener('click', () => this.toggleWidget());
      this.sendButton.addEventListener('click', () => this.sendMessage());
      
      this.input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendMessage();
        }
      });
    }

    // Toggle widget open/close
    toggleWidget() {
      this.isOpen = !this.isOpen;
      this.container.classList.toggle('open');
      
      if (this.isOpen) {
        this.input.focus();
      }
    }

    // Add message to chat
    addMessage(message, role) {
      // Remove welcome message if exists
      const welcome = this.messagesDiv.querySelector('.chatbot-welcome');
      if (welcome) {
        welcome.remove();
      }
      
      const messageDiv = document.createElement('div');
      messageDiv.className = `chatbot-message ${role}`;
      messageDiv.textContent = message;
      
      this.messagesDiv.appendChild(messageDiv);
      this.scrollToBottom();
      
      // Save to history
      this.messageHistory.push({ message, role });
      this.saveChatHistory();
    }

    // Show typing indicator
    showTypingIndicator() {
      const typingDiv = document.createElement('div');
      typingDiv.className = 'chatbot-message loading';
      typingDiv.innerHTML = `
        <div class="chatbot-typing-indicator">
          <span></span>
          <span></span>
          <span></span>
        </div>
      `;
      
      this.messagesDiv.appendChild(typingDiv);
      this.scrollToBottom();
      
      return typingDiv;
    }

    // Scroll messages to bottom
    scrollToBottom() {
      this.messagesDiv.scrollTop = this.messagesDiv.scrollHeight;
    }

    // Send message to API
    async sendMessage() {
      const message = this.input.value.trim();
      
      if (!message || this.isLoading) {
        return;
      }
      
      // Add user message
      this.addMessage(message, 'user');
      this.input.value = '';
      this.isLoading = true;
      this.sendButton.disabled = true;
      
      // Show typing indicator
      const typingIndicator = this.showTypingIndicator();
      
      try {
        // Collect metadata
        const metadata = {
          origin_url: window.location.href,
          referrer: document.referrer || 'direct',
          user_agent: navigator.userAgent,
          ip_address: await this.getClientIP(),
          screen_resolution: `${window.screen.width}x${window.screen.height}`,
          language: navigator.language
        };
        
        // Send request to backend
        const response = await fetch(`${this.baseUrl}/chatbot/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            // 'X-API-Key': this.apiKey
          },
          body: JSON.stringify({
            message: message,
            // session_id: this.sessionId,
            // metadata: metadata
          })
        });
        console.log(response)
        // Remove typing indicator
        typingIndicator.remove();
        
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Add assistant response
        this.addMessage(data.response, 'assistant');
        
      } catch (error) {
        console.error('Chat error:', error);
        typingIndicator.remove();
        this.addMessage('Sorry, something went wrong. Please try again.', 'assistant');
      } finally {
        this.isLoading = false;
        this.sendButton.disabled = false;
        this.input.focus();
      }
    }

    // Get client IP address
    async getClientIP() {
      try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
      } catch (error) {
        return 'unknown';
      }
    }

    // Save chat history to localStorage
    saveChatHistory() {
      const storageKey = `chatbot_history_${this.chatbotId}`;
      try {
        localStorage.setItem(storageKey, JSON.stringify(this.messageHistory));
      } catch (error) {
        console.error('Error saving chat history:', error);
      }
    }

    // Load chat history from localStorage
    loadChatHistory() {
      const storageKey = `chatbot_history_${this.chatbotId}`;
      try {
        const history = localStorage.getItem(storageKey);
        if (history) {
          this.messageHistory = JSON.parse(history);
          
          // Display history
          if (this.messageHistory.length > 0) {
            const welcome = this.messagesDiv.querySelector('.chatbot-welcome');
            if (welcome) welcome.remove();
            
            this.messageHistory.forEach(({ message, role }) => {
              const messageDiv = document.createElement('div');
              messageDiv.className = `chatbot-message ${role}`;
              messageDiv.textContent = message;
              this.messagesDiv.appendChild(messageDiv);
            });
            
            this.scrollToBottom();
          }
        }
      } catch (error) {
        console.error('Error loading chat history:', error);
      }
    }
  }

  // Initialize widget when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      new ChatbotWidget();
    });
  } else {
    new ChatbotWidget();
  }

})();