// The dot of «ذ» is the record button. Press and hold plays an example; nothing is recorded.
(() => {
  const examples = [
    ['ذكرني غدا على الساعة العاشرة ليلا نعيط لخويا', 'تم حفظ التذكير غداً على الساعة العاشرة ليلاً'],
    ['كي نكون في العاصمة ذكرني نكلم صديق قديم', 'تم حفظ التذكير عند وصولك إلى الجزائر العاصمة'],
    ['ذكرني بعد 10 دقايق نطفي الفرن', 'تم حفظ التذكير بعد 10 دقائق'],
  ];
  const mic = document.getElementById('mic');
  const demo = mic.closest('.demo');
  const words = document.getElementById('words');
  const answer = document.getElementById('answer');
  let next = 0, shown = 0, timer = 0, holding = false;

  function start() {
    if (holding) return;
    holding = true; shown = 0;
    answer.textContent = '';
    words.textContent = 'جاري الاستماع…';
    demo.classList.add('listening');
    const spoken = examples[next][0].split(' ');
    timer = setInterval(() => {
      shown += 1;
      words.textContent = spoken.slice(0, shown).join(' ');
      if (shown >= spoken.length) { clearInterval(timer); answer.textContent = 'ارفع صبعك'; }
    }, 300);
  }

  function stop(finished) {
    if (!holding) return;
    holding = false;
    clearInterval(timer);
    demo.classList.remove('listening');
    const [sentence, result] = examples[next];
    if (finished && shown >= sentence.split(' ').length) {
      answer.textContent = result;
      next = (next + 1) % examples.length;
    } else {
      words.textContent = 'خلي صبعك على النقطة حتى تكمل الجملة';
      answer.textContent = '';
    }
  }

  mic.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    mic.setPointerCapture(e.pointerId);
    start();
  });
  mic.addEventListener('pointerup', () => stop(true));
  mic.addEventListener('pointercancel', () => stop(false));
  mic.addEventListener('contextmenu', e => e.preventDefault());
  mic.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) start(); } });
  mic.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(true); } });
  mic.addEventListener('blur', () => stop(false));

  // Say it before the download, not after a failed install.
  const ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android (\d+)/.exec(ua);
  const note = apple ? 'التطبيق لأندرويد برك. ما كاينش نسخة للآيفون ضرك.'
    : android && +android[1] < 8 ? 'هاتفك فيه أندرويد قديم. التطبيق يحتاج أندرويد 8 وما فوق.'
    : !android ? 'افتح هذا الموقع من هاتف أندرويد باش تثبت التطبيق (6.9 MB).' : '';
  if (note) document.querySelectorAll('[data-fit]').forEach(p => { p.textContent = note; });

  // On phones the download button follows, except where one is already on screen.
  const dock = document.getElementById('dock');
  const buttons = [...document.querySelectorAll('[data-download]')].filter(b => !dock.contains(b));
  if ('IntersectionObserver' in window) {
    const visible = new Set();
    const watch = new IntersectionObserver(list => {
      list.forEach(x => (x.isIntersecting ? visible.add(x.target) : visible.delete(x.target)));
      dock.hidden = apple || visible.size > 0;
    });
    buttons.forEach(b => watch.observe(b));
  }
})();
