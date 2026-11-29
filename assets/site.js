// Pikko OS landing page.
// The hero is a working mock-up of the Pikko desktop (after the interface prototype). It runs only in the
// browser: nothing is sent anywhere, and requests are matched by keywords, not by an AI.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rupees = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
  const hhmm = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const wrap = $('#desk-wrap');
  const desk = $('#desk');

  if (desk) {
    /* ---------- Fit the 1200 x 750 desktop to the page ---------- */
    const fit = () => {
      const w = wrap.clientWidth;
      const compact = w < 760;
      wrap.classList.toggle('compact', compact);
      desk.style.setProperty('--s', compact ? 1 : w / 1200);
    };
    new ResizeObserver(fit).observe(wrap);
    fit();

    /* ---------- Clock ---------- */
    const clock = $('#clock');
    const tick = () => {
      const d = new Date();
      const day = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
      clock.textContent = `${day}  ${hhmm()}`;
    };
    tick();
    setInterval(tick, 15000);

    /* ---------- Windows ---------- */
    const wins = Object.fromEntries($$('.win', desk).map((w) => [w.dataset.win, w]));
    const titles = { slides: 'Bakery slides', web: 'Weather', tracker: 'November expenses', files: 'Files', bin: 'Bin' };
    let z = 10;
    const frontTitle = $('#front-title');

    const focusWin = (id) => {
      const w = wins[id];
      Object.values(wins).forEach((x) => x.classList.toggle('front', x === w));
      w.style.zIndex = ++z;
      frontTitle.textContent = titles[id];
    };
    const openWin = (id) => { wins[id].hidden = false; focusWin(id); };
    const closeWin = (id) => {
      wins[id].hidden = true;
      wins[id].classList.remove('front');
      const next = Object.values(wins).filter((w) => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
      if (next) focusWin(next.dataset.win); else frontTitle.textContent = 'Desktop';
    };
    Object.values(wins).forEach((w) => w.addEventListener('pointerdown', () => focusWin(w.dataset.win)));
    $$('[data-close]', desk).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); closeWin(b.dataset.close); }));
    focusWin('slides');

    // Drag windows by the title bar (desktop layout only).
    $$('.tbar', desk).forEach((bar) => {
      bar.addEventListener('pointerdown', (e) => {
        if (wrap.classList.contains('compact') || e.target.closest('button')) return;
        const w = bar.parentElement;
        const s = parseFloat(desk.style.getPropertyValue('--s')) || 1;
        const start = { x: e.clientX, y: e.clientY, l: w.offsetLeft, t: w.offsetTop };
        bar.setPointerCapture(e.pointerId);
        const move = (ev) => {
          const l = Math.min(Math.max(start.l + (ev.clientX - start.x) / s, -w.offsetWidth + 120), 1200 - 120);
          const t = Math.min(Math.max(start.t + (ev.clientY - start.y) / s, 34), 750 - 60);
          w.style.left = l + 'px';
          w.style.top = t + 'px';
        };
        const up = () => { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); };
        bar.addEventListener('pointermove', move);
        bar.addEventListener('pointerup', up);
      });
    });

    /* ---------- Slides ---------- */
    const slideMain = $('#slide-main');
    const thumbs = $$('.thumb', desk);
    const pickSlide = (i, focus) => {
      slideMain.dataset.slide = i;
      thumbs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
      if (focus) thumbs[i].focus();
    };
    thumbs.forEach((t, i) => {
      t.addEventListener('click', () => pickSlide(i));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); pickSlide((i + d + 3) % 3, true); }
      });
    });

    /* ---------- Files ---------- */
    const FOLDERS = {
      Home: [['Documents', 'Folder, 48 items'], ['Made', 'Things the AI made for you'], ['Photos', 'Folder, 1,204 items'], ['Downloads', 'Folder, 31 items']],
      Downloads: [['School fees receipt.pdf', 'PDF, 3 Nov'], ['Electricity bill Nov.pdf', 'PDF, 1 Nov'], ['Bakery logo.png', 'Image, 28 Oct'], ['Tax form 16.pdf', 'PDF, 12 Oct']],
      Made: [['Bakery slides', 'Slides, made today'], ['November expenses', 'Tracker, made today']]
    };
    const showFolder = (name) => {
      $('#folder-name').textContent = name;
      $('#folder-rows').innerHTML = FOLDERS[name].map(([n, m]) => `<li><span>${esc(n)}</span><span class="meta">${esc(m)}</span></li>`).join('');
      titles.files = `Files: ${name}`;
    };
    showFolder('Home');

    /* ---------- Bin ---------- */
    let bin = [['Old invoice.pdf', 'Deleted today, from Downloads'], ['Screenshot 20 Nov.png', 'Deleted yesterday, from Desktop'], ['Draft letter.docx', 'Deleted 22 Nov, from Documents']];
    const binRows = $('#bin-rows');
    const renderBin = () => {
      binRows.innerHTML = bin.map(([n, m], i) => `<li><span class="stack"><span>${esc(n)}</span><span class="meta">${esc(m)}</span></span><button type="button" class="btn" data-restore="${i}">Restore</button></li>`).join('');
      $('#bin-empty').hidden = bin.length > 0;
      $('#bin-ask').hidden = bin.length === 0 || !$('#bin-confirm').hidden;
      $('#bin-count').textContent = bin.length;
      $('#bin-label').textContent = bin.length ? `Bin (${bin.length})` : 'Bin';
    };
    binRows.addEventListener('click', (e) => {
      const b = e.target.closest('[data-restore]');
      if (!b) return;
      const [name, meta] = bin.splice(+b.dataset.restore, 1)[0];
      const from = meta.split('from ')[1] || 'its folder';
      renderBin();
      say({ tag: 'local', asked: 'Restore', title: `Put “${name}” back in ${from}.` });
    });
    const askEmpty = () => { $('#bin-confirm').hidden = false; $('#bin-ask').hidden = true; };
    const keepBin = () => { $('#bin-confirm').hidden = true; renderBin(); };
    $('#bin-start').addEventListener('click', askEmpty);
    $('#bin-keep').addEventListener('click', keepBin);
    $('#bin-delete').addEventListener('click', () => { bin = []; $('#bin-confirm').hidden = true; renderBin(); });
    renderBin();

    /* ---------- Expense tracker ---------- */
    const LIMIT = 35000;
    const rows = $('#rows');
    const total = () => $$('li span:last-child', rows).reduce((s, el) => s + Number(el.textContent.replace(/[^\d]/g, '')), 0);
    const renderTotal = () => {
      const t = total();
      $('#spent').textContent = rupees(t);
      $('#spent-bar').style.width = Math.min(100, (t / LIMIT) * 100) + '%';
      $('#win-tracker .tracker').classList.toggle('over', t > LIMIT);
    };
    $('#add-row').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#add-name').value.trim();
      const amt = Math.round(Number($('#add-amt').value));
      if (!name || !(amt > 0)) return;
      const li = document.createElement('li');
      li.innerHTML = `<span>${esc(name)}</span><span>${rupees(amt)}</span>`;
      rows.append(li);
      rows.scrollTop = rows.scrollHeight;
      e.target.reset();
      renderTotal();
      $('#add-name').focus();
    });

    /* ---------- Wallpaper ---------- */
    const WPS = [['dawn', 'Dawn'], ['night', 'Night'], ['monsoon', 'Monsoon']];
    const setWp = (i) => { desk.dataset.wp = WPS[i][0]; $('#wp-name').textContent = WPS[i][1]; return WPS[i][1]; };
    const nextWp = () => setWp((WPS.findIndex(([k]) => k === desk.dataset.wp) + 1) % WPS.length);
    $('#wp-next').addEventListener('click', nextWp);

    /* ---------- Control centre ---------- */
    const cc = $('#cc');
    const ccToggle = $('#cc-toggle');
    const setCC = (open) => { cc.hidden = !open; ccToggle.setAttribute('aria-expanded', String(open)); };
    ccToggle.addEventListener('click', () => setCC(cc.hidden));
    $$('.tile', cc).forEach((t) => t.addEventListener('click', () => {
      const on = t.getAttribute('aria-pressed') !== 'true';
      t.setAttribute('aria-pressed', String(on));
      const label = $('span', t);
      label.textContent = on ? label.dataset.on : label.dataset.off;
      if (t.dataset.tile === 'wifi') desk.toggleAttribute('data-wifi-off', !on);
      if (t.dataset.tile === 'night') desk.toggleAttribute('data-night', on);
    }));
    const bright = $('#cc-bright');
    const vol = $('#cc-vol');
    const setBright = (v) => { bright.value = v; desk.style.setProperty('--bright', 0.35 + (v / 100) * 0.65); };
    bright.addEventListener('input', () => setBright(+bright.value));

    const NOTES = {
      local: 'Everything stays on this device and works offline. Making slides and tools is slower and simpler.',
      hybrid: 'System jobs stay on this device. Slides, documents and new tools are made in the cloud.'
    };
    const setWhere = (w) => {
      desk.dataset.where = w;
      $$('.seg button', cc).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.where === w)));
      $('#where-note').textContent = NOTES[w];
      $('#ai-where').textContent = w === 'local' ? 'AI on device' : 'AI: device + cloud';
    };
    $$('.seg button', cc).forEach((b) => b.addEventListener('click', () => setWhere(b.dataset.where)));
    setWhere('hybrid');

    /* ---------- What Pikko says back ---------- */
    const ai = $('#ai');
    const aiBody = $('#ai-body');
    const aiTag = $('#ai-tag');
    let actions = {};

    // A reply: { tag: 'local'|'cloud'|null, asked, title, text, list: [[label, value]], buttons: [[label, fn, go?]] }
    function say(r) {
      const cloud = r.tag === 'cloud' && desk.dataset.where !== 'local';
      aiTag.className = 'where' + (r.tag ? (cloud ? ' cloud' : '') : ' none');
      aiTag.textContent = cloud ? 'Made in the cloud' : 'On this device';
      $('#ai-asked').textContent = r.asked ? `You asked: “${r.asked}”` : '';
      actions = {};
      const btns = (r.buttons || [['Close', hide]]).map(([label, fn, go], i) => {
        actions[i] = fn;
        return `<button type="button" class="btn${go ? ' go' : ''}" data-act="${i}">${esc(label)}</button>`;
      }).join('');
      aiBody.innerHTML =
        `<h3>${esc(r.title)}</h3>` +
        (r.list ? `<ul class="rows">${r.list.map(([a, b]) => `<li><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join('')}</ul>` : '') +
        (r.text ? `<p>${esc(r.text)}</p>` : '') +
        `<div class="btns">${btns}</div>`;
      ai.hidden = false;
      ai.style.zIndex = 40;
    }
    function hide() { ai.hidden = true; }
    aiBody.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (b && actions[b.dataset.act]) actions[b.dataset.act]();
    });
    $('#ai-close').addEventListener('click', hide);

    const undoReply = (asked, what) => () => say({ tag: 'local', asked, title: 'Put back as it was.', text: `Restored from the ${what} snapshot.`, buttons: [['Close', hide]] });

    const SCENES = {
      wifi(q) {
        const ask = () => say({
          tag: 'local', asked: q,
          title: 'Your Wi-Fi drops because the signal is weak on 2.4 GHz.',
          text: 'I\'ll move you to “Home-5G” on the same router and stop power saving from switching the card off. A snapshot comes first.',
          buttons: [['Fix it', done, true], ['Not now', hide]]
        });
        const done = () => {
          const t = hhmm();
          say({ tag: 'local', asked: q, title: 'Fixed. You\'re on Home-5G.', text: `Snapshot “Before Wi-Fi fix, ${t}” is saved. Say “undo that” any time to go back.`, buttons: [['Undo that', undoReply(q, t)], ['Close', hide]] });
        };
        ask();
      },
      space(q) {
        const ask = () => say({
          tag: 'local', asked: q,
          title: 'I\'ll free up 22 GB. This is exactly what goes.',
          list: [['Old installers in Downloads (14 files)', '11.8 GB'], ['Browser cache', '6.1 GB'], ['Leftovers from old updates', '3.4 GB'], ['Empty the bin', '0.9 GB']],
          text: 'Documents, photos and everything made for you stay untouched. A snapshot is taken first, so “undo that” puts it all back.',
          buttons: [['Free up 22 GB', done, true], ['Not now', hide]]
        });
        const done = () => {
          const t = hhmm();
          say({ tag: 'local', asked: q, title: 'Done. 22 GB is free.', text: `Disk went from 94% to 72% full. Snapshot “Before clean-up, ${t}” is saved.`, buttons: [['Undo that', undoReply(q, t)], ['Close', hide]] });
        };
        ask();
      },
      slides(q) {
        openWin('slides');
        pickSlide(0);
        say({
          tag: 'cloud', asked: q,
          title: 'Made 3 slides for Rise & Crumb Bakery.',
          text: 'They\'re open in a window: click the small slides to flip through. Ask for changes in plain words, or export them.',
          buttons: [['Export to PowerPoint', () => say({ tag: 'local', asked: q, title: 'Saved “Bakery slides.pptx” to Files, in Made.', buttons: [['Show me', () => { hide(); showFolder('Made'); openWin('files'); }], ['Close', hide]] }), true], ['Close', hide]]
        });
      },
      money(q) {
        openWin('tracker');
        say({ tag: 'cloud', asked: q, title: 'Made you an expense tracker.', text: 'It\'s a small working app, saved in Files under Made. Add a row and the total updates.', buttons: [['Close', hide]] });
      },
      bright(q) {
        const before = +bright.value;
        const down = /down|dim|lower|less|darker|reduce/i.test(q);
        setBright(down ? Math.max(30, before - 30) : Math.min(100, before + 30));
        say({ tag: 'local', asked: q, title: `Brightness set to ${bright.value}%.`, text: 'Small changes like this happen straight away. No need to ask first.', buttons: [['Undo that', () => { setBright(before); hide(); }], ['Close', hide]] });
      },
      sound(q) {
        const before = +vol.value;
        const down = /down|quiet|lower|less|softer|reduce|mute/i.test(q);
        vol.value = /mute/i.test(q) ? 0 : Math.max(0, Math.min(100, before + (down ? -20 : 20)));
        say({ tag: 'local', asked: q, title: vol.value == 0 ? 'Sound is muted.' : `Sound set to ${vol.value}%.`, buttons: [['Undo that', () => { vol.value = before; hide(); }], ['Close', hide]] });
      },
      wallpaper(q) {
        const name = /night|dark/i.test(q) ? setWp(1) : /monsoon|rain/i.test(q) ? setWp(2) : /dawn|morning/i.test(q) ? setWp(0) : nextWp();
        say({ tag: 'local', asked: q, title: `Wallpaper changed to ${name}.`, buttons: [['Undo that', () => { setWp(0); hide(); }], ['Close', hide]] });
      },
      files(q) {
        showFolder(/receipt|download|bill|pdf/i.test(q) ? 'Downloads' : 'Home');
        openWin('files');
        if (/receipt/i.test(q)) say({ tag: 'local', asked: q, title: 'Found it: “School fees receipt.pdf”, in Downloads.', text: 'Downloaded on 3 November.', buttons: [['Close', hide]] });
        else hide();
      },
      empty(q) {
        openWin('bin');
        if (bin.length) askEmpty();
        say({ tag: 'local', asked: q, title: 'This one needs your OK.', text: 'Emptying the bin deletes files for good, and snapshots don\'t cover it. Check the list in the Bin window and confirm there.', buttons: [['Close', hide]] });
      },
      bin() { openWin('bin'); hide(); },
      weather() { openWin('web'); hide(); },
      keys(q) {
        say({ tag: null, asked: q, title: 'That one stays with you.', text: 'Pikko never types passwords, approves payments or sends messages on its own. It can open the right page and leave the last step to you.' });
      },
      unknown(q) {
        say({ tag: null, asked: q, title: 'This preview only knows a few requests.', text: 'Try Wi-Fi, free up space, slides, expenses, brightness, sound, wallpaper, files or the bin. The real Pikko understands plain language.' });
      }
    };

    const ROUTES = [
      [/password|pay|bank|card|otp|send (a |an )?(message|email|mail)|whatsapp/i, 'keys'],
      [/wi-?fi|wifi|internet|network|connection|dropping|disconnect/i, 'wifi'],
      [/empty.*(bin|trash)|(bin|trash).*empty/i, 'empty'],
      [/space|storage|disk|full|clean|slow/i, 'space'],
      [/slide|presentation|deck|powerpoint/i, 'slides'],
      [/expense|budget|money|spend|track|rupee|₹/i, 'money'],
      [/bright|dim|screen (is )?(too )?(dark|light)/i, 'bright'],
      [/volume|sound|quiet|loud|mute|audio/i, 'sound'],
      [/wallpaper|background|night|monsoon|dawn/i, 'wallpaper'],
      [/file|folder|receipt|download|document|find/i, 'files'],
      [/\bbin\b|trash|deleted|restore/i, 'bin'],
      [/weather|rain|temperature/i, 'weather']
    ];
    const route = (q) => (ROUTES.find(([re]) => re.test(q)) || [null, 'unknown'])[1];

    /* ---------- The dock ---------- */
    const input = $('#ask');
    let intro = null;
    const stopIntro = () => { if (intro) { clearTimeout(intro); intro = null; } };
    const run = (q) => {
      q = q.trim();
      if (!q) return;
      setCC(false);
      SCENES[route(q)](q);
    };
    $('#ask-form').addEventListener('submit', (e) => { e.preventDefault(); stopIntro(); run(input.value); input.value = ''; });
    $$('.chip', desk).forEach((c) => c.addEventListener('click', () => { stopIntro(); input.value = ''; run(c.dataset.ask); }));
    $('#mic').addEventListener('click', () => { stopIntro(); say({ tag: null, title: 'Speaking comes with the full desktop.', text: 'In this preview, type your request instead.' }); });
    $$('[data-open]', desk).forEach((b) => b.addEventListener('click', () => {
      stopIntro();
      if (b.dataset.folder) showFolder(b.dataset.folder);
      openWin(b.dataset.open);
    }));
    desk.addEventListener('pointerdown', stopIntro);
    input.addEventListener('focus', stopIntro);
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !desk.contains(document.activeElement)) return;
      if (!cc.hidden) { setCC(false); ccToggle.focus(); } else if (!ai.hidden) hide();
    });

    // One opening moment: the first request types itself into the dock, once, when the desktop comes into view.
    const playIntro = () => {
      const q = 'My Wi-Fi keeps dropping';
      if (reduce) { run(q); return; }
      let i = 0;
      const step = () => {
        input.value = q.slice(0, ++i);
        intro = setTimeout(i < q.length ? step : () => { intro = null; input.value = ''; run(q); }, i < q.length ? 55 + Math.random() * 45 : 420);
      };
      intro = setTimeout(step, 500);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io.disconnect(); playIntro(); } }, { threshold: 0.5 });
      io.observe(wrap);
    }
  }

  /* ---------- Install tabs ---------- */
  const tabs = $$('[role="tab"][aria-controls]');
  const select = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (move) { e.preventDefault(); select(tabs[(i + move + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
  // Open the tab that matches the visitor's computer.
  const ua = navigator.userAgent;
  const guess = /Macintosh|Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua) ? 'tab-mac' : /Windows/.test(ua) ? 'tab-windows' : null;
  if (guess) select(document.getElementById(guess));
  // "Install on Mac" and friends in Where Pikko runs open the matching tab.
  $$('[data-install]').forEach((a) => {
    a.addEventListener('click', () => select(document.getElementById(a.dataset.install)));
  });

  /* ---------- Copy buttons ---------- */
  $$('.copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.parentElement.querySelector('code').innerText;
      try { await navigator.clipboard.writeText(code); btn.textContent = 'Copied'; } catch { btn.textContent = 'Select and copy'; }
      setTimeout(() => { btn.textContent = 'Copy'; }, 2000);
    });
  });
})();
