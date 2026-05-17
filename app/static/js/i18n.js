/**
 * BookEcho - i18n 国际化引擎 (v2)
 * 在页面上标记 data-i18n="key" 的元素会被翻译。
 * 侧边栏和底部导航通过 CSS 选择器自动匹配。
 * 语言偏好保存在 localStorage。
 */
(function () {
  'use strict';

  const LANG_KEY = 'BookEcho-lang';

  const dict = {
    /* ── Navigation – Desktop Sidebar ── */
    'Library':         { zh: '书库',     en: 'Library' },
    'Notebook':        { zh: '笔记',     en: 'Notebook' },
    'Rituals':         { zh: '仪式',     en: 'Rituals' },
    'Chronicles':      { zh: '年表',     en: 'Chronicles' },
    'Settings':        { zh: '设置',     en: 'Settings' },
    'New Entry':       { zh: '新条目',   en: 'New Entry' },
    'The Ritual of Reading': { zh: '阅读的仪式', en: 'The Ritual of Reading' },
    'Library (书库)':   { zh: '书库',     en: 'Library' },
    'Notebook (笔记)':  { zh: '笔记',     en: 'Notebook' },
    'Rituals (仪式)':   { zh: '仪式',     en: 'Rituals' },

    /* ── Navigation – Mobile Bottom Nav ── */
    'Shelves':         { zh: '书架',     en: 'Shelves' },
    'Inkwell':         { zh: '记录',     en: 'Inkwell' },
    'AI Muse':         { zh: 'AI 灵感',  en: 'AI Muse' },

    /* ── Secondary Nav ── */
    'Help':            { zh: '帮助',     en: 'Help' },
    'Privacy':         { zh: '隐私',     en: 'Privacy' },

    /* ── Page Titles ── */
    '我的书房':        { zh: '我的书房', en: 'My Study' },
    '笔记流':          { zh: '笔记流',   en: 'Notes Feed' },
    '仪表盘':          { zh: '仪表盘',   en: 'Dashboard' },
    '添加书籍':        { zh: '添加书籍', en: 'Add Book' },
    '我的书房 - BookEcho': { zh: '我的书房 - BookEcho', en: 'My Study - BookEcho' },
    'BookEcho - 笔记流':   { zh: 'BookEcho - 笔记流', en: 'BookEcho - Notes Feed' },
    'BookEcho - Reading Rituals':   { zh: 'BookEcho - 阅读仪式', en: 'BookEcho - Reading Rituals' },
    'BookEcho - Reading Chronicles': { zh: 'BookEcho - 阅读纪事', en: 'BookEcho - Reading Chronicles' },
    'Settings - BookEcho': { zh: '设置 - BookEcho', en: 'Settings - BookEcho' },
    '仪表盘 - BookEcho':   { zh: '仪表盘 - BookEcho', en: 'Dashboard - BookEcho' },
    '添加书籍 - BookEcho': { zh: '添加书籍 - BookEcho', en: 'Add Book - BookEcho' },
    '瓦尔登湖 - 书籍详情与AI总结 | BookEcho': { zh: '瓦尔登湖 - 书籍详情与AI总结 | BookEcho', en: 'Walden - Book Details & AI Summary | BookEcho' },

    /* ── Library Page ── */
    '待读 (To Read)':  { zh: '待读',     en: 'To Read' },
    '在读 (Reading)':  { zh: '在读',     en: 'Reading' },
    '已读 (Read)':     { zh: '已读',     en: 'Read' },

    /* ── Dashboard ── */
    '阅读进度':        { zh: '阅读进度', en: 'Reading Progress' },
    '已读数量':        { zh: '已读数量', en: 'Books Read' },
    '正在阅读':        { zh: '正在阅读', en: 'Currently Reading' },
    '本':              { zh: '本',       en: 'books' },
    '欢迎回来。静心阅读，记录思绪。': { zh: '欢迎回来。静心阅读，记录思绪。', en: 'Welcome back. Read mindfully, record your thoughts.' },

    /* ── Book Detail ── */
    '返回书架 (Back to Shelves)': { zh: '返回书架', en: 'Back to Shelves' },
    '灵感碎片 (Quick Thoughts)':  { zh: '灵感碎片', en: 'Quick Thoughts' },
    'AI 读书心得总结 (AI Insight Summary)': { zh: 'AI 读书心得总结', en: 'AI Insight Summary' },
    '核心共鸣 (Core Resonance)':   { zh: '核心共鸣', en: 'Core Resonance' },
    '思想梳理 (Idea Framework)':   { zh: '思想梳理', en: 'Idea Framework' },
    '行动启发 (Actionable Insights)': { zh: '行动启发', en: 'Actionable Insights' },
    '阅读状态 (Reading Status)':   { zh: '阅读状态', en: 'Reading Status' },
    '正在阅读 (Currently Reading)': { zh: '正在阅读', en: 'Currently Reading' },
    '已读完 (Completed)':          { zh: '已读完', en: 'Completed' },
    '想读 (To Read)':              { zh: '想读', en: 'To Read' },
    '添加笔记 (Add Note)':         { zh: '添加笔记', en: 'Add Note' },
    '重新生成 (Regenerate)':       { zh: '重新生成', en: 'Regenerate' },
    'Powered by AI Muse':          { zh: 'AI Muse 驱动', en: 'Powered by AI Muse' },
    '添加至书架':                   { zh: '添加至书架', en: 'Add to Bookshelf' },
    '取消':                         { zh: '取消', en: 'Cancel' },
    '生成封面':                     { zh: '生成封面', en: 'Generate Cover' },
    '网络检索':                     { zh: '网络检索', en: 'Web Search' },
    'AI 生成':                      { zh: 'AI 生成', en: 'AI Generate' },
    '本地上传':                     { zh: '本地上传', en: 'Local Upload' },
    '等待灵感注入...':              { zh: '等待灵感注入...', en: 'Awaiting inspiration...' },
    '将新的篇章收入你的阅历之中。':   { zh: '将新的篇章收入你的阅历之中。', en: 'Add a new chapter to your journey.' },
    '记录每一页的思绪。在这里管理你的阅读进度，像在墙上钉上便签一样。': { zh: '记录每一页的思绪。在这里管理你的阅读进度，像在墙上钉上便签一样。', en: 'Capture thoughts from every page. Manage your reading progress here, like pinning notes on a wall.' },

    /* ── Rituals ── */
    '阅读仪式':        { zh: '阅读仪式', en: 'Reading Rituals' },

    /* ── Chronicles ── */
    '阅读纪事':        { zh: '阅读纪事', en: 'Reading Chronicles' },

    /* ── Notebook ── */
    '按日期':          { zh: '按日期',   en: 'By Date' },
    '按书籍':          { zh: '按书籍',   en: 'By Book' },
    '查看灵感连结':    { zh: '查看灵感连结', en: 'View Connections' },
    '阅读轨迹':        { zh: '阅读轨迹', en: 'Reading Trail' },
    '继续阅读':        { zh: '继续阅读', en: 'Continue Reading' },
  };

  let currentLang = localStorage.getItem(LANG_KEY) || 'zh';

  function t(key) {
    if (!key) return key;
    const entry = dict[key];
    if (!entry) return key;
    return entry[currentLang] || key;
  }

  function replaceTextNode(el, newText) {
    // Find the first direct text node and replace it
    for (var i = 0; i < el.childNodes.length; i++) {
      var node = el.childNodes[i];
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
        node.textContent = newText;
        return true;
      }
    }
    // No text node found — set textContent directly (safe only when no child elements)
    if (!el.children.length) {
      el.textContent = newText;
      return true;
    }
    return false;
  }

  function translatePage() {
    // ── Page <title> ──
    var titleEl = document.querySelector('title');
    if (titleEl) {
      var key = titleEl.getAttribute('data-i18n-title') || titleEl.textContent.trim();
      var translated = t(key);
      if (translated !== key) titleEl.textContent = translated;
    }

    // ── Elements with data-i18n ──
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var translated = t(key);
      if (translated !== key) {
        replaceTextNode(el, translated);
      }
    });

    // ── Sidebar: match by structure ──
    // Strategy: find ALL <nav> elements that are fixed/absolute sidebars,
    // then translate text in their <a> children
    // Use classList iteration to find sidebar navs (robust against colons in CSS selectors)
    var sidebars = [];
    var allNavs = document.querySelectorAll('nav');
    for (var n = 0; n < allNavs.length; n++) {
      var nav = allNavs[n];
      var cls = nav.className || '';
      if (cls.indexOf('hidden') !== -1 &&
          cls.indexOf('md:flex') !== -1 &&
          (cls.indexOf('h-screen') !== -1 || cls.indexOf('h-full') !== -1) &&
          cls.indexOf('fixed') !== -1 &&
          cls.indexOf('left-0') !== -1 &&
          cls.indexOf('top-0') !== -1) {
        sidebars.push(nav);
      }
    }
    sidebars.forEach(function (nav) {
      // Translate all <a> link text (last non-icon span)
      nav.querySelectorAll('a').forEach(function (a) {
        var spans = a.querySelectorAll('span');
        var textSpan = null;
        for (var j = spans.length - 1; j >= 0; j--) {
          if (!spans[j].classList.contains('material-symbols-outlined') && spans[j].textContent.trim()) {
            textSpan = spans[j];
            break;
          }
        }
        if (textSpan) {
          var text = textSpan.textContent.trim();
          var translated = t(text);
          if (translated !== text) {
            replaceTextNode(textSpan, translated);
          }
        }
      });
    });

    // ── Bottom nav: match by structure ──
    var bottomNavs = [];
    var allNavs2 = document.querySelectorAll('nav');
    for (var m = 0; m < allNavs2.length; m++) {
      var nav2 = allNavs2[m];
      var cls2 = nav2.className || '';
      if (cls2.indexOf('bottom-0') !== -1 && cls2.indexOf('fixed') !== -1) {
        bottomNavs.push(nav2);
      }
    }
    bottomNavs.forEach(function (nav) {
      nav.querySelectorAll('a').forEach(function (a) {
        var spans = a.querySelectorAll('span:not(.material-symbols-outlined)');
        spans.forEach(function (span) {
          if (span.textContent.trim()) {
            var text = span.textContent.trim();
            var translated = t(text);
            if (translated !== text) {
              replaceTextNode(span, translated);
            }
          }
        });
      });
    });

    // ── Fallback: any element with class font-body-md or heading that has known text ──
    document.querySelectorAll('.font-body-md, .font-headline-md, .font-headline-lg, .font-headline-xl, .font-label-sm, .font-body-lg').forEach(function (el) {
      if (el.hasAttribute('data-i18n')) return; // already handled
      if (el.closest('nav')) return; // already handled by sidebar/bottom nav
      if (el.closest('[data-i18n]')) return; // inside another translated element
      if (el.classList.contains('lang-toggle')) return; // never touch the lang toggle button
      if (el.querySelector('*')) return; // has child elements - skip
      var text = el.textContent.trim();
      if (!text) return;
      var translated = t(text);
      if (translated !== text) {
        el.textContent = translated;
      }
    });

    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';

  }

  function toggleLang() {
    currentLang = currentLang === 'zh' ? 'en' : 'zh';
    localStorage.setItem(LANG_KEY, currentLang);
    // 页面重载：从 localStorage 读取语言设置，保证所有文本 100% 正确翻译
    location.reload();
  }

  function updateToggleBtn() {
    document.querySelectorAll('.lang-toggle').forEach(function (btn) {
      btn.textContent = currentLang === 'zh' ? 'EN' : '中文';
    });
  }

  // Init: Turbo Drive 接管页面间导航，turbo:load 在首次加载和每次导航后都会触发
  // 比 DOMContentLoaded 更合适，避免了页面切换的闪烁
  function initI18n() {
    translatePage();
    updateToggleBtn();
  }
  document.addEventListener('turbo:load', initI18n);
  // fallback：如果 Turbo 未加载（如 file:// 协议），使用 DOMContentLoaded
  if (!window.Turbo) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initI18n);
    } else {
      initI18n();
    }
  }

  // Expose globally
  window.i18n = {
    t: t,
    toggle: toggleLang,
    getLang: function () { return currentLang; },
    translate: translatePage
  };
})();
