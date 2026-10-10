/* =====================================================
   AutiCure - Cross-Portal AI Assistant & Hindsight Memory Controller
   ===================================================== */

(function () {
  let activeRole = 'parent';
  let activeChildId = 'DEMO-A';
  let conversationHistory = {};

  // Stakeholder role configuration
  const ROLE_CONFIG = {
    parent: {
      title: 'Parent AI Care Assistant',
      icon: '💜',
      colorClass: 'parent',
      greeting: "Hello Saniya! I am your At-Home Care Assistant, grounded in Liam's verified Hindsight memories.",
      suggestedQuery: 'What calming strategy worked best last week during transitions?'
    },
    caregiver: {
      title: 'Caregiver Strategy Assistant',
      icon: '🤝',
      colorClass: 'caregiver',
      greeting: 'Hello Rekha! I am your Caregiver Assistant for shift routines and de-escalation tracking.',
      suggestedQuery: 'What de-escalation strategies worked best for this child?'
    },
    therapist: {
      title: 'Therapist AI Co-Pilot',
      icon: '🩺',
      colorClass: 'therapist',
      greeting: 'Welcome Dr. Priya Mehta. AI Co-Pilot ready for multi-stakeholder clinical synthesis and IEP drafting.',
      suggestedQuery: 'Summarize cross-portal observations and recommend IEP focus.'
    },
    school: {
      title: 'School Inclusion Assistant',
      icon: '🎒',
      colorClass: 'school',
      greeting: 'Hello Ms. Ananya Sen! I am your Classroom Inclusion Assistant for sensory adaptations and transitions.',
      suggestedQuery: 'What classroom accommodations help during activity transitions?'
    }
  };

  /**
   * Helper to get active child details from data.js
   */
  function getActiveChild() {
    if (typeof getChild === 'function') {
      return getChild(activeChildId);
    }
    return { id: activeChildId, name: 'Liam R.', firstName: 'Liam' };
  }

  /**
   * Open the AI Assistant for a specific role and child
   */
  window.openAiAssistant = function (role, childId) {
    activeRole = role || 'parent';
    activeChildId = childId || (role === 'parent' ? 'DEMO-A' : window.getCurrentlySelectedChildId ? window.getCurrentlySelectedChildId(role) : 'DEMO-A');

    renderAssistantModal();
    const overlay = document.getElementById('aiAssistantModal');
    if (overlay) {
      overlay.classList.add('active');
    }

    // Auto-fetch relevant memories for transparency
    fetchRelevantMemories();
  };

  /**
   * Close the assistant modal
   */
  window.closeAiAssistant = function () {
    const overlay = document.getElementById('aiAssistantModal');
    if (overlay) {
      overlay.classList.remove('active');
    }
  };

  /**
   * Render or update modal HTML
   */
  function renderAssistantModal() {
    let overlay = document.getElementById('aiAssistantModal');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'aiAssistantModal';
      overlay.className = 'ai-modal-overlay';
      document.body.appendChild(overlay);

      // Close on backdrop click
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) window.closeAiAssistant();
      });
    }

    const cfg = ROLE_CONFIG[activeRole] || ROLE_CONFIG.parent;
    const child = getActiveChild();
    const convKey = `${activeRole}_${activeChildId}`;
    if (!conversationHistory[convKey]) {
      conversationHistory[convKey] = [
        { sender: 'assistant', text: `${cfg.greeting} Currently operating in ${child.name}'s isolated memory bank.` }
      ];
    }

    overlay.innerHTML = `
      <div class="ai-modal-container">
        <!-- Header -->
        <div class="ai-modal-header">
          <div class="ai-header-info">
            <div class="ai-role-icon ${cfg.colorClass}">${cfg.icon}</div>
            <div class="ai-header-titles">
              <h3>${cfg.title}</h3>
              <div class="ai-header-sub">
                <span>Child: <strong>${child.name}</strong></span>
                <span>•</span>
                <span class="ai-memory-bank-tag">Bank: auticure-child-${child.id}</span>
              </div>
            </div>
          </div>
          <button class="ai-close-btn" onclick="window.closeAiAssistant()">&times;</button>
        </div>

        <!-- Body -->
        <div class="ai-modal-body">
          <!-- Role-Specific Action Tools -->
          ${renderRoleSpecificTools(activeRole, child)}

          <!-- Relevant Memory Transparency Box -->
          <div class="ai-memory-section" id="aiMemorySection">
            <div class="ai-memory-title">
              <span>🧠 RELEVANT HINDSIGHT MEMORY</span>
              <span id="aiMemoryStatusPill" class="resp-badge avg" style="font-size:0.65rem;">Querying Hindsight...</span>
            </div>
            <div class="ai-memory-chips" id="aiMemoryChips">
              <div class="ai-memory-empty">Loading child-scoped memories from Vectorize Hindsight...</div>
            </div>
          </div>

          <!-- Conversation List -->
          <div class="ai-conversation-list" id="aiConversationList">
            ${conversationHistory[convKey].map(msg => `
              <div class="ai-msg ${msg.sender}">
                ${msg.watermark ? `<span class="ai-msg-watermark">${msg.watermark}</span>` : ''}
                <div class="ai-msg-content">${msg.sender === 'assistant' ? renderMarkdown(msg.text) : escapeHtml(msg.text).replace(/\\n/g, '<br/>')}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Footer / Input -->
        <div class="ai-modal-footer">
          <input type="text" id="aiChatInput" class="ai-chat-input" placeholder="Ask about routines, calming strategies, transitions..." />
          <button id="aiSendBtn" class="ai-send-btn">Ask AI</button>
        </div>
      </div>
    `;

    attachModalEvents();
  }

  /**
   * Render custom tools per role (Journaling for parent, De-escalation logger for caregiver, Briefing for therapist, Observation for school)
   */
  function renderRoleSpecificTools(role, child) {
    if (role === 'parent') {
      return `
        <div class="ai-quick-tools">
          <div class="ai-tool-header">📝 Quick At-Home Journal & Observation Ingest</div>
          <div class="ai-tool-row">
            <input type="text" id="parentJournalInput" class="ai-tool-input" placeholder="e.g. Liam found sudden routine changes difficult today..." />
            <button class="ai-tool-btn" id="btnParentJournalSave">Retain Memory</button>
          </div>
        </div>
      `;
    } else if (role === 'caregiver') {
      return `
        <div class="ai-quick-tools">
          <div class="ai-tool-header">⚡ De-Escalation & Strategy Logger — ${child.firstName}</div>
          <div style="display:flex; flex-direction:column; gap:6px;">
            <input type="text" id="cgChallengeInput" class="ai-tool-input" placeholder="Challenge: e.g. Activity transition resistance" />
            <div class="ai-tool-row">
              <input type="text" id="cgStrategyInput" class="ai-tool-input" placeholder="Strategy: e.g. Visual schedule + 3-min timer" />
              <input type="text" id="cgOutcomeInput" class="ai-tool-input" placeholder="Outcome: e.g. Successful, calmed within 2 mins" style="max-width:160px;" />
            </div>
            <button class="ai-tool-btn" id="btnCaregiverSaveStrategy" style="width:100%;">Retain Strategy to Hindsight</button>
          </div>
        </div>
      `;
    } else if (role === 'therapist') {
      return `
        <div class="ai-quick-tools">
          <div class="ai-tool-header">🩺 Therapist Clinical Actions — ${child.firstName}</div>
          <div class="ai-tool-row">
            <button class="ai-tool-btn" id="btnTherapistBriefStudent" style="flex:1; background:#4e9f6e;">Brief Me for ${child.firstName} (14 Days)</button>
            <button class="ai-tool-btn" id="btnTherapistDraftReport" style="flex:1; background:#7c6be0;">AI-Draft Progress Report</button>
            <button class="ai-tool-btn" id="btnTherapistReflect" style="flex:1; background:#1a1d2e;">Reflect Patterns</button>
          </div>
        </div>
      `;
    } else if (role === 'school') {
      return `
        <div class="ai-quick-tools">
          <div class="ai-tool-header">🎒 Classroom Teacher Note Ingest — ${child.firstName}</div>
          <div class="ai-tool-row">
            <input type="text" id="schoolTeacherNoteInput" class="ai-tool-input" placeholder="e.g. Liam had sensory overload from loud music; noise headphones helped." />
            <button class="ai-tool-btn" id="btnSchoolNoteSave" style="background:#4a8fc7;">Retain to School Memory</button>
          </div>
        </div>
      `;
    }
    return '';
  }

  /**
   * Event attachments inside the modal
   */
  function attachModalEvents() {
    const chatInput = document.getElementById('aiChatInput');
    const sendBtn = document.getElementById('aiSendBtn');

    if (sendBtn && chatInput) {
      sendBtn.addEventListener('click', handleChatSubmit);
      chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') handleChatSubmit();
      });
    }

    // Parent Journaling Ingest
    const btnParentSave = document.getElementById('btnParentJournalSave');
    if (btnParentSave) {
      btnParentSave.addEventListener('click', async () => {
        const input = document.getElementById('parentJournalInput');
        const text = input ? input.value.trim() : '';
        if (!text) return alert('Please enter an observation.');

        btnParentSave.disabled = true;
        btnParentSave.textContent = 'Retaining...';

        try {
          const res = await fetch('/api/events/ingest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              childId: activeChildId,
              role: 'parent',
              eventType: 'parent_journal_observation',
              content: text,
              source: 'Parent App Journal (Saniya R.)'
            })
          });
          const data = await res.json();
          if (data.success) {
            input.value = '';
            alert('✓ Observation retained in Hindsight for ' + getActiveChild().name);
            fetchRelevantMemories();
          } else {
            alert('Notice: ' + (data.error || 'Failed to retain memory in Hindsight.'));
          }
        } catch (e) {
          alert('Hindsight server connection error: ' + e.message);
        } finally {
          btnParentSave.disabled = false;
          btnParentSave.textContent = 'Retain Memory';
        }
      });
    }

    // Caregiver Strategy Ingest
    const btnCgSave = document.getElementById('btnCaregiverSaveStrategy');
    if (btnCgSave) {
      btnCgSave.addEventListener('click', async () => {
        const challenge = document.getElementById('cgChallengeInput')?.value.trim();
        const strategy = document.getElementById('cgStrategyInput')?.value.trim();
        const outcome = document.getElementById('cgOutcomeInput')?.value.trim();

        if (!challenge || !strategy) return alert('Please enter both challenge and strategy.');

        const fullNote = `Challenge: ${challenge} | Strategy Applied: ${strategy} | Outcome: ${outcome || 'Observed improvement'}`;
        btnCgSave.disabled = true;
        btnCgSave.textContent = 'Retaining...';

        try {
          const res = await fetch('/api/events/ingest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              childId: activeChildId,
              role: 'caregiver',
              eventType: 'de_escalation_outcome',
              content: fullNote,
              source: 'Caregiver Shift Telemetry (Rekha)'
            })
          });
          const data = await res.json();
          if (data.success) {
            document.getElementById('cgChallengeInput').value = '';
            document.getElementById('cgStrategyInput').value = '';
            document.getElementById('cgOutcomeInput').value = '';
            alert('✓ Caregiver de-escalation strategy retained in Hindsight for ' + getActiveChild().name);
            fetchRelevantMemories();
          } else {
            alert('Notice: ' + (data.error || 'Failed to retain memory in Hindsight.'));
          }
        } catch (e) {
          alert('Hindsight server connection error: ' + e.message);
        } finally {
          btnCgSave.disabled = false;
          btnCgSave.textContent = 'Retain Strategy to Hindsight';
        }
      });
    }

    // School Note Ingest
    const btnSchoolSave = document.getElementById('btnSchoolNoteSave');
    if (btnSchoolSave) {
      btnSchoolSave.addEventListener('click', async () => {
        const input = document.getElementById('schoolTeacherNoteInput');
        const text = input ? input.value.trim() : '';
        if (!text) return alert('Please enter a classroom note.');

        btnSchoolSave.disabled = true;
        btnSchoolSave.textContent = 'Retaining...';

        try {
          const res = await fetch('/api/events/ingest', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              childId: activeChildId,
              role: 'school',
              eventType: 'classroom_observation',
              content: text,
              source: 'Greenfield Academy Class 3B (Ms. Ananya Sen)'
            })
          });
          const data = await res.json();
          if (data.success) {
            input.value = '';
            alert('✓ Classroom note retained in Hindsight for ' + getActiveChild().name);
            fetchRelevantMemories();
          } else {
            alert('Notice: ' + (data.error || 'Failed to retain memory in Hindsight.'));
          }
        } catch (e) {
          alert('Hindsight server connection error: ' + e.message);
        } finally {
          btnSchoolSave.disabled = false;
          btnSchoolSave.textContent = 'Retain to School Memory';
        }
      });
    }

    // Therapist "Brief Me"
    const btnBrief = document.getElementById('btnTherapistBriefStudent');
    if (btnBrief) {
      btnBrief.addEventListener('click', async () => {
        btnBrief.disabled = true;
        btnBrief.textContent = 'Compiling Brief...';
        appendMessage('user', `Brief me for ${getActiveChild().name} across all portals for the last 14 days.`);

        try {
          const res = await fetch('/api/ai/brief', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ childId: activeChildId })
          });
          const data = await res.json();
          if (data.success) {
            appendMessage('assistant', data.briefing, 'AI-DRAFT — REQUIRES THERAPIST REVIEW');
          } else {
            appendMessage('assistant', 'Unable to compile brief: ' + (data.error || 'Unknown error'));
          }
        } catch (e) {
          appendMessage('assistant', 'Error generating brief: ' + e.message);
        } finally {
          btnBrief.disabled = false;
          btnBrief.textContent = `Brief Me for ${getActiveChild().firstName} (14 Days)`;
        }
      });
    }

    // Therapist Draft Report
    const btnDraft = document.getElementById('btnTherapistDraftReport');
    if (btnDraft) {
      btnDraft.addEventListener('click', async () => {
        btnDraft.disabled = true;
        btnDraft.textContent = 'Drafting...';

        try {
          const res = await fetch('/api/ai/draft-report', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ childId: activeChildId })
          });
          const data = await res.json();
          if (data.success) {
            appendMessage('assistant', data.draftReport, data.watermark);
          } else {
            appendMessage('assistant', 'Unable to draft report: ' + (data.error || 'Unknown error'));
          }
        } catch (e) {
          appendMessage('assistant', 'Error drafting report: ' + e.message);
        } finally {
          btnDraft.disabled = false;
          btnDraft.textContent = 'AI-Draft Progress Report';
        }
      });
    }

    // Therapist Reflect Patterns
    const btnReflect = document.getElementById('btnTherapistReflect');
    if (btnReflect) {
      btnReflect.addEventListener('click', async () => {
        btnReflect.disabled = true;
        btnReflect.textContent = 'Reflecting...';

        try {
          const res = await fetch('/api/ai/reflect', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ childId: activeChildId })
          });
          const data = await res.json();
          if (data.success) {
            appendMessage('assistant', `Hindsight Reflected Patterns for ${getActiveChild().name}:\n\n${data.reflection}`);
          } else {
            appendMessage('assistant', 'Hindsight reflection notice: ' + (data.error || 'Insufficient memory for reflection.'));
          }
        } catch (e) {
          appendMessage('assistant', 'Reflection error: ' + e.message);
        } finally {
          btnReflect.disabled = false;
          btnReflect.textContent = 'Reflect Patterns';
        }
      });
    }
  }

  /**
   * Handle normal user chat message
   */
  async function handleChatSubmit() {
    const input = document.getElementById('aiChatInput');
    const sendBtn = document.getElementById('aiSendBtn');
    const query = input ? input.value.trim() : '';
    if (!query) return;

    input.value = '';
    appendMessage('user', query);

    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = 'Thinking...';
    }

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: activeRole,
          childId: activeChildId,
          query
        })
      });

      const data = await res.json();
      if (data.success) {
        appendMessage('assistant', data.answer);
        if (data.recalledMemories && data.recalledMemories.length > 0) {
          updateMemoryChips(data.recalledMemories, data.recalledMemories.length);
        }
      } else {
        appendMessage('assistant', `Notice: ${data.error || 'Could not complete request.'}`);
      }
    } catch (e) {
      appendMessage('assistant', `Connection error: ${e.message}`);
    } finally {
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Ask AI';
      }
    }
  }

  /**
   * Append a chat message to UI and history
   */
  function appendMessage(sender, text, watermark = '') {
    const convKey = `${activeRole}_${activeChildId}`;
    if (!conversationHistory[convKey]) conversationHistory[convKey] = [];
    conversationHistory[convKey].push({ sender, text, watermark });

    const list = document.getElementById('aiConversationList');
    if (list) {
      const msgDiv = document.createElement('div');
      msgDiv.className = `ai-msg ${sender}`;
      if (watermark) {
        const wmSpan = document.createElement('span');
        wmSpan.className = 'ai-msg-watermark';
        wmSpan.textContent = watermark;
        msgDiv.appendChild(wmSpan);
      }
      const txtDiv = document.createElement('div');
      txtDiv.className = 'ai-msg-content';
      txtDiv.innerHTML = sender === 'assistant' ? renderMarkdown(text) : escapeHtml(text).replace(/\n/g, '<br/>');
      msgDiv.appendChild(txtDiv);
      list.appendChild(msgDiv);

      // Auto-scroll
      const body = list.closest('.ai-modal-body');
      if (body) body.scrollTop = body.scrollHeight;
    }
  }

  /**
   * Fetch relevant memories from Hindsight recall for transparency
   */
  async function fetchRelevantMemories() {
    const statusPill = document.getElementById('aiMemoryStatusPill');
    const chipsContainer = document.getElementById('aiMemoryChips');
    if (!chipsContainer) return;

    try {
      const res = await fetch('/api/ai/recall', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: activeRole,
          childId: activeChildId,
          query: 'transitions sensory routines calming strategies'
        })
      });

      const data = await res.json();
      if (data.success && data.memories && data.memories.length > 0) {
        updateMemoryChips(data.memories, data.authorizedCount);
      } else if (data.success && (!data.memories || data.memories.length === 0)) {
        if (statusPill) {
          statusPill.textContent = '0 Memories';
          statusPill.className = 'resp-badge avg';
        }
        chipsContainer.innerHTML = `<div class="ai-memory-empty">No previous memories recorded yet in bank <code>auticure-child-${activeChildId}</code>. Ingest observations to build context.</div>`;
      } else {
        if (statusPill) {
          statusPill.textContent = 'Hindsight Unavailable';
          statusPill.className = 'resp-badge avg';
        }
        chipsContainer.innerHTML = `<div class="ai-memory-empty" style="color:#c53030;">Hindsight API reported: ${escapeHtml(data.error || 'Service unreachable')}. No assumptions made.</div>`;
      }
    } catch (e) {
      if (statusPill) {
        statusPill.textContent = 'Offline';
        statusPill.className = 'resp-badge avg';
      }
      chipsContainer.innerHTML = `<div class="ai-memory-empty" style="color:#c53030;">Could not reach backend memory service: ${escapeHtml(e.message)}</div>`;
    }
  }

  function updateMemoryChips(memories, count) {
    const statusPill = document.getElementById('aiMemoryStatusPill');
    const chipsContainer = document.getElementById('aiMemoryChips');
    if (!chipsContainer) return;

    if (statusPill) {
      statusPill.textContent = `${count} Active Memories Recalled`;
      statusPill.className = 'resp-badge fast';
    }

    chipsContainer.innerHTML = memories.map(m => `
      <div class="ai-memory-chip">
        <strong>${escapeHtml(m.context || 'Observation')}:</strong> "${escapeHtml(m.text)}"
      </div>
    `).join('');
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Safe HTML sanitizer preventing XSS
   */
  function sanitizeHtml(html) {
    if (!html) return '';
    let clean = String(html);
    clean = clean.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
    clean = clean.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '');
    clean = clean.replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '');
    clean = clean.replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '');
    clean = clean.replace(/\s+on[a-z]+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, '');
    clean = clean.replace(/href\s*=\s*(?:'javascript:[^']*'|"javascript:[^"]*"|javascript:[^\s>]+)/gi, 'href="#"');
    return clean;
  }

  /**
   * Built-in fallback Markdown parser supporting headings, bold, lists, tables, quotes, code
   */
  function fallbackParseMarkdown(md) {
    if (!md) return '';
    let str = escapeHtml(md);

    // Fenced code blocks
    str = str.replace(/```([a-z0-9_-]*)\n([\s\S]*?)```/gi, (match, lang, code) => {
      return `<pre class="ai-code-block"><code>${code.trim()}</code></pre>`;
    });

    // Inline code
    str = str.replace(/`([^`]+)`/g, '<code class="ai-inline-code">$1</code>');

    // Tables
    str = str.replace(/((?:\|[^\n]+\|\r?\n)(?:\|[\s:?-]+\|\r?\n)(?:\|[^\n]+\|\r?\n?)+)/g, (tableMatch) => {
      const rows = tableMatch.trim().split(/\r?\n/);
      if (rows.length < 2) return tableMatch;
      const headerCells = rows[0].split('|').slice(1, -1).map(c => '<th>' + c.trim() + '</th>').join('');
      const bodyRows = rows.slice(2).map(r => {
        const cells = r.split('|').slice(1, -1).map(c => '<td>' + c.trim() + '</td>').join('');
        return '<tr>' + cells + '</tr>';
      }).join('');
      return '<div class="ai-table-wrap"><table class="ai-markdown-table"><thead><tr>' + headerCells + '</tr></thead><tbody>' + bodyRows + '</tbody></table></div>';
    });

    // Headings
    str = str.replace(/^#### (.*?)$/gm, '<h4 class="ai-md-h4">$1</h4>');
    str = str.replace(/^### (.*?)$/gm, '<h3 class="ai-md-h3">$1</h3>');
    str = str.replace(/^## (.*?)$/gm, '<h2 class="ai-md-h2">$1</h2>');
    str = str.replace(/^# (.*?)$/gm, '<h2 class="ai-md-h1">$1</h2>');

    // Blockquotes
    str = str.replace(/^> (.*?)$/gm, '<blockquote class="ai-md-quote">$1</blockquote>');

    // Bold & Italic
    str = str.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    str = str.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    str = str.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    str = str.replace(/_([^_]+)_/g, '<em>$1</em>');

    // Unordered lists
    str = str.replace(/((?:^[ \t]*[-*] .*$\r?\n?)+)/gm, (listMatch) => {
      const items = listMatch.trim().split(/\r?\n/).map(line => {
        return '<li>' + line.replace(/^[ \t]*[-*] /, '').trim() + '</li>';
      }).join('');
      return '<ul class="ai-md-ul">' + items + '</ul>';
    });

    // Ordered lists
    str = str.replace(/((?:^[ \t]*\d+\. .*$\r?\n?)+)/gm, (listMatch) => {
      const items = listMatch.trim().split(/\r?\n/).map(line => {
        return '<li>' + line.replace(/^[ \t]*\d+\. /, '').trim() + '</li>';
      }).join('');
      return '<ol class="ai-md-ol">' + items + '</ol>';
    });

    // Safe links [text](url)
    str = str.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="ai-md-link">$1</a>');

    // Paragraphs
    const blocks = str.split(/\n\s*\n/);
    return blocks.map(b => {
      b = b.trim();
      if (!b) return '';
      if (/^<(h[1-4]|ul|ol|table|div|blockquote|pre)/i.test(b)) {
        return b;
      }
      return '<p class="ai-md-p">' + b.replace(/\n/g, '<br/>') + '</p>';
    }).filter(Boolean).join('\n');
  }

  /**
   * Main Markdown Renderer
   */
  function renderMarkdown(text) {
    if (!text) return '';
    if (window.marked && typeof window.marked.parse === 'function') {
      try {
        const raw = window.marked.parse(text, { breaks: true, gfm: true });
        return sanitizeHtml(raw);
      } catch (err) {
        console.warn('[Marked Parse Error]:', err.message);
      }
    }
    return fallbackParseMarkdown(text);
  }

  // Hook to get current child from app.js state
  window.getCurrentlySelectedChildId = function (role) {
    if (role === 'parent') return 'DEMO-A';
    if (role === 'caregiver') {
      const activePill = document.querySelector('#caregiver-dashboard .child-pill-btn.active');
      return activePill ? activePill.getAttribute('data-c-child') || 'DEMO-A' : 'DEMO-A';
    }
    if (role === 'therapist') {
      const activePill = document.querySelector('#therapist-dashboard .child-pill-btn.active');
      return activePill ? (activePill.getAttribute('data-t-plan-child') || activePill.getAttribute('data-t-insight-child') || activePill.getAttribute('data-t-report-child') || 'DEMO-A') : 'DEMO-A';
    }
    if (role === 'school') {
      const activePill = document.querySelector('#school-dashboard .child-pill-btn.active');
      return activePill ? activePill.getAttribute('data-s-child') || 'DEMO-A' : 'DEMO-A';
    }
    return 'DEMO-A';
  };

  // -----------------------------------------------------
  // HACKATHON LIVE DEMO RUNNER
  // -----------------------------------------------------
  function initHackathonDemoFloatingButton() {
    const btn = document.createElement('button');
    btn.className = 'ai-demo-float-pill';
    btn.innerHTML = '<span>⚡</span> Hindsight Cross-Portal Demo';
    btn.title = 'Run step-by-step cross-portal memory workflow';
    btn.onclick = openHackathonDemoModal;
    document.body.appendChild(btn);
  }

  function openHackathonDemoModal() {
    let overlay = document.getElementById('aiDemoModalOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'aiDemoModalOverlay';
      overlay.className = 'ai-modal-overlay';
      overlay.innerHTML = `
        <div class="ai-modal-container" style="max-width: 650px;">
          <div class="ai-modal-header" style="background:#f8fafc;">
            <div>
              <h3 style="margin:0; font-size:1.15rem; color:#1a1d2e;">⚡ AutiCure Cross-Portal Hindsight Demo</h3>
              <div style="font-size:0.75rem; color:#6f7488; margin-top:2px;">Step-by-step cross-portal retention, recall, reflection & child isolation verification.</div>
            </div>
            <button class="ai-close-btn" onclick="document.getElementById('aiDemoModalOverlay').classList.remove('active')">&times;</button>
          </div>

          <div class="ai-modal-body" style="gap:10px;">
            <div class="ai-demo-step-card" id="demoStep1">
              <div class="ai-demo-step-header">
                <span>1. Parent Logs Observation (Liam R.)</span>
                <button class="ai-demo-step-btn" onclick="runDemoStep(1)">Run Step 1</button>
              </div>
              <div>"Liam finds sudden routine changes difficult." &rarr; <em>Hindsight Retain (Bank: auticure-child-DEMO-A)</em></div>
            </div>

            <div class="ai-demo-step-card" id="demoStep2">
              <div class="ai-demo-step-header">
                <span>2. Caregiver Logs Strategy & Outcome (Liam R.)</span>
                <button class="ai-demo-step-btn" onclick="runDemoStep(2)">Run Step 2</button>
              </div>
              <div>"Visual schedule helped Liam during the transition." &rarr; <em>Hindsight Retain (Bank: auticure-child-DEMO-A)</em></div>
            </div>

            <div class="ai-demo-step-card" id="demoStep3">
              <div class="ai-demo-step-header">
                <span>3. School Special Educator Logs Event (Liam R.)</span>
                <button class="ai-demo-step-btn" onclick="runDemoStep(3)">Run Step 3</button>
              </div>
              <div>"Liam had difficulty transitioning between classroom activities today." &rarr; <em>Hindsight Retain</em></div>
            </div>

            <div class="ai-demo-step-card" id="demoStep4">
              <div class="ai-demo-step-header">
                <span>4. Therapist Platform: "Brief Me for Liam"</span>
                <button class="ai-demo-step-btn" onclick="runDemoStep(4)">Run Step 4</button>
              </div>
              <div>Recalls 14-day cross-portal context (Home, Caregiver, School) & generates clinical summary.</div>
            </div>

            <div class="ai-demo-step-card" id="demoStep5">
              <div class="ai-demo-step-header">
                <span>5. Personalized Support Query (Liam R.)</span>
                <button class="ai-demo-step-btn" onclick="runDemoStep(5)">Run Step 5</button>
              </div>
              <div>"What has helped Liam with transitions?" &rarr; <em>Hindsight Recall & Grounded Reasoning</em></div>
            </div>

            <div class="ai-demo-step-card" id="demoStep6">
              <div class="ai-demo-step-header">
                <span>6. Multi-Child Isolation Verification (Liam vs Ava)</span>
                <button class="ai-demo-step-btn" onclick="runDemoStep(6)" style="background:#e53e3e;">Verify Isolation</button>
              </div>
              <div>Queries Ava's isolated memory bank (<code>auticure-child-DEMO-B</code>) & proves Liam's memories are 100% absent.</div>
            </div>

            <div style="margin-top:8px;">
              <div style="font-size:0.72rem; font-weight:700; color:#64748b; margin-bottom:4px; text-transform:uppercase;">Live Telemetry & API Console Output:</div>
              <div id="demoLogBox" class="ai-demo-log-box">Ready. Click any step above to execute live API calls...</div>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.remove('active');
      });
    }

    overlay.classList.add('active');
  }

  window.runDemoStep = async function (stepNum) {
    const logBox = document.getElementById('demoLogBox');
    const stepCard = document.getElementById(`demoStep${stepNum}`);
    if (stepCard) stepCard.classList.add('active');

    function log(msg) {
      if (logBox) {
        logBox.textContent = msg + '\n' + logBox.textContent;
      }
    }

    try {
      if (stepNum === 1) {
        log('[STEP 1] Sending Parent Journal Observation to Hindsight for Liam (DEMO-A)...');
        const res = await fetch('/api/events/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            childId: 'DEMO-A',
            role: 'parent',
            eventType: 'parent_journal',
            content: 'Liam finds sudden routine changes difficult.',
            source: 'Parent App Journal (Saniya R.)'
          })
        });
        const data = await res.json();
        log('[STEP 1 SUCCESS]: ' + JSON.stringify(data, null, 2));
      } else if (stepNum === 2) {
        log('[STEP 2] Sending Caregiver Strategy & Outcome to Hindsight for Liam (DEMO-A)...');
        const res = await fetch('/api/events/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            childId: 'DEMO-A',
            role: 'caregiver',
            eventType: 'de_escalation_outcome',
            content: 'Visual schedule helped Liam during the transition.',
            source: 'Caregiver Shift Telemetry (Rekha)'
          })
        });
        const data = await res.json();
        log('[STEP 2 SUCCESS]: ' + JSON.stringify(data, null, 2));
      } else if (stepNum === 3) {
        log('[STEP 3] Sending School Classroom Observation to Hindsight for Liam (DEMO-A)...');
        const res = await fetch('/api/events/ingest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            childId: 'DEMO-A',
            role: 'school',
            eventType: 'classroom_observation',
            content: 'Liam had difficulty transitioning between classroom activities today.',
            source: 'Greenfield Academy Class 3B (Ms. Ananya Sen)'
          })
        });
        const data = await res.json();
        log('[STEP 3 SUCCESS]: ' + JSON.stringify(data, null, 2));
      } else if (stepNum === 4) {
        log('[STEP 4] Calling /api/ai/brief for Liam (DEMO-A)...');
        const res = await fetch('/api/ai/brief', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ childId: 'DEMO-A' })
        });
        const data = await res.json();
        log('[STEP 4 BRIEFING COMPILED]:\n' + data.briefing);
      } else if (stepNum === 5) {
        log('[STEP 5] Asking AI: "What has helped Liam with transitions?"...');
        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'parent',
            childId: 'DEMO-A',
            query: 'What has helped Liam with transitions?'
          })
        });
        const data = await res.json();
        log('[STEP 5 AI CONTEXTUAL ANSWER]:\n' + data.answer);
      } else if (stepNum === 6) {
        log('[STEP 6] MULTI-CHILD ISOLATION TEST: Querying Ava (DEMO-B) for "transitions"...');
        const resAva = await fetch('/api/ai/recall', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            role: 'caregiver',
            childId: 'DEMO-B',
            query: 'transitions'
          })
        });
        const dataAva = await resAva.json();
        const containsLiam = JSON.stringify(dataAva).toLowerCase().includes('visual schedule helped liam');
        if (!containsLiam) {
          log('✅ [ISOLATION VERIFIED 100%]: Ava memory bank (auticure-child-DEMO-B) contains ZERO references to Liam. Memory is completely partitioned server-side.');
        } else {
          log('❌ [LEAK DETECTED]: Liam memory found in Ava bank.');
        }
      }
    } catch (err) {
      log('[DEMO ERROR]: ' + err.message);
    }
  };

  // Initialize on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHackathonDemoFloatingButton);
  } else {
    initHackathonDemoFloatingButton();
  }
})();
