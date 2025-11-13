(function() {
  const dom = {
    languageSelect: document.getElementById('language-select'),
    stateFilter: document.getElementById('state-filter'),
    typeFilter: document.getElementById('type-filter'),
    searchInput: document.getElementById('search-input'),
    schemesContainer: document.getElementById('schemes-container'),
    noResults: document.getElementById('no-results'),
    resultsCount: document.getElementById('results-count'),
    year: document.getElementById('year')
  };

  function init() {
    if (dom.year) dom.year.textContent = new Date().getFullYear();
    const savedLang = I18N.getLanguage();
    dom.languageSelect.value = savedLang;
    I18N.setLanguage(savedLang);
    translateUI();

    populateFilters();
    bindEvents();
    renderSchemes();
  }

  function bindEvents() {
    dom.languageSelect.addEventListener('change', () => {
      const lang = dom.languageSelect.value;
      I18N.setLanguage(lang);
      translateUI();
      renderSchemes();
    });

    dom.stateFilter.addEventListener('change', renderSchemes);
    dom.typeFilter.addEventListener('change', renderSchemes);
    dom.searchInput.addEventListener('input', debounce(renderSchemes, 150));
  }

  function translateUI() {
    const lang = I18N.getLanguage();
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = I18N.t(key, lang);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', I18N.t(key, lang));
    });
    // Retranslate dynamic filter option labels (like "All states" / "All types")
    const allStateOpt = dom.stateFilter && dom.stateFilter.querySelector('option[value="all"]');
    if (allStateOpt) allStateOpt.textContent = I18N.t('all_states', lang);
    const allTypeOpt = dom.typeFilter && dom.typeFilter.querySelector('option[value="all"]');
    if (allTypeOpt) allTypeOpt.textContent = I18N.t('all_types', lang);
    updateResultsCount(0, window.SCHEMES.length);
  }

  function populateFilters() {
    const states = new Set([ 'All India' ]);
    const types = new Set();
    for (const s of window.SCHEMES) {
      states.add(s.state);
      types.add(s.type);
    }

    // State filter options
    const allStatesOption = document.createElement('option');
    allStatesOption.value = 'all';
    allStatesOption.textContent = I18N.t('all_states');
    dom.stateFilter.appendChild(allStatesOption);
    [...states].sort().forEach(st => {
      if (st === 'All India') return; // keep special handling only in filtering
      const opt = document.createElement('option');
      opt.value = st;
      opt.textContent = st;
      dom.stateFilter.appendChild(opt);
    });

    // Type filter options
    const allTypesOption = document.createElement('option');
    allTypesOption.value = 'all';
    allTypesOption.textContent = I18N.t('all_types');
    dom.typeFilter.appendChild(allTypesOption);
    [...types].sort().forEach(tp => {
      const opt = document.createElement('option');
      opt.value = tp;
      opt.textContent = tp;
      dom.typeFilter.appendChild(opt);
    });
  }

  function renderSchemes() {
    const lang = I18N.getLanguage();
    const state = dom.stateFilter.value;
    const type = dom.typeFilter.value;
    const query = (dom.searchInput.value || '').trim().toLowerCase();

    const filtered = window.SCHEMES.filter(s => {
      const inState = state === 'all' || s.state === 'All India' || s.state === state;
      const inType = type === 'all' || s.type === type;
      if (!inState || !inType) return false;
      if (!query) return true;

      const hay = [
        s.name?.[lang], s.description?.[lang], s.eligibility?.[lang], s.benefits?.[lang],
        s.name?.en, s.description?.en // fallback searchable
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(query);
    });

    dom.schemesContainer.innerHTML = '';
    if (filtered.length === 0) {
      dom.noResults.hidden = false;
      updateResultsCount(0, window.SCHEMES.length);
      return;
    }
    dom.noResults.hidden = true;

    const frag = document.createDocumentFragment();
    filtered.forEach(s => frag.appendChild(renderCard(s, lang)));
    dom.schemesContainer.appendChild(frag);
    updateResultsCount(filtered.length, window.SCHEMES.length);
  }

  function renderCard(scheme, lang) {
    const card = document.createElement('article');
    card.className = 'scheme-card';
    card.setAttribute('tabindex', '0');

    const title = document.createElement('h3');
    title.textContent = scheme.name?.[lang] || scheme.name?.en || '';

    const meta = document.createElement('div');
    meta.className = 'scheme-meta';
    meta.innerHTML = `
      <span class="badge">${scheme.state}</span>
      <span class="badge">${scheme.type}</span>
    `;

    const desc = document.createElement('p');
    desc.className = 'scheme-desc';
    desc.textContent = scheme.description?.[lang] || scheme.description?.en || '';

    const eligibility = document.createElement('p');
    eligibility.className = 'scheme-desc';
    eligibility.innerHTML = `<strong>${I18N.t('eligibility', lang)}: </strong>` + (scheme.eligibility?.[lang] || scheme.eligibility?.en || '');

    const benefits = document.createElement('p');
    benefits.className = 'scheme-desc';
    benefits.innerHTML = `<strong>${I18N.t('benefits', lang)}: </strong>` + (scheme.benefits?.[lang] || scheme.benefits?.en || '');

    const footer = document.createElement('div');
    footer.className = 'card-footer';

    const speakBtn = document.createElement('button');
    speakBtn.type = 'button';
    speakBtn.className = 'link-btn';
    speakBtn.textContent = I18N.t('speak_button', lang);
    speakBtn.addEventListener('click', () => speakScheme(scheme));

    const ytBtn = document.createElement('button');
    ytBtn.type = 'button';
    ytBtn.className = 'link-btn';
    ytBtn.textContent = I18N.t('tutorial_button', lang);
    ytBtn.addEventListener('click', () => openYouTubeForScheme(scheme));

    const link = document.createElement('a');
    link.href = scheme.link;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.className = 'link-btn';
    link.textContent = I18N.t('official_link', lang);

    footer.appendChild(speakBtn);
    footer.appendChild(ytBtn);
    footer.appendChild(link);

    card.appendChild(title);
    card.appendChild(meta);
    card.appendChild(desc);
    card.appendChild(eligibility);
    card.appendChild(benefits);
    card.appendChild(footer);
    return card;
  }

  function getVoiceForLang(lang) {
    const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
    if (!voices || !voices.length) return null;
    const lowerVoices = voices.map(v => ({ key: (v.lang || '').toLowerCase(), v }));
    const prefsMap = {
      'mr': ['mr-in', 'mr', 'hi-in', 'hi'],
      'hi': ['hi-in', 'hi'],
      'ta': ['ta-in', 'ta', 'en-in'],
      'te': ['te-in', 'te', 'hi-in'],
      'gu': ['gu-in', 'gu', 'hi-in'],
      'kn': ['kn-in', 'kn', 'hi-in'],
      'ml': ['ml-in', 'ml', 'en-in'],
      'or': ['or-in', 'or', 'hi-in'],
      'en': ['en-in', 'en-gb', 'en-us', 'en']
    };
    const prefs = [lang.toLowerCase()].concat(prefsMap[lang] || []);
    for (const pref of prefs) {
      const exact = lowerVoices.find(x => x.key.startsWith(pref));
      if (exact) return exact.v;
    }
    // Fallback: any Indic voice if available
    const indic = lowerVoices.find(x => /(hi|mr|ta|te|gu|kn|ml|bn|pa|or)-/.test(x.key));
    if (indic) return indic.v;
    return voices[0] || null;
  }

  async function speakScheme(scheme) {
    const lang = I18N.getLanguage();
    const title = scheme.name?.[lang] || scheme.name?.en || '';
    const desc = scheme.description?.[lang] || scheme.description?.en || '';
    const elig = scheme.eligibility?.[lang] || scheme.eligibility?.[Object.keys(scheme.eligibility || {})[0]] || '';
    const bene = scheme.benefits?.[lang] || scheme.benefits?.[Object.keys(scheme.benefits || {})[0]] || '';
    const text = `${title}. ${desc}. ${I18N.t('eligibility', lang)}: ${elig}. ${I18N.t('benefits', lang)}: ${bene}.`;

    // 1) Try HTTP TTS proxy if configured (Google Cloud or gTTS backend)
    if (window.TTS_API_URL) {
      try {
        const ok = await speakViaHttp(text, lang);
        if (ok) return;
      } catch (_) { /* fall through */ }
    }

    // 2) Fallback: Browser Web Speech API
    if (!('speechSynthesis' in window)) {
      alert('Speech not supported in this browser.');
      return;
    }
    const synth = window.speechSynthesis;
    const trySpeak = () => {
      const utter = new SpeechSynthesisUtterance(text);
      const voice = getVoiceForLang(lang);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || lang;
      } else {
        utter.lang = lang;
      }
      synth.cancel();
      synth.speak(utter);
    };
    // If voices are not loaded yet, wait once
    if (synth.getVoices().length === 0) {
      const handler = () => {
        trySpeak();
        synth.removeEventListener('voiceschanged', handler);
      };
      synth.addEventListener('voiceschanged', handler);
      // safety timer
      setTimeout(() => {
        synth.removeEventListener('voiceschanged', handler);
        trySpeak();
      }, 400);
    } else {
      trySpeak();
    }
  }

  async function speakViaHttp(text, lang) {
    try {
      const res = await fetch(String(window.TTS_API_URL).replace(/\/$/, '') + '/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang })
      });
      if (!res.ok) return false;
      const ct = res.headers.get('Content-Type') || '';
      if (!ct.includes('audio')) return false;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.play().finally(() => URL.revokeObjectURL(url));
      return true;
    } catch (e) {
      return false;
    }
  }

  function openYouTubeForScheme(scheme) {
    const lang = I18N.getLanguage();
    const title = scheme.name?.[lang] || scheme.name?.[Object.keys(scheme.name || {})[0]] || '';
    const state = scheme.state || '';
    const type = scheme.type || '';
    const queryParts = [title, state, type, 'scheme tutorial'];
    const query = queryParts.filter(Boolean).join(' ');

    const apiKey = window.YT_API_KEY; // Optional: set on page for better results
    if (!apiKey) {
      // Without API key, open a relevant YouTube search (acts as best-effort availability)
      const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=CAI%253D`;
      const win = window.open(searchUrl, '_blank', 'noopener');
      if (!win) alert(I18N.t('youtube_opening_search', lang));
      return;
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('q', query);
    url.searchParams.set('type', 'video');
    url.searchParams.set('order', 'date');
    url.searchParams.set('maxResults', '1');
    url.searchParams.set('publishedAfter', thirtyDaysAgo);
    url.searchParams.set('relevanceLanguage', lang);
    url.searchParams.set('key', apiKey);

    fetch(url.toString())
      .then(r => r.json())
      .then(data => {
        const video = data && data.items && data.items[0];
        if (!video) {
          alert(I18N.t('youtube_no_video', lang));
          return;
        }
        const videoId = video.id && (video.id.videoId || video.id.playlistId || video.id.channelId);
        const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
        const win = window.open(watchUrl, '_blank', 'noopener');
        if (!win) alert(I18N.t('youtube_opening_search', lang));
      })
      .catch(() => {
        // Fallback to search on error
        const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=CAI%253D`;
        const win = window.open(searchUrl, '_blank', 'noopener');
        if (!win) alert(I18N.t('youtube_opening_search', lang));
      });
  }

  function updateResultsCount(count, total) {
    const lang = I18N.getLanguage();
    const template = I18N.t('results_count', lang);
    dom.resultsCount.textContent = template
      .replace('{count}', String(count))
      .replace('{total}', String(total));
  }

  function debounce(fn, ms) {
    let t = null;
    return function(...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  document.addEventListener('DOMContentLoaded', init);
})();


