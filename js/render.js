import { repositoryDescription } from './github.js';
// DOM rendering helpers. Content comes from the data/ modules.
function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function externalLink(href, label, className) {
  const link = element('a', className, label);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

export function renderProfile(profile) {
  setText('profile-handle', '@' + profile.username);
  document.getElementById('profile-handle').href = profile.github;
  document.getElementById('all-repositories').href = profile.github + '?tab=repositories';
  const name = document.getElementById('hero-title');
  name.replaceChildren(document.createTextNode(profile.name), element('span', 'accent-dot', '.'));
  setText('intro', profile.intro);
  setText('terminal-title', profile.terminalName);
  setText('footer-name', profile.name);
  setText('year', new Date().getFullYear());

  const github = externalLink(profile.github, 'GitHub', 'social primary');
  const linkedin = externalLink(profile.linkedin, 'LinkedIn', 'social secondary');
  document.getElementById('social-links').replaceChildren(github, linkedin);
  const groups = Object.entries(profile.stack).map(([label, tools]) => {
    const group = element('div', 'stack-group');
    const tags = element('dd');
    tags.append(...tools.map(tool => element('span', 'tool-tag', tool)));
    group.append(element('dt', null, label), tags);
    return group;
  });
  document.getElementById('stack-list').replaceChildren(...groups);
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function animatePreview(preview,direction) {
  if (reduced.matches || !preview.animate) return;
  // Only animate the current sheet. Fast scrolling cancels the previous turn.
  preview.getAnimations({subtree:true}).filter(a => a.id === 'turn').forEach(a => a.cancel());
  const timing = {id:'turn',duration:450,easing:'cubic-bezier(.2,.8,.24,1)',fill:'backwards'};
  preview.animate([
    {transform:'perspective(900px) translateY(' + direction*18 + 'px) rotateX(' + direction*-9 + 'deg) scale(.96)',opacity:.72},
    {transform:'perspective(900px) translateY(' + direction*-2 + 'px) rotateX(1deg) scale(1.005)',offset:.74},
    {transform:'none',opacity:1}
  ],timing);
  preview.querySelectorAll('h3, p:not([hidden]), #preview-link:not([hidden])').forEach((node,i) => {
    node.animate([{opacity:0,transform:'translateY(' + direction*10 + 'px)'},{opacity:1,transform:'none'}],
      {...timing,duration:300,delay:35+i*42});
  });
}

export function renderProjects(projects) {
  function makeRow(project) {
    const row = project.url
      ? externalLink(project.url, undefined, 'project-row')
      : element('article', 'project-row');
    if (!project.url) row.tabIndex = 0;
    const stack = Array.isArray(project.stack) ? project.stack.join(' · ') : project.stack;
    row.append(element('h3', null, project.name), element('span', null, stack || project.language));
    row.setAttribute('aria-description', project.description || '');
    return row;
  }
  const grid = document.getElementById('project-list');
  const more = document.getElementById('more');
  const footer = document.querySelector('footer');
  const up = document.querySelector('.up');
  const arrivals = window.IntersectionObserver && new IntersectionObserver(entries => {
    let delay = 0;
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      refreshDescription(target);
      arrivals.unobserve(target);
      target.style.setProperty('--delay', delay + 'ms');
      target.classList.add('arrive');
      delay = Math.min(240,delay + 60);
    }
  });
  const preview = document.getElementById('project-preview');
  const centered = matchMedia('(max-width: 740px) and (min-height: 461px)');
  const dock = preview.parentElement;
  const section = document.getElementById('projects');
  // Recenter after fonts load or a repository description changes height.
  function measureDock() {
    section.style.setProperty('--dock-half', dock.offsetHeight / 2 + 'px');
    schedule();
  }
  if (window.ResizeObserver) new ResizeObserver(measureDock).observe(dock);

  let active, frame, keyboardRow, pointerRow;

  function refreshDescription(row) {
    repositoryDescription(row.href).then(text => {
      if (!text) return;
      row.setAttribute('aria-description', text);
      // A late response belongs to its own row, never to a newer selection.
      if (active === row) setText('preview-copy',text);
    });
  }
  function select(row) {
    if (!row || row === active) return;
    const index = Number(row.dataset.index);
    const direction = active && index < Number(active.dataset.index) ? -1 : 1;
    const project = projects[index - 1];
    active?.removeAttribute('aria-current');
    active = row;
    row.setAttribute('aria-current','true');
    grid.style.setProperty('--marker', row.offsetTop + row.offsetHeight / 2 + 'px');
    setText('preview-name',project.name);
    setText('preview-copy',row.getAttribute('aria-description'));
    if (!arrivals) refreshDescription(row);
    setText('preview-category',project.category || project.language);
    if (project.url) preview.href = project.url;
    else preview.removeAttribute('href');
    document.getElementById('preview-link').hidden = !project.url;
    animatePreview(preview,direction);
  }
  function sync() {
    frame = 0;
    const box = grid.getBoundingClientRect();
    const rows = grid.children;
    // Keep the selected link just below the floating card.
    const focusLine = centered.matches
      ? Math.min(innerHeight - 30, innerHeight / 2 + dock.offsetHeight / 2 + 24)
      : innerHeight / 2;
    // Ease the focus line down near the footer so the last row is reachable.
    const remaining = document.documentElement.scrollHeight - innerHeight - scrollY;
    const allowance = footer.hidden ? 0 : Math.max(0,box.bottom - remaining - focusLine);
    const run = Math.max(1,Math.min(innerHeight * .62,box.height - allowance));
    const offset = focusLine - box.top + allowance * Math.max(0,1-remaining / run);
    const index = Math.floor(Math.max(0,offset) / Math.max(1,box.height) * rows.length);
    select(keyboardRow || pointerRow || rows[Math.min(index,rows.length-1)]);
    updateArrow();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(sync);
  }
  function resize() {
    if (active) grid.style.setProperty('--marker', active.offsetTop + active.offsetHeight / 2 + 'px');
    schedule();
  }
  grid.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    pointerRow = null;
    keyboardRow = e.target.closest('.project-row');
    select(keyboardRow);
  });
  grid.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !(e.movementX || e.movementY)) return;
    const row = e.target.closest('.project-row');
    if (!row) return;
    keyboardRow = null;
    pointerRow = row;
    select(row);
  });
  function resumeScroll() { keyboardRow = null; }
  grid.addEventListener('focusout',resumeScroll);
  for (const name of ['wheel','touchstart','pointerdown']) {
    window.addEventListener(name,resumeScroll,{passive:true});
  }
  window.addEventListener('keydown', e => {
    if (e.key !== 'Tab') resumeScroll();
  });
  window.addEventListener('scroll',() => { pointerRow = null; schedule(); },{passive:true});
  window.addEventListener('resize',resize);
  document.fonts.ready.then(resize);
  if (!projects.length) preview.parentElement.hidden = true;
  let count = 0;
  const observer = window.IntersectionObserver && new IntersectionObserver(entries => {
    if (entries.some(e => e.isIntersecting)) appendBatch();
  }, {rootMargin:'0px 0px 220px'});
  function appendBatch(event) {
    observer?.disconnect();
    const batch = projects.slice(count, count + 4).map(makeRow);
    grid.append(...batch);
    batch.forEach((card,i) => {
      card.dataset.index = count + i + 1;
      arrivals?.observe(card);
    });
    select(active || batch[0]);
    resize();
    count += batch.length;
    more.hidden = count >= projects.length;
    footer.hidden = !more.hidden;
    if (!more.hidden) observer?.observe(more);
    if (event && batch.length) {
      batch[0].tabIndex = -1;
      batch[0].focus();
    }
    updateArrow();
  }
  function updateArrow() {
    up.hidden = scrollY < innerHeight * .65 || (!footer.hidden && footer.getBoundingClientRect().top <= innerHeight);
  }
  more.onclick = appendBatch;


  appendBatch();
}

export function renderExperience(experience) {
  const list = document.getElementById('experience-list');
  const preview = document.getElementById('experience-preview');
  if (!experience.length) {
    document.getElementById('experience').hidden = true;
    return;
  }
  let active = -1, frame, focused = false;
  function select(index) {
    if (active === index) return;
    const direction = index < active ? -1 : 1;
    const item = experience[index];
    list.children[active]?.setAttribute('aria-pressed','false');
    list.children[index].setAttribute('aria-pressed','true');
    setText('experience-kind',item.kind || 'Experience');
    setText('experience-status',item.current ? 'Current' : '');
    setText('experience-role',item.role);
    setText('experience-place',item.name);
    setText('experience-detail',item.detail || '');
    document.getElementById('experience-detail').hidden = !item.detail;
    if (active !== -1) animatePreview(preview,direction);
    active = index;
  }
  const rows = experience.map((item,index) => {
    const row = element('button', item.current ? 'timeline-item current' : 'timeline-item');
    row.type = 'button';
    row.setAttribute('aria-controls','experience-preview');
    row.setAttribute('aria-pressed','false');
    row.setAttribute('aria-description',[item.current && 'Current',item.role,item.detail].filter(Boolean).join('. '));
    row.append(element('span','experience-name',item.name),element('span','date',item.period));
    row.addEventListener('pointermove',e => {
      if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) select(index);
    });
    row.addEventListener('focus',() => {
      focused = row.matches(':focus-visible');
      if (focused) select(index);
    });
    row.addEventListener('blur',() => { focused = false; });
    row.addEventListener('click',() => select(index));
    return row;
  });
  list.replaceChildren(...rows);
  select(0);
  function sync() {
    frame = 0;
    if (focused) return;
    const box = list.getBoundingClientRect();
    if (box.bottom < 0 || box.top > innerHeight) return;
    const ratio = (innerHeight * .5 - box.top) / box.height;
    select(Math.max(0, Math.min(rows.length - 1, Math.floor(ratio * rows.length))));
  }
  window.addEventListener('scroll',() => {
    if (!frame) frame = requestAnimationFrame(sync);
  },{passive:true});
}
