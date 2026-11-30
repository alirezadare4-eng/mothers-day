(() => {
  const TRIBUTE_LINES = [
    { time: 0, text: 'برای تو که زیباترین ترانه‌ی زندگی منی…' },
    { time: 9, text: 'مادرم، هنوز هم آرام‌ترین جای دنیا صدای توست.' },
    { time: 18, text: 'هرچقدر هم بزرگ شوم، در آغوش تو هنوز همان کودکِ بی‌دغدغه‌ام.' },
    { time: 29, text: 'دست‌های مهربانت، گرم‌ترین پناه این دنیای سرد است.' },
    { time: 38, text: 'با حضور توست که خانه، بوی زندگی و روشنایی می‌گیرد.' },
    { time: 48, text: 'مادر، تو همه جان و دل منی…' },
    { time: 57, text: 'دلیل لبخندهایم، و دعای خیرِ پشتِ تمام روزهایم.' },
    { time: 66, text: 'هیچ کلمه‌ای نمی‌تواند اندازه‌ی مهربانیِ بی‌دریغت را توصیف کند.' },
    { time: 77, text: 'خوشبختی یعنی هر صبح، هنوز سایه‌ی پرمهر تو روی سرم هست.' },
    { time: 86, text: 'گاهی در سکوت، به تمام زحمت‌هایی فکر می‌کنم که بی‌صدا کشیدی…' },
    { time: 96, text: 'به تمام شب‌هایی که بیدار ماندی تا من آرام بخوابم.' },
    { time: 104, text: 'تو سنگ صبور تمامِ روزهای سخت و بی‌قراری‌های من بودی.' },
    { time: 114, text: 'مرهمی بی‌منت روی تمام خستگی‌های دلم…' },
    { time: 122, text: 'اگر امروز ایستاده‌ام، به پشتوانه‌ی عشق و دعای توست.' },
    { time: 131, text: 'لبخندت برایم باارزش‌ترین داراییِ تمامِ دنیاست.' },
    { time: 139, text: 'مادرم، همیشه بمان و بتاب در زندگی‌ام…' },
    { time: 149, text: 'سایه‌ات همیشه مستدام، تنت سالم و دلت همیشه آرام.' },
    { time: 159, text: 'از صمیم قلب دوستت دارم، بیشتر از آن‌چه هرگز به زبان آورده‌ام.' },
    { time: 169, text: 'روزت مبارک، فرشته‌ی زمینی من ♥' }
  ];

  const audio = document.getElementById('audioPlayer');
  const playPauseBtn = document.getElementById('playPauseBtn');
  const vinylToggle = document.getElementById('vinylToggle');
  const replayBtn = document.getElementById('replayBtn');
  const progressBar = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const currentTimeEl = document.getElementById('currentTime');
  const durationTimeEl = document.getElementById('durationTime');

  const poetryStage = document.getElementById('poetryStage');
  const poetryTrack = document.getElementById('poetryTrack');

  const openLetterBtn = document.getElementById('openLetterBtn');
  const closeLetterBtn = document.getElementById('closeLetterBtn');
  const letterBackdrop = document.getElementById('letterBackdrop');
  const letterModal = document.getElementById('letterModal');
  const letterBody = document.getElementById('letterBody');

  const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

  let activeIndex = 0;
  let isSeeking = false;
  let letterButtons = [];
  let poetryItems = [];

  function toPersianDigits(str) {
    return String(str).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '۰۰:۰۰';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const padded = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    return toPersianDigits(padded);
  }

  function setArmAngle(isPlaying, progressRatio) {
    if (!isPlaying) {
      document.documentElement.style.setProperty('--arm-angle', '0deg');
      return;
    }
    const clamped = Math.max(0, Math.min(1, progressRatio || 0));
    const angle = 22 + clamped * 11;
    document.documentElement.style.setProperty('--arm-angle', `${angle.toFixed(2)}deg`);
  }

  function findLineIndex(currentSec) {
    let idx = 0;
    for (let i = 0; i < TRIBUTE_LINES.length; i += 1) {
      if (currentSec >= TRIBUTE_LINES[i].time) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }

  function buildPoetryTrack() {
    poetryTrack.innerHTML = '';
    poetryItems = TRIBUTE_LINES.map((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'poetry-item';
      btn.textContent = item.text;
      btn.addEventListener('click', () => {
        audio.currentTime = item.time;
        activeIndex = idx;
        renderPoetry(idx, true);
        updateProgressUI();
        if (audio.paused) {
          playAudio();
        }
      });
      poetryTrack.appendChild(btn);
      return btn;
    });
  }

  function renderPoetry(index, animate = true) {
    poetryItems.forEach((el, i) => {
      el.classList.toggle('is-active', i === index);
      el.classList.toggle('is-near', Math.abs(i - index) === 1);
      el.setAttribute('aria-current', i === index ? 'true' : 'false');
    });

    const activeEl = poetryItems[index];
    if (activeEl) {
      if (!animate) {
        poetryTrack.classList.add('no-transition');
      }
      const stageHeight = poetryStage.clientHeight;
      const itemCenter = activeEl.offsetTop + activeEl.offsetHeight / 2;
      const offsetY = stageHeight / 2 - itemCenter;
      poetryTrack.style.transform = `translateY(${offsetY}px)`;
      if (!animate) {
        // Force reflow so subsequent transitions animate smoothly
        void poetryTrack.offsetHeight;
        poetryTrack.classList.remove('no-transition');
      }
    }

    letterButtons.forEach((btn, i) => {
      btn.classList.toggle('is-active', i === index);
    });
  }

  function buildFullLetter() {
    letterBody.innerHTML = '';
    letterButtons = TRIBUTE_LINES.map((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'letter-line-btn';
      btn.textContent = item.text;
      if (idx === activeIndex) btn.classList.add('is-active');
      btn.addEventListener('click', () => {
        audio.currentTime = item.time;
        updateProgressUI();
        if (audio.paused) {
          playAudio();
        }
        closeLetter();
      });
      letterBody.appendChild(btn);
      return btn;
    });
  }

  function updateProgressUI() {
    const duration = audio.duration || 183;
    const current = audio.currentTime || 0;
    const ratio = duration > 0 ? Math.min(1, Math.max(0, current / duration)) : 0;

    if (!isSeeking) {
      progressBar.value = (ratio * 100).toFixed(2);
    }
    progressFill.style.width = `${(ratio * 100).toFixed(2)}%`;
    currentTimeEl.textContent = formatTime(current);

    if (!audio.paused) {
      setArmAngle(true, ratio);
    }

    const nextIndex = findLineIndex(current);
    if (nextIndex !== activeIndex) {
      activeIndex = nextIndex;
      renderPoetry(activeIndex, true);
    }
  }

  async function playAudio() {
    try {
      await audio.play();
      document.body.classList.add('is-playing', 'has-started');
      playPauseBtn.setAttribute('aria-label', 'توقف آهنگ');
      const ratio = audio.duration ? audio.currentTime / audio.duration : 0;
      setArmAngle(true, ratio);
    } catch (err) {
      // Browser autoplay restriction or missing file
      console.error('Audio playback failed:', err);
    }
  }

  function pauseAudio() {
    audio.pause();
    document.body.classList.remove('is-playing');
    playPauseBtn.setAttribute('aria-label', 'پخش آهنگ');
    setArmAngle(false, 0);
  }

  function togglePlay() {
    if (audio.paused) {
      playAudio();
    } else {
      pauseAudio();
    }
  }

  function openLetter() {
    letterModal.hidden = false;
    closeLetterBtn.focus();
  }

  function closeLetter() {
    letterModal.hidden = true;
    openLetterBtn.focus();
  }

  // Event listeners
  playPauseBtn.addEventListener('click', togglePlay);
  vinylToggle.addEventListener('click', togglePlay);

  replayBtn.addEventListener('click', () => {
    audio.currentTime = 0;
    activeIndex = 0;
    renderPoetry(0, false);
    updateProgressUI();
    playAudio();
  });

  audio.addEventListener('loadedmetadata', () => {
    durationTimeEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', updateProgressUI);

  audio.addEventListener('ended', () => {
    pauseAudio();
    activeIndex = TRIBUTE_LINES.length - 1;
    renderPoetry(activeIndex, false);
  });

  progressBar.addEventListener('input', () => {
    isSeeking = true;
    const duration = audio.duration || 183;
    const targetTime = (Number(progressBar.value) / 100) * duration;
    progressFill.style.width = `${progressBar.value}%`;
    currentTimeEl.textContent = formatTime(targetTime);
  });

  progressBar.addEventListener('change', () => {
    const duration = audio.duration || 183;
    audio.currentTime = (Number(progressBar.value) / 100) * duration;
    isSeeking = false;
    updateProgressUI();
  });

  openLetterBtn.addEventListener('click', openLetter);
  closeLetterBtn.addEventListener('click', closeLetter);
  letterBackdrop.addEventListener('click', closeLetter);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !letterModal.hidden) {
      closeLetter();
      return;
    }
    if (!letterModal.hidden) return;

    if (e.code === 'Space' && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowRight') {
      audio.currentTime = Math.min(audio.duration || 183, audio.currentTime + 5);
      updateProgressUI();
    } else if (e.key === 'ArrowLeft') {
      audio.currentTime = Math.max(0, audio.currentTime - 5);
      updateProgressUI();
    }
  });

  window.addEventListener('resize', () => {
    renderPoetry(activeIndex, false);
  });

  // Initial render
  buildPoetryTrack();
  buildFullLetter();
  renderPoetry(0, false);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderPoetry(activeIndex, false);
    });
  }
})();

