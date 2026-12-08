(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.getElementById('code-background');
  const ctx = canvas.getContext('2d');
  const toggle = document.getElementById('motion-toggle');
  let paused = reduceMotion.matches;
  let frame = 0;
  let previousTime = 0;
  let streams = [];
  let width = 0;
  let height = 0;
  const lines = [
    '01001000 01000101 01001100 01001100 01001111',
    'ben@portfolio:~$ ./explore --networks --systems',
    'struct packet { source; destination; payload; };',
    'SYN > SYN-ACK > ACK // connection established',
    '0x00FF  0xA140  0xBEEF  0x0101  0xCAFE',
    'while (curious) { learn(); build(); repeat(); }',
    '~/projects/  networks/  systems/  embedded/',
    'sensor.read() >> buffer >> process >> visualize',
    'TCP/IP :: ROUTING :: MEMORY :: SOFTWARE',
    '10110101 00101100 11010010 01010111 10001001'
  ];
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    streams = Array.from({ length: Math.ceil(height / 46) }, (_, i) => ({
      x: Math.random() * (width + 800) - 800,
      y: i * 46 + 25,
      speed: 12 + Math.random() * 23,
      text: lines[i % lines.length],
      alpha: .22 + Math.random() * .35
    }));
    draw(0);
  }
  function draw(delta) {
    ctx.clearRect(0, 0, width, height);
    ctx.font = '13px Consolas, monospace';
    streams.forEach(stream => {
      stream.x += stream.speed * delta;
      const length = ctx.measureText(stream.text).width;
      if (stream.x > width + 50) stream.x = -length - 50;
      ctx.fillStyle = `rgba(95, 255, 100, ${stream.alpha})`;
      ctx.fillText(stream.text, stream.x, stream.y);
    });
  }
  function animate(time) {
    draw(previousTime ? Math.min((time - previousTime) / 1000, .05) : 0);
    previousTime = time;
    frame = requestAnimationFrame(animate);
  }
  function syncAnimation() {
    cancelAnimationFrame(frame);
    previousTime = 0;
    document.body.classList.toggle('motion-paused', paused);
    toggle.textContent = paused ? 'Resume animation' : 'Pause animation';
    toggle.setAttribute('aria-pressed', String(paused));
    if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
  }
  toggle.addEventListener('click', () => { paused = !paused; syncAnimation(); });
  reduceMotion.addEventListener('change', event => { paused = event.matches; syncAnimation(); });
  document.addEventListener('visibilitychange', syncAnimation);
  window.addEventListener('resize', resize);
  resize();
  syncAnimation();
  const typed = document.getElementById('typed-command');
  if (typed && !paused) {
    const command = 'whoami';
    let count = 0;
    typed.textContent = '';
    const typing = setInterval(() => {
      if (paused || document.hidden) { typed.textContent = command; clearInterval(typing); return; }
      typed.textContent = command.slice(0, ++count);
      if (count === command.length) clearInterval(typing);
    }, 140);
  }
  const form = document.getElementById('terminal-form');
  if (!form) return;
  const input = document.getElementById('terminal-input');
  const output = document.getElementById('terminal-output');
  const history = [];
  let historyIndex = 0;
  function print(text, href, label) {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    if (href) {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = label;
      paragraph.append(' ', link);
    }
    output.append(paragraph);
    while (output.children.length > 40) output.firstElementChild.remove();
    output.scrollTop = output.scrollHeight;
  }
  function run(value) {
    const command = value.trim().toLowerCase();
    if (!command) return;
    history.push(value.trim());
    historyIndex = history.length;
    print(`ben@portfolio:~$ ${value.trim()}`);
    switch (command) {
      case 'help': print('about     Read my background\nprojects  Explore my technical work\nskills    View my toolkit\nwhoami    Identify the operator\nclear     Clear this terminal\nsecret    A little something extra\n\nUse ↑ / ↓ for command history.'); break;
      case 'about': print('USMA cadet studying Computer Science. Interested in engineering, technology, and leadership.', 'about.html', 'Open profile'); break;
      case 'projects': print('Workspace: SPEAR-THOR / computer networks / operating systems / embedded systems.', 'projects.html', 'Open projects'); break;
      case 'skills': print('Programming: Python, C, Java\nSystems: Linux, Windows\nNetworking: TCP/IP, Routing, Wireshark\nHardware: Raspberry Pi, Embedded Systems\nTools: Git, GitHub, VS Code'); break;
      case 'whoami': print('Ben Guettler\nUSMA Cadet / Computer Science\nOff screen: volleyball, fitness, snowboarding.'); break;
      case 'clear': output.replaceChildren(); break;
      case 'secret': print('ACCESS GRANTED\n\n  [ curiosity ] --> [ build ] --> [ learn ]\n        ^__________________________|\n\nThe best command is the next thing you learn.'); break;
      default: print(`Command not found: ${value.trim()}. Type help to see available commands.`);
    }
    input.value = '';
  }
  form.addEventListener('submit', event => { event.preventDefault(); run(input.value); });
  document.querySelectorAll('[data-command]').forEach(button => {
    button.addEventListener('click', () => { run(button.dataset.command); input.focus({ preventScroll: true }); });
  });
  input.addEventListener('keydown', event => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    historyIndex = Math.max(0, Math.min(history.length, historyIndex + (event.key === 'ArrowUp' ? -1 : 1)));
    input.value = history[historyIndex] || '';
  });
})();
