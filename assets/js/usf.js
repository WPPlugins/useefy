"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
/**
 * uSeefy Core - Accessibility Widget
 * Version: 0.0.0
 */

var uSeefyCore = function () {
  'use strict';

  // =========================================================================
  // 1. CONFIGURATION & STATE
  // =========================================================================
  var CONFIG = {
    version: '0.0.0',
    storageKey: 'useefy-settings',
    sidebarStateKey: 'usf-sidebar-open',
    // Interactive elements for Focus Trap
    focusableSelectors: 'a[href], area[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed, [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
  };
  var DOM = {
    root: document.documentElement,
    body: document.body,
    scope: document,
    container: null,
    host: null,
    shadowRoot: null,
    sidebar: null,
    mask: null,
    toggleBtns: [] // Collection of opening buttons
  };
  var state = {
    settings: {},
    isInitialized: false,
    isActive: false,
    allowedSettingIds: new Set()
  };
  var lastFocusedEl = null;
  var backgroundInerted = false;
  var backgroundTargets = [];
  var backgroundState = new WeakMap();
  var backgroundObserver = null;
  var textRuntime = {
    baseSizePx: new WeakMap(),
    baseLineHeightPx: new WeakMap(),
    patched: new Set(),
    runId: 0,
    activeScale: null,
    observer: null,
    pendingElements: new Set(),
    pendingRaf: 0
  };

  // Safe storage wrapper (Fix for Safari Private Mode)
  var storage = {
    get: function get(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set: function set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {}
    },
    remove: function remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {}
    }
  };
  function isTypingTarget(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable === true;
  }
  function isDevEnv() {
    if (!window || !window.location) return false;
    var host = window.location.hostname || '';
    return host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local');
  }
  function resolveUsfCssHref() {
    var styleEl = document.querySelector('link[href*="/usf.css"], link[href*="usf.css"]');
    return styleEl ? styleEl.href : '';
  }
  function attachWidgetShadowRoot() {
    var existingHost = document.querySelector('[data-usf-host="1"]');
    if (existingHost && existingHost.shadowRoot) {
      var existingContainer = existingHost.shadowRoot.querySelector('.usf');
      if (existingContainer) {
        DOM.container = existingContainer;
        DOM.host = existingHost;
        DOM.scope = existingHost.shadowRoot;
        DOM.shadowRoot = existingHost.shadowRoot;
        return true;
      }
    }
    var container = document.querySelector('.usf');
    if (!container) return false;
    var containerFontFamily = window.getComputedStyle(container).fontFamily;
    var resolvedFontFamily = containerFontFamily;
    DOM.container = container;
    DOM.host = container;
    DOM.scope = document;
    DOM.shadowRoot = null;
    if (DOM.body && DOM.body.classList.contains('admin-bar')) {
      container.classList.add('admin-bar');
    }
    if (!container.attachShadow) return false;
    var cssHref = resolveUsfCssHref();
    if (!cssHref) return false;
    var host = document.createElement('div');
    host.className = 'usf-shadow-host';
    host.setAttribute('data-usf-host', '1');
    if (resolvedFontFamily) {
      host.style.fontFamily = resolvedFontFamily;
    }
    container.parentNode.insertBefore(host, container);
    var shadowRoot = host.attachShadow({
      mode: 'open'
    });
    var stylesheet = document.createElement('link');
    stylesheet.setAttribute('rel', 'stylesheet');
    stylesheet.setAttribute('href', cssHref);
    shadowRoot.appendChild(stylesheet);
    shadowRoot.appendChild(container);
    DOM.scope = shadowRoot;
    DOM.host = host;
    DOM.shadowRoot = shadowRoot;
    return true;
  }
  function isHostEvent(e) {
    if (!DOM.host || !e || !e.target) return false;
    var target = e.target;
    if (target === DOM.host) return true;
    if (target.closest) return !!target.closest('[data-usf-host="1"]');
    return false;
  }
  function getById(id) {
    if (!id || !DOM.scope) return null;
    if (typeof DOM.scope.getElementById === 'function') {
      return DOM.scope.getElementById(id);
    }
    return DOM.scope.querySelector('#' + CSS.escape(id));
  }
  function getEventPath(e) {
    if (!e) return [];
    if (typeof e.composedPath === 'function') return e.composedPath();
    return [];
  }
  function findInEventPath(e, selector) {
    if (!selector) return null;
    var path = getEventPath(e);
    for (var i = 0; i < path.length; i++) {
      var node = path[i];
      if (node && node.matches && node.matches(selector)) return node;
    }
    return null;
  }
  function isInsideSidebarEvent(e) {
    if (!e) return false;
    if (findInEventPath(e, '.usf-sidebar')) return true;
    var target = e.target;
    if (target && target.closest) return !!target.closest('.usf-sidebar');
    return false;
  }
  function isWidgetEvent(e) {
    if (!e) return false;
    var path = getEventPath(e);
    for (var i = 0; i < path.length; i++) {
      var node = path[i];
      if (!node || !node.classList) continue;
      if (node.classList.contains('usf') || node.classList.contains('usf-sidebar') || node.classList.contains('usf-toggle')) {
        return true;
      }
      if (node.id === 'wpadminbar') return true;
    }
    var target = e.target;
    if (!target || !target.closest) return false;
    return !!target.closest('.usf, .usf-sidebar, .usf-toggle, #wpadminbar');
  }
  function buildAllowedSettingIds() {
    var ids = new Set();
    if (DOM.sidebar) {
      DOM.sidebar.querySelectorAll('.usf-btn[id]').forEach(function (btn) {
        return ids.add(btn.id);
      });
    }
    state.allowedSettingIds = ids;
  }
  function filterSettings(parsed) {
    var cleaned = {};
    if (!parsed || _typeof(parsed) !== 'object' || Array.isArray(parsed)) return cleaned;
    if (!state.allowedSettingIds || state.allowedSettingIds.size === 0) return cleaned;
    Object.keys(parsed).forEach(function (key) {
      var value = parsed[key];
      if (state.allowedSettingIds.has(key) && (_typeof(value) !== 'object' || value === null)) {
        cleaned[key] = true;
      }
    });
    return cleaned;
  }

  // =========================================================================
  // 2. INITIALIZATION
  // =========================================================================

  function init() {
    if (state.isInitialized) return;
    attachWidgetShadowRoot();
    DOM.sidebar = DOM.scope.querySelector('.usf-sidebar');
    // Get opening buttons only (do not include close)
    DOM.toggleBtns = DOM.scope.querySelectorAll('.usf-toggle--open');
    DOM.body = document.body;
    DOM.root = document.documentElement;
    if (!DOM.sidebar) {
      // Silent failure if the widget wasn't rendered in PHP
      return;
    }

    // Generate ID for ARIA if missing
    if (!DOM.sidebar.id) {
      DOM.sidebar.id = 'usf-sidebar-' + Math.random().toString(36).slice(2, 9);
    }

    // ARIA configuration for opening buttons
    DOM.toggleBtns.forEach(function (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', DOM.sidebar.id);
      btn.setAttribute('aria-haspopup', 'dialog');
    });
    DOM.sidebar.querySelectorAll('.usf-btn').forEach(function (b) {
      if (isRadioButton(b)) {
        if (!b.hasAttribute('aria-checked')) b.setAttribute('aria-checked', 'false');
      } else if (!b.hasAttribute('aria-pressed')) {
        b.setAttribute('aria-pressed', 'false');
      }
    });
    DOM.sidebar.inert = true;
    buildAllowedSettingIds();
    loadSettings();
    restoreState();
    syncAriaStates();
    syncAllRadioTabindices();
    bindEvents();
    state.isInitialized = true;
  }
  function refresh() {
    if (!state.isInitialized) return;

    // Refresh text scaling after AJAX
    var textSizeKey = Object.keys(state.settings).find(function (k) {
      return k.startsWith('usf--text-size');
    });
    if (textSizeKey) {
      requestAnimationFrame(function () {
        return adjustTextSize(textSizeKey, true);
      });
    }
  }

  // =========================================================================
  // 3. EVENTS & FOCUS TRAP
  // =========================================================================

  function bindEvents() {
    document.addEventListener('click', handleGlobalClick);
    if (DOM.shadowRoot) {
      DOM.shadowRoot.addEventListener('click', handleWidgetClick);
    }
    document.addEventListener('keydown', handleGlobalKeydown);
  }
  function unbindEvents() {
    document.removeEventListener('click', handleGlobalClick);
    if (DOM.shadowRoot) {
      DOM.shadowRoot.removeEventListener('click', handleWidgetClick);
    }
    document.removeEventListener('keydown', handleGlobalKeydown);
  }
  function handleWidgetClick(e) {
    if (findInEventPath(e, '.usf-toggle, .usf-toggle--close')) {
      e.preventDefault();
      toggleSidebar();
      return;
    }
    var btn = findInEventPath(e, '.usf-btn');
    if (btn) {
      e.preventDefault();
      handleOptionClick(btn);
      return;
    }
    if (findInEventPath(e, '#usf-reset')) {
      e.preventDefault();
      resetAll();
    }
  }
  function handleGlobalClick(e) {
    if (DOM.shadowRoot && isHostEvent(e)) {
      return;
    }

    // 1. Toggle Sidebar (Open/Close)
    if (findInEventPath(e, '.usf-toggle, .usf-toggle--close')) {
      e.preventDefault();
      toggleSidebar();
      return;
    }

    // 2. Widget Options
    var btn = findInEventPath(e, '.usf-btn');
    if (btn) {
      e.preventDefault();
      handleOptionClick(btn);
      return;
    }

    // 3. Reset
    if (findInEventPath(e, '#usf-reset')) {
      e.preventDefault();
      resetAll();
    }

    // 4. Click outside widget closes it (unless TTS is active)
    if (state.isActive) {
      // Close only when the click is outside the sidebar
      if (!isInsideSidebarEvent(e)) {
        closeSidebar();
      }
    }
  }
  function handleGlobalKeydown(e) {
    var isToggleShortcut = e.shiftKey && e.altKey && (e.code === 'KeyA' || e.key === 'a' || e.key === 'A');
    if (isToggleShortcut && !isTypingTarget(e.target)) {
      e.preventDefault();
      toggleSidebar();
      return;
    }
    if (state.isActive) {
      if (e.key === 'Escape') {
        closeSidebar();
        return;
      }
      if (e.key === 'Tab') {
        maintainFocusTrap(e);
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        handleRadioArrowKey(e);
      }
    } else {
      if (isTypingTarget(e.target)) return;
    }
  }
  function maintainFocusTrap(e) {
    if (!DOM.sidebar) return;
    if (!DOM.sidebar.classList.contains('usf-sidebar--open')) return;
    var focusable = DOM.sidebar.querySelectorAll(CONFIG.focusableSelectors);
    if (focusable.length === 0) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    var activeEl = DOM.shadowRoot && DOM.shadowRoot.activeElement ? DOM.shadowRoot.activeElement : document.activeElement;
    if (e.shiftKey) {
      // Shift + Tab
      if (activeEl === first) {
        last.focus();
        e.preventDefault();
      }
    } else {
      // Tab
      if (activeEl === last) {
        first.focus();
        e.preventDefault();
      }
    }
  }
  function syncRadioGroupTabindex(group) {
    if (!group) return;
    var radios = Array.from(group.querySelectorAll('[role="radio"]'));
    if (radios.length === 0) return;
    var active = radios.find(function (r) {
      return r.classList.contains('usf-btn--active');
    }) || radios[0];
    radios.forEach(function (r) {
      return r.setAttribute('tabindex', r === active ? '0' : '-1');
    });
  }
  function syncAllRadioTabindices() {
    if (!DOM.sidebar) return;
    DOM.sidebar.querySelectorAll('[role="radiogroup"]').forEach(function (group) {
      return syncRadioGroupTabindex(group);
    });
  }
  function handleRadioArrowKey(e) {
    var activeEl = DOM.shadowRoot && DOM.shadowRoot.activeElement ? DOM.shadowRoot.activeElement : document.activeElement;
    if (!activeEl || activeEl.getAttribute('role') !== 'radio') return;
    var group = activeEl.closest('[role="radiogroup"]');
    if (!group) return;
    var radios = Array.from(group.querySelectorAll('[role="radio"]'));
    var idx = radios.indexOf(activeEl);
    if (idx === -1) return;
    e.preventDefault();
    var nextIdx = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? (idx + 1) % radios.length : (idx - 1 + radios.length) % radios.length;
    var next = radios[nextIdx];
    group.querySelectorAll('.usf-btn--active').forEach(function (r) {
      return deactivateOption(r.id);
    });
    activateOption(next.id);
    saveSettings();
    next.focus();
  }
  function isRadioElementFocused() {
    var activeEl = DOM.shadowRoot && DOM.shadowRoot.activeElement ? DOM.shadowRoot.activeElement : document.activeElement;
    return !!(activeEl && activeEl.getAttribute && activeEl.getAttribute('role') === 'radio');
  }

  // =========================================================================
  // 4. CORE LOGIC (Sidebar & Router)
  // =========================================================================

  function toggleSidebar() {
    state.isActive ? closeSidebar() : openSidebar();
  }
  function resolveFocusReturnTarget() {
    var shadowActive = DOM.shadowRoot && DOM.shadowRoot.activeElement ? DOM.shadowRoot.activeElement : null;
    var docActive = document.activeElement;
    var isOpenToggle = function isOpenToggle(el) {
      return !!(el && el.classList && el.classList.contains('usf-toggle--open'));
    };
    if (isOpenToggle(shadowActive)) return shadowActive;
    if (isOpenToggle(docActive)) return docActive;

    // Fallback: if focus is on host/body/html, return to the visible opener.
    if (docActive === DOM.host || docActive === document.body || docActive === document.documentElement) {
      var visibleBtn = Array.from(DOM.toggleBtns).find(function (btn) {
        return btn.offsetParent !== null;
      });
      if (visibleBtn) return visibleBtn;
    }
    return shadowActive || docActive || null;
  }
  function focusAfterSidebarOpen(target, skipAnimation) {
    if (!target || typeof target.focus !== 'function') return;
    var doFocus = function doFocus() {
      if (target.isConnected) target.focus();
    };
    if (skipAnimation || !DOM.sidebar) {
      requestAnimationFrame(doFocus);
      return;
    }
    var done = false;
    var focusOnce = function focusOnce() {
      if (done) return;
      done = true;
      DOM.sidebar.removeEventListener('transitionend', onTransitionEnd);
      doFocus();
    };
    var onTransitionEnd = function onTransitionEnd(event) {
      if (event.target !== DOM.sidebar) return;
      if (event.propertyName && event.propertyName !== 'transform') return;
      focusOnce();
    };
    DOM.sidebar.addEventListener('transitionend', onTransitionEnd);
    setTimeout(focusOnce, 300);
  }
  function openSidebar() {
    var skipAnimation = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : false;
    if (!DOM.sidebar) return;
    if (skipAnimation) DOM.sidebar.classList.add('usf-no-transition');
    lastFocusedEl = resolveFocusReturnTarget();
    DOM.sidebar.inert = false;
    setBackgroundInert(true);
    DOM.sidebar.classList.add('usf-sidebar--open');
    state.isActive = true;

    // Update ARIA
    DOM.toggleBtns.forEach(function (btn) {
      return btn.setAttribute('aria-expanded', 'true');
    });

    // Focus management: Set focus on the close button (fallback to the dialog itself)
    var closeBtn = DOM.sidebar.querySelector('.usf-toggle--close');
    var focusTarget = closeBtn || DOM.sidebar;
    focusAfterSidebarOpen(focusTarget, skipAnimation);
    if (skipAnimation) {
      void DOM.sidebar.offsetWidth; // Force Reflow
      DOM.sidebar.classList.remove('usf-no-transition');
    }
  }
  function closeSidebar() {
    if (!DOM.sidebar) return;
    DOM.sidebar.classList.remove('usf-sidebar--open');
    DOM.sidebar.inert = true;
    state.isActive = false;
    storage.remove(CONFIG.sidebarStateKey);
    setBackgroundInert(false);

    // Update ARIA
    DOM.toggleBtns.forEach(function (btn) {
      return btn.setAttribute('aria-expanded', 'false');
    });

    // Restore focus to the previously focused element when possible
    if (lastFocusedEl && lastFocusedEl.isConnected && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    } else {
      var visibleBtn = Array.from(DOM.toggleBtns).find(function (btn) {
        return btn.offsetParent !== null;
      });
      if (visibleBtn) visibleBtn.focus();
    }
  }
  function setBackgroundInert(shouldInert) {
    if (!DOM.sidebar || !DOM.body) return;
    if (shouldInert) {
      if (backgroundInerted) return;
      backgroundTargets = [];
      Array.from(DOM.body.children).forEach(applyBackgroundIsolation);
      startBackgroundObserver();
      backgroundInerted = true;
      return;
    }
    if (!backgroundInerted) return;
    stopBackgroundObserver();
    backgroundTargets.forEach(restoreBackgroundIsolation);
    backgroundTargets = [];
    backgroundInerted = false;
  }
  function isBackgroundTarget(el) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE) return false;
    if (DOM.host && el === DOM.host) return false;
    if (DOM.sidebar && el.contains(DOM.sidebar)) return false;
    return true;
  }
  function applyBackgroundIsolation(el) {
    if (!isBackgroundTarget(el)) return;
    if (backgroundState.has(el)) return;
    var snapshot = {};
    if ('inert' in el) {
      snapshot.mode = 'inert';
      snapshot.prevInert = !!el.inert;
      el.inert = true;
    } else {
      snapshot.mode = 'aria-hidden';
      snapshot.hadAriaHidden = el.hasAttribute('aria-hidden');
      snapshot.prevAriaHidden = el.getAttribute('aria-hidden');
      el.setAttribute('aria-hidden', 'true');
    }
    backgroundState.set(el, snapshot);
    backgroundTargets.push(el);
  }
  function restoreBackgroundIsolation(el) {
    var snapshot = backgroundState.get(el);
    if (!snapshot) return;
    if (snapshot.mode === 'inert') {
      el.inert = !!snapshot.prevInert;
    } else if (snapshot.hadAriaHidden) {
      el.setAttribute('aria-hidden', snapshot.prevAriaHidden);
    } else {
      el.removeAttribute('aria-hidden');
    }
    backgroundState["delete"](el);
  }
  function startBackgroundObserver() {
    if (backgroundObserver || !DOM.body) return;
    backgroundObserver = new MutationObserver(function (mutations) {
      if (!backgroundInerted) return;
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (!node || node.nodeType !== Node.ELEMENT_NODE) return;
          applyBackgroundIsolation(node);
        });
      });
    });
    backgroundObserver.observe(DOM.body, {
      childList: true
    });
  }
  function stopBackgroundObserver() {
    if (!backgroundObserver) return;
    backgroundObserver.disconnect();
    backgroundObserver = null;
  }
  function handleOptionClick(button) {
    var id = button.id;
    var group = button.closest('.usf-group__buttons');
    var isMulti = group && group.classList.contains('usf-group__buttons--many-options');
    var wasActive = button.classList.contains('usf-btn--active');

    // Handle Single Choice groups (Radio logic)
    if (!isMulti && group && !wasActive) {
      group.querySelectorAll('.usf-btn--active').forEach(function (sib) {
        return deactivateOption(sib.id);
      });
    }
    if (wasActive) {
      deactivateOption(id);
    } else {
      activateOption(id);
    }
    saveSettings();
  }
  function activateOption(id) {
    var btn = getById(id);
    if (btn) {
      btn.classList.add('usf-btn--active');
      if (isRadioButton(btn)) {
        btn.setAttribute('aria-checked', 'true');
        syncRadioGroupTabindex(btn.closest('[role="radiogroup"]'));
      } else {
        btn.setAttribute('aria-pressed', 'true');
      }
    }
    DOM.root.classList.add(id);
    state.settings[id] = true;
    routeFeature(id, true);
  }
  function deactivateOption(id) {
    var btn = getById(id);
    if (btn) {
      btn.classList.remove('usf-btn--active');
      if (isRadioButton(btn)) {
        btn.setAttribute('aria-checked', 'false');
        syncRadioGroupTabindex(btn.closest('[role="radiogroup"]'));
      } else {
        btn.setAttribute('aria-pressed', 'false');
      }
    }
    DOM.root.classList.remove(id);
    delete state.settings[id];
    routeFeature(id, false);
  }
  function isRadioButton(button) {
    if (!button || !button.closest) return false;
    var group = button.closest('.usf-group__buttons');
    return !!group && group.classList.contains('usf-group__buttons--one-option');
  }
  function syncAriaStates() {
    if (!DOM.sidebar) return;
    DOM.sidebar.querySelectorAll('.usf-btn').forEach(function (btn) {
      var isActive = btn.classList.contains('usf-btn--active');
      if (isRadioButton(btn)) {
        btn.setAttribute('aria-checked', isActive ? 'true' : 'false');
      } else {
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      }
    });
  }
  function routeFeature(id, isActive) {
    if (id.startsWith('usf--text-size')) adjustTextSize(id, isActive);
  }

  // =========================================================================
  // 6. TEXT RESIZE (TreeWalker + Rounding)
  // =========================================================================

  var TEXT_SCALES = {
    'usf--text-size-s': 1.1,
    'usf--text-size-m': 1.25,
    'usf--text-size-l': 1.5,
    'usf--text-size-xl': 1.75
  };
  function getTextScaleTarget(node) {
    if (!node || !node.nodeValue || !node.nodeValue.trim()) return null;
    var p = node.parentElement;
    if (!p) return null;
    var tag = p.tagName;
    if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'PATH', 'CODE', 'PRE'].includes(tag)) return null;
    if (p.closest('.usf-sidebar') || p.closest('#wpadminbar')) return null;
    return p;
  }
  function collectTextParents(rootNode, outSet) {
    if (!rootNode) return;
    if (rootNode.nodeType === Node.TEXT_NODE) {
      var target = getTextScaleTarget(rootNode);
      if (target) outSet.add(target);
      return;
    }
    var walker = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT, {
      acceptNode: function acceptNode(node) {
        return getTextScaleTarget(node) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var node;
    while (node = walker.nextNode()) {
      var _target = getTextScaleTarget(node);
      if (_target) outSet.add(_target);
    }
  }
  function applyTextScaleToElements(elements, scale, runId) {
    elements.forEach(function (el) {
      if (!el) return;
      if (runId !== textRuntime.runId) return;
      if (el.closest('.usf-sidebar') || el.closest('#wpadminbar')) return;
      if (!textRuntime.baseSizePx.has(el)) {
        var s = window.getComputedStyle(el).fontSize;
        var size = parseFloat(s);
        if (size) textRuntime.baseSizePx.set(el, size);
      }
      if (!textRuntime.baseLineHeightPx.has(el)) {
        var lh = window.getComputedStyle(el).lineHeight;
        var lineHeight = parseFloat(lh);
        if (lineHeight) textRuntime.baseLineHeightPx.set(el, lineHeight);
      }
      var base = textRuntime.baseSizePx.get(el);
      if (base) {
        var newSize = Math.round(base * scale);
        el.style.setProperty('font-size', newSize + 'px', 'important');
        var baseLineHeight = textRuntime.baseLineHeightPx.get(el);
        if (baseLineHeight) {
          var newLineHeight = Math.round(baseLineHeight * scale);
          el.style.setProperty('line-height', newLineHeight + 'px', 'important');
        }
        textRuntime.patched.add(el);
      }
    });
  }
  function flushPendingTextScale() {
    textRuntime.pendingRaf = 0;
    if (!textRuntime.activeScale) return;
    if (textRuntime.pendingElements.size === 0) return;
    var elements = Array.from(textRuntime.pendingElements);
    textRuntime.pendingElements.clear();
    applyTextScaleToElements(elements, textRuntime.activeScale, textRuntime.runId);
  }
  function queuePendingTextScale() {
    if (textRuntime.pendingRaf) return;
    textRuntime.pendingRaf = requestAnimationFrame(flushPendingTextScale);
  }
  function startTextObserver() {
    if (textRuntime.observer || !DOM.body) return;
    textRuntime.observer = new MutationObserver(function (mutations) {
      if (!textRuntime.activeScale) return;
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          collectTextParents(node, textRuntime.pendingElements);
        });
      });
      queuePendingTextScale();
    });
    textRuntime.observer.observe(DOM.body, {
      childList: true,
      subtree: true
    });
  }
  function stopTextObserver() {
    if (!textRuntime.observer) return;
    textRuntime.observer.disconnect();
    textRuntime.observer = null;
    textRuntime.pendingElements.clear();
    if (textRuntime.pendingRaf) {
      cancelAnimationFrame(textRuntime.pendingRaf);
      textRuntime.pendingRaf = 0;
    }
  }
  function adjustTextSize(id, isActive) {
    var runId = ++textRuntime.runId;

    // Reset previous changes
    textRuntime.patched.forEach(function (el) {
      el.style.removeProperty('font-size');
      el.style.removeProperty('line-height');
    });
    textRuntime.patched.clear();
    if (!isActive) {
      textRuntime.activeScale = null;
      stopTextObserver();
      return;
    }
    var scale = TEXT_SCALES[id];
    if (!scale) return;
    textRuntime.activeScale = scale;
    startTextObserver();

    // TreeWalker - efficient DOM traversal
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function acceptNode(node) {
        return getTextScaleTarget(node) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = new Set();
    var node;
    while (node = walker.nextNode()) {
      var target = getTextScaleTarget(node);
      if (target) nodes.add(target);
    }
    var candidates = Array.from(nodes);
    var chunkSize = 150;
    var index = 0;
    function processChunk() {
      if (runId !== textRuntime.runId) return;
      var limit = Math.min(index + chunkSize, candidates.length);
      for (; index < limit; index++) {
        if (runId !== textRuntime.runId) return;
        var el = candidates[index];
        applyTextScaleToElements([el], scale, runId);
      }
      if (index < candidates.length) {
        requestAnimationFrame(processChunk);
      }
    }
    requestAnimationFrame(processChunk);
  }

  // =========================================================================
  // 8. STORAGE & API
  // =========================================================================

  function loadSettings() {
    try {
      var saved = storage.get(CONFIG.storageKey);
      var parsed = saved ? JSON.parse(saved) : {};
      state.settings = filterSettings(parsed);
    } catch (e) {
      state.settings = {};
    }
  }
  function saveSettings() {
    try {
      storage.set(CONFIG.storageKey, JSON.stringify(state.settings));
    } catch (e) {}
  }
  function restoreState() {
    Object.keys(state.settings).forEach(function (id) {
      return activateOption(id);
    });
  }
  function resetAll() {
    Object.keys(state.settings).forEach(function (id) {
      return deactivateOption(id);
    });
    state.settings = {};
    storage.remove(CONFIG.storageKey);
  }
  function destroy() {
    resetAll();
    unbindEvents();
    state.isInitialized = false;
    state.isActive = false;
  }
  return {
    version: CONFIG.version,
    init: init,
    refresh: refresh,
    toggle: toggleSidebar,
    destroy: destroy
  };
}();

// EXPOSE GLOBAL API
window.uSeefy = uSeefyCore;
if (typeof Object.freeze === 'function') {
  Object.freeze(window.uSeefy);
}

// Bootstrap
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', uSeefyCore.init);
} else {
  uSeefyCore.init();
}