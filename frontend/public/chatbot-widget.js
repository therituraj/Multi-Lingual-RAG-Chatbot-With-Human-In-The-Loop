// Standalone chat widget for any website. See the Integration page for the
// embed code, which sets window.chatbotConfig before loading this file.
(function () {
  'use strict';

  const config = window.chatbotConfig;
  if (!config || !config.apiKey || !config.chatbotId || !config.baseUrl) {
    console.error('Chatbot: window.chatbotConfig needs apiKey, chatbotId and baseUrl.');
    return;
  }

  const MAX_LENGTH = 200; // the backend refuses longer messages
  const REPLY_POLL_MS = 10000;

  const DEFAULT_UI = {
    headerColor: '#2563eb',
    buttonColor: '#2563eb',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    borderRadius: '12px',
    position: 'bottom-right',
    botName: 'Chat Support',
    welcomeMessage: '\u{1F44B} Hi! How can I help you today?'
  };

  const icon = (paths) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const ICONS = {
    chat: icon('<path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 21l2-5.8A8.4 8.4 0 1 1 21 11.5z"/>'),
    close: icon('<path d="M6 9l6 6 6-6"/>'),
    restart: icon('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
    send: icon('<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>'),
    person: icon('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>')
  };

  const STYLES = `
    :host { all: initial; }
    *, *::before, *::after { box-sizing: border-box; }
    [hidden] { display: none !important; }
    button { font: inherit; color: inherit; background: none; border: 0; padding: 0; cursor: pointer; }
    svg { display: block; width: 20px; height: 20px; }
    :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

    .launcher, .panel { position: fixed; z-index: 2147483000; font-family: var(--font); }
    .right { right: 20px; }
    .left { left: 20px; }

    .launcher {
      bottom: 20px; width: 56px; height: 56px; border-radius: 50%;
      display: grid; place-items: center;
      background: var(--accent); color: var(--on-accent);
      box-shadow: 0 6px 20px rgba(15, 23, 42, .25);
      transition: transform .15s ease;
    }
    .launcher:hover { transform: translateY(-2px); }
    .launcher svg { width: 26px; height: 26px; }
    .badge {
      position: absolute; top: -3px; right: -3px; min-width: 20px; height: 20px; padding: 0 5px;
      border-radius: 10px; border: 2px solid #fff; background: #dc2626; color: #fff;
      font-size: 11px; font-weight: 700; line-height: 16px; text-align: center;
    }

    .panel {
      bottom: 88px; width: 384px; max-width: calc(100vw - 40px);
      height: 600px; max-height: calc(100vh - 108px);
      display: flex; flex-direction: column; overflow: hidden;
      border-radius: var(--radius); background: #fff; color: #1e293b;
      font-size: 14px; line-height: 1.5;
      box-shadow: 0 16px 48px rgba(15, 23, 42, .22), 0 0 0 1px rgba(15, 23, 42, .06);
      animation: rise .2s ease-out;
    }
    @keyframes rise { from { opacity: 0; transform: translateY(12px); } }

    header {
      display: flex; align-items: center; gap: 10px; padding: 14px 12px 14px 16px;
      background: var(--header); color: var(--on-header);
    }
    .avatar {
      flex: none; width: 36px; height: 36px; border-radius: 50%;
      display: grid; place-items: center; font-weight: 600;
      background: color-mix(in srgb, currentColor 18%, transparent);
    }
    .title { flex: 1; min-width: 0; }
    .title strong {
      display: block; font-size: 15px; font-weight: 600; line-height: 1.3;
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .title span { font-size: 12px; opacity: .9; }
    header button { width: 34px; height: 34px; border-radius: 8px; display: grid; place-items: center; }
    header button:hover { background: color-mix(in srgb, currentColor 15%, transparent); }
    header button:focus-visible { outline-color: currentColor; }

    .messages {
      flex: 1; overflow-y: auto; overscroll-behavior: contain; padding: 16px;
      display: flex; flex-direction: column; gap: 12px; background: #f8fafc;
    }
    .row { display: flex; flex-direction: column; align-items: flex-start; max-width: 85%; }
    .row.user { align-self: flex-end; align-items: flex-end; }
    .label { display: flex; align-items: center; gap: 4px; margin-bottom: 4px; font-size: 12px; font-weight: 600; color: #047857; }
    .label svg { width: 13px; height: 13px; }
    .bubble {
      max-width: 100%; padding: 10px 14px; border-radius: 16px; border-bottom-left-radius: 4px;
      background: #fff; border: 1px solid #e2e8f0; overflow-wrap: anywhere;
    }
    .user .bubble {
      background: var(--accent); color: var(--on-accent); border-color: transparent;
      border-radius: 16px; border-bottom-right-radius: 4px; white-space: pre-wrap;
    }
    .human .bubble { background: #ecfdf5; border-color: #a7f3d0; }
    .error .bubble { background: #fef2f2; border-color: #fecaca; color: #991b1b; }
    .bubble p, .bubble ul { margin: 0; }
    .bubble > * + * { margin-top: 8px; }
    .bubble ul { padding-inline-start: 18px; }
    .bubble a { color: #1d4ed8; text-decoration: underline; }
    .bubble blockquote {
      margin: 0 0 8px; padding-inline-start: 8px; border-inline-start: 3px solid #6ee7b7;
      color: #475569; font-size: 13px;
    }
    time { margin-top: 4px; font-size: 11px; color: #64748b; }
    .retry { margin-top: 6px; font-size: 13px; font-weight: 600; color: #b91c1c; text-decoration: underline; }

    .typing { display: flex; gap: 4px; padding: 5px 0; }
    .typing i { width: 7px; height: 7px; border-radius: 50%; background: #94a3b8; animation: blink 1.2s infinite; }
    .typing i:nth-child(2) { animation-delay: .15s; }
    .typing i:nth-child(3) { animation-delay: .3s; }
    @keyframes blink { 0%, 60%, 100% { opacity: .35; } 30% { opacity: 1; } }

    .waiting {
      display: flex; align-items: center; gap: 8px; padding: 8px 16px;
      background: #fffbeb; border-top: 1px solid #fde68a; color: #92400e; font-size: 12px;
    }
    .waiting svg { flex: none; width: 15px; height: 15px; }

    form { padding: 12px 12px 8px; border-top: 1px solid #e2e8f0; background: #fff; }
    .field {
      display: flex; align-items: flex-end; gap: 6px; padding: 5px 5px 5px 14px;
      border: 1px solid #cbd5e1; border-radius: 22px;
    }
    .field:focus-within { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
    textarea {
      flex: 1; min-width: 0; height: 32px; max-height: 110px; padding: 5px 0; resize: none;
      border: 0; outline: 0; background: none; color: inherit; font: inherit; line-height: 22px;
    }
    textarea:focus-visible { outline: 0; } /* .field shows the focus instead */
    textarea::placeholder { color: #64748b; }
    .send {
      flex: none; width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center;
      background: var(--accent); color: var(--on-accent);
    }
    .send:disabled { background: #e2e8f0; color: #64748b; cursor: default; }
    .send svg { width: 18px; height: 18px; }
    .below { display: flex; justify-content: space-between; align-items: center; min-height: 28px; padding: 4px 6px 0; font-size: 12px; color: #64748b; }
    .ask-person { display: flex; align-items: center; gap: 5px; padding: 3px 0; font-weight: 500; color: #475569; }
    .ask-person:hover:not(:disabled) { color: #0f172a; text-decoration: underline; }
    .ask-person:disabled { opacity: .5; cursor: default; }
    .ask-person svg { width: 14px; height: 14px; }

    @media (max-width: 480px) {
      .panel {
        inset: 0; width: 100%; max-width: none; height: 100vh; height: 100dvh; max-height: none;
        border-radius: 0;
      }
      .panel:not([hidden]) ~ .launcher { display: none; }
      form { padding-bottom: max(8px, env(safe-area-inset-bottom)); }
      textarea { font-size: 16px; } /* smaller text makes iOS zoom in */
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }
  `;

  // Black or white, whichever is easier to read on the site's chosen colour.
  function textColorOn(color) {
    const context = document.createElement('canvas').getContext('2d');
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b] = Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3), (value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.3 ? '#0f172a' : '#ffffff';
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  // Bold text and links. Builds nodes instead of HTML, so an answer can never
  // run code on the page.
  function appendInline(parent, text) {
    const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)\]।])/g;
    let last = 0;
    for (const match of text.matchAll(pattern)) {
      parent.append(text.slice(last, match.index));
      last = match.index + match[0].length;
      if (match[1]) {
        parent.append(element('strong', '', match[1]));
      } else {
        const link = element('a', '', match[2] || match[4]);
        link.href = match[3] || match[4];
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        parent.append(link);
      }
    }
    parent.append(text.slice(last));
  }

  function appendFormatted(parent, text) {
    let list = null;
    for (const line of text.split('\n')) {
      const bullet = line.match(/^\s*[-*•]\s+(.*)/);
      if (bullet) {
        if (!list) {
          list = element('ul');
          parent.append(list);
        }
        const item = element('li');
        appendInline(item, bullet[1]);
        list.append(item);
      } else {
        list = null;
        if (!line.trim()) continue;
        const paragraph = element('p');
        appendInline(paragraph, line.replace(/^#{1,6}\s+/, ''));
        parent.append(paragraph);
      }
    }
  }

  class ChatbotWidget {
    constructor() {
      this.baseUrl = config.baseUrl.replace(/\/$/, '');
      this.isOpen = false;
      this.isLoading = false;
      this.unread = 0;
      this.sessionId = this.read('session') || this.newSession();
      this.history = this.read('history') || [];
      this.start();
    }

    // Saved per browser tab, so a page reload keeps the conversation.
    read(name) {
      const saved = sessionStorage.getItem(`chatbot_${name}_${config.chatbotId}`);
      try {
        return JSON.parse(saved);
      } catch {
        return name === 'session' ? saved : null;
      }
    }

    write(name, value) {
      try {
        sessionStorage.setItem(`chatbot_${name}_${config.chatbotId}`, JSON.stringify(value));
      } catch (error) {
        console.error('Chatbot: could not save the chat:', error);
      }
    }

    newSession() {
      const id = `session_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
      this.write('session', id);
      return id;
    }

    async start() {
      this.ui = { ...DEFAULT_UI };
      try {
        const response = await fetch(`${this.baseUrl}/widget/config/${config.apiKey}`);
        if (!response.ok) throw new Error(`status ${response.status}`);
        const data = await response.json();
        Object.assign(this.ui, data.ui_config);
        this.workspaceId = data.workspace_id;
      } catch (error) {
        console.error('Chatbot: could not load the settings:', error);
      }
      this.build();
      this.renderHistory();
      this.updateWaiting();
      this.startReplyPolling();
    }

    build() {
      const { ui } = this;
      const host = element('div');
      host.id = 'chatbot-widget';
      // The site's own CSS can't reach inside a shadow root.
      this.root = host.attachShadow({ mode: 'open' });
      const side = ui.position === 'bottom-left' ? 'left' : 'right';
      this.root.innerHTML = `
        <style>${STYLES}</style>
        <section class="panel ${side}" role="dialog" aria-labelledby="name" hidden>
          <header>
            <div class="avatar" aria-hidden="true"></div>
            <div class="title"><strong id="name"></strong><span>Ask in any language</span></div>
            <button type="button" class="restart" aria-label="Start a new chat" title="Start a new chat">${ICONS.restart}</button>
            <button type="button" class="close" aria-label="Close chat" title="Close chat">${ICONS.close}</button>
          </header>
          <div class="messages" role="log" aria-live="polite" tabindex="0" aria-label="Messages"></div>
          <div class="waiting" role="status" hidden>${ICONS.person}<span></span></div>
          <form>
            <div class="field">
              <textarea rows="1" maxlength="${MAX_LENGTH}" dir="auto" placeholder="Type your question…" aria-label="Your question"></textarea>
              <button class="send" aria-label="Send" disabled>${ICONS.send}</button>
            </div>
            <div class="below">
              <button type="button" class="ask-person">${ICONS.person}Talk to a person</button>
              <span class="counter"></span>
            </div>
          </form>
        </section>
        <button type="button" class="launcher ${side}" aria-label="Open chat" aria-expanded="false">
          <span class="launcher-icon">${ICONS.chat}</span><span class="badge" hidden></span>
        </button>`;

      const find = (selector) => this.root.querySelector(selector);
      this.panel = find('.panel');
      this.messages = find('.messages');
      this.waiting = find('.waiting');
      this.input = find('textarea');
      this.send = find('.send');
      this.counter = find('.counter');
      this.launcher = find('.launcher');
      this.badge = find('.badge');
      this.askPerson = find('.ask-person');
      this.restart = find('.restart');

      host.style.setProperty('--accent', ui.buttonColor);
      host.style.setProperty('--header', ui.headerColor);
      host.style.setProperty('--on-accent', textColorOn(ui.buttonColor));
      host.style.setProperty('--on-header', textColorOn(ui.headerColor));
      host.style.setProperty('--font', ui.fontFamily);
      host.style.setProperty('--radius', ui.borderRadius);
      find('#name').textContent = ui.botName;
      find('.avatar').textContent = Array.from(ui.botName.trim())[0] || '?';

      this.launcher.addEventListener('click', () => this.toggle());
      find('.close').addEventListener('click', () => this.toggle());
      this.restart.addEventListener('click', () => this.newChat());
      this.askPerson.addEventListener('click', () => this.ask('Talk to a human'));
      this.input.addEventListener('input', () => this.updateInput());
      this.input.addEventListener('keydown', (event) => {
        // While an Indic or CJK keyboard is composing, Enter picks a word.
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
          event.preventDefault();
          this.submit();
        }
      });
      find('form').addEventListener('submit', (event) => {
        event.preventDefault();
        this.submit();
      });
      this.panel.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !event.isComposing) this.toggle();
        event.stopPropagation(); // keep the site's keyboard shortcuts out of the chat
      });

      document.body.append(host);
    }

    toggle() {
      this.isOpen = !this.isOpen;
      this.panel.hidden = !this.isOpen;
      this.launcher.setAttribute('aria-expanded', String(this.isOpen));
      this.launcher.setAttribute('aria-label', this.isOpen ? 'Close chat' : 'Open chat');
      this.root.querySelector('.launcher-icon').innerHTML = this.isOpen ? ICONS.close : ICONS.chat;
      if (this.isOpen) {
        this.setUnread(0);
        this.scrollToEnd();
        this.input.focus();
      } else {
        this.launcher.focus();
      }
    }

    setUnread(count) {
      this.unread = count;
      this.badge.textContent = count;
      this.badge.hidden = count === 0;
    }

    updateInput() {
      const length = this.input.value.length;
      this.input.style.height = '32px';
      this.input.style.height = `${this.input.scrollHeight}px`;
      this.counter.textContent = length > MAX_LENGTH * 0.75 ? `${length} / ${MAX_LENGTH}` : '';
      this.send.disabled = this.isLoading || !this.input.value.trim();
    }

    setLoading(isLoading) {
      this.isLoading = isLoading;
      this.askPerson.disabled = isLoading;
      this.restart.disabled = isLoading;
      this.updateInput();
    }

    scrollToEnd() {
      this.messages.scrollTop = this.messages.scrollHeight;
    }

    // ---------- Messages ----------

    // role: "user", "assistant" or "human" (a reply written by a person)
    renderMessage({ message, role, question, time }) {
      const row = element('div', `row ${role}`);
      if (role === 'human') {
        const label = element('div', 'label');
        label.innerHTML = ICONS.person;
        label.append('Reply from our team');
        row.append(label);
      }
      const bubble = element('div', 'bubble');
      bubble.dir = 'auto'; // Urdu and Arabic run right to left
      if (question) bubble.append(element('blockquote', '', question));
      if (role === 'user') bubble.append(message);
      else appendFormatted(bubble, message);
      row.append(bubble);
      if (time) {
        const clock = { hour: 'numeric', minute: '2-digit' };
        row.append(element('time', '', new Date(time).toLocaleTimeString([], clock)));
      }
      this.messages.append(row);
      this.scrollToEnd();
      return row;
    }

    renderHistory() {
      this.messages.replaceChildren();
      this.renderMessage({ role: 'assistant', message: this.ui.welcomeMessage });
      this.history.forEach((item) => this.renderMessage(item));
    }

    addMessage(item) {
      const saved = { ...item, time: Date.now() };
      this.history.push(saved);
      this.write('history', this.history);
      this.renderMessage(saved);
      if (!this.isOpen && item.role !== 'user') this.setUnread(this.unread + 1);
    }

    newChat() {
      this.history = [];
      this.write('history', this.history);
      this.sessionId = this.newSession();
      this.renderHistory();
      this.input.focus();
    }

    submit() {
      const message = this.input.value.trim();
      if (!message || this.isLoading) return;
      this.input.value = '';
      this.ask(message);
    }

    ask(message) {
      if (this.isLoading) return;
      this.addMessage({ message, role: 'user' });
      this.request(message);
    }

    async request(message) {
      this.setLoading(true);
      const typing = element('div', 'row');
      typing.innerHTML =
        '<div class="bubble"><div class="typing" role="img" aria-label="Writing a reply"><i></i><i></i><i></i></div></div>';
      this.messages.append(typing);
      this.scrollToEnd();

      try {
        const response = await fetch(`${this.baseUrl}/chatbot/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-API-Key': config.apiKey },
          body: JSON.stringify({
            message,
            session_id: this.sessionId,
            // Required by the API, which takes the real workspace from the key.
            workspace_id: this.workspaceId || config.chatbotId
          })
        });
        if (!response.ok) throw new Error(`status ${response.status}`);
        const data = await response.json();
        typing.remove();
        this.addMessage({ message: data.response, role: 'assistant' });
        if (data.escalated_to_human) {
          this.setPending([...this.getPending(), { logId: data.log_id, question: message }]);
          this.startReplyPolling();
        }
      } catch (error) {
        console.error('Chatbot: could not get a reply:', error);
        typing.remove();
        this.renderError(message);
      } finally {
        this.setLoading(false);
        if (this.isOpen) this.input.focus();
      }
    }

    // Not saved to the history, because it stops being true after a retry.
    renderError(message) {
      const row = this.renderMessage({
        role: 'error',
        message: 'Your question could not be sent. Check your connection and try again.'
      });
      const retry = element('button', 'retry', 'Try again');
      retry.type = 'button';
      retry.addEventListener('click', () => {
        if (this.isLoading) return;
        row.remove();
        this.request(message);
      });
      row.append(retry);
      this.scrollToEnd();
    }

    // ---------- Replies from a person ----------

    getPending() {
      return this.read('pending') || [];
    }

    setPending(pending) {
      this.write('pending', pending);
      this.updateWaiting();
    }

    updateWaiting() {
      const count = this.getPending().length;
      this.waiting.hidden = count === 0;
      this.waiting.querySelector('span').textContent =
        `Waiting for our team to answer ${count === 1 ? '1 question' : `${count} questions`}. Keep this tab open.`;
    }

    startReplyPolling() {
      if (this.replyTimer || this.getPending().length === 0) return;
      this.replyTimer = setInterval(() => this.checkReplies(), REPLY_POLL_MS);
    }

    async checkReplies() {
      if (this.isChecking) return;
      this.isChecking = true;
      try {
        for (const { logId, question } of this.getPending()) {
          const response = await fetch(`${this.baseUrl}/chatbot/replies/${logId}`, {
            headers: { 'X-API-Key': config.apiKey }
          });
          const isGone = response.status === 404;
          if (!response.ok && !isGone) continue;

          const data = isGone ? {} : await response.json();
          if (isGone || data.answered) {
            this.setPending(this.getPending().filter((item) => item.logId !== logId));
          }
          if (data.answered) this.addMessage({ message: data.reply, role: 'human', question });
        }
      } catch (error) {
        console.error('Chatbot: could not check for replies:', error);
      } finally {
        this.isChecking = false;
        if (this.getPending().length === 0) {
          clearInterval(this.replyTimer);
          this.replyTimer = null;
        }
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new ChatbotWidget());
  } else {
    new ChatbotWidget();
  }
})();
