// A portfolio command menu. No shell or arbitrary code execution.
export function initTerminal(profile) {
  const form = document.getElementById('terminal-form');
  const input = document.getElementById('terminal-input');
  const last = document.getElementById('terminal-command');
  const output = document.getElementById('terminal-output');
  const history = [];
  let cursor = 0, draft = '';

  function node(tag, text, name) {
    const el = document.createElement(tag);
    if (name) el.className = name;
    if (text) el.textContent = text;
    return el;
  }

  function navigate(id) {
    last.textContent = 'whoami';
    commands.whoami[1]();
    const target = document.getElementById(id);
    const heading = target.querySelector('h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});

  }

  function contacts() {
    for (const [label, url] of [['GitHub',profile.github], ['LinkedIn',profile.linkedin]]) {
      const link = node('a',label);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      output.append(link, node('br'));
    }
  }
  function help() {
    const list = node('div','','terminal-help');
    for (const [name,[label]] of Object.entries(commands)) {
      const row = node('div');
      const button = node('button',name);
      button.type = 'button';
      button.dataset.command = name;
      row.append(button,node('span',label));
      list.append(row);
    }
    output.append(list);
  }

  const commands = {
    stack: ['languages & tools',() => navigate('stack')],
    whoami: ['profile',() => {
      output.textContent = [profile.fullName,profile.degree + ' @ ' + profile.school,
        profile.role].join('\n');
    }],
    experience: ['education & work',() => navigate('experience')],
    projects: ['browse projects',() => navigate('projects')],
    contact: ['contact links',contacts],
    help: ['commands',help],
    clear: ['clear output',() => {last.textContent = '';}],
  };
  function run(raw, remember = true) {
    const name = raw.trim().toLowerCase();
    if (!name) return;
    if (remember && history.at(-1) !== name) history.push(name);
    if (history.length > 40) history.shift();
    cursor = history.length;
    input.value = draft = '';
    last.textContent = name;
    output.replaceChildren();
    if (Object.hasOwn(commands,name)) commands[name][1]();
    else output.textContent = 'Unknown command: ' + name + '\nType help for available commands.';
  }
  form.addEventListener('submit',event => {
    event.preventDefault();
    run(input.value);
  });
  form.closest('.terminal').addEventListener('click',event => {
    const button = event.target.closest('[data-command]');
    if (button) run(button.dataset.command);
  });
  input.addEventListener('keydown',event => {
    if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Tab') {
      const prefix = input.value.trim().toLowerCase();
      const matches = Object.keys(commands).filter(name => name.startsWith(prefix));
      if (prefix && matches.length === 1 && matches[0] !== prefix) {
        event.preventDefault();
        input.value = matches[0];
      }
    } else if (history.length && ['ArrowUp','ArrowDown'].includes(event.key)) {
      event.preventDefault();
      if (cursor === history.length) draft = input.value;
      cursor = Math.min(history.length,Math.max(0,cursor + (event.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[cursor] ?? draft;
    }
  });
  run('whoami',false);
}
