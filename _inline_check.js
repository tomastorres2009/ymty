
    const TARGET_TIME_UTC = new Date('2026-04-30T00:00:00-05:00').getTime();
    const INTRO_DURATION_MS = 32347;

    console.assert(INTRO_DURATION_MS > 0, 'intro duration should be positive');
    console.assert(TARGET_TIME_UTC > 0, 'target time should be valid');

    const introOverlay = document.getElementById('introOverlay');
    const roseReference = document.getElementById('roseReference');
    const introSong = document.getElementById('introSong');
    const introWaitPanel = document.querySelector('.intro-wait-panel');
    const countdownAmbience = document.getElementById('countdownAmbience');
    const finalEntryOverlay = document.getElementById('finalEntryOverlay');
    const enterLettersBtn = document.getElementById('enterLettersBtn');
    const statusBadge = document.getElementById('statusBadge');
    const title = document.getElementById('title');
    const description = document.getElementById('description');
    const countdown = document.getElementById('countdown');
    const notice = document.getElementById('notice');
    const unlockSpace = document.getElementById('unlockSpace');
    const mainContent = document.getElementById('mainContent');
    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    const secondsEl = document.getElementById('seconds');
    const notifyBtn = document.getElementById('notifyBtn');
    const forcePassword = document.getElementById('forcePassword');
    const forceUnlockBtn = document.getElementById('forceUnlockBtn');
    const passwordWrap = document.getElementById('passwordWrap');
    const unlockSong = document.getElementById('unlockSong');
    const unlockMusicWrap = document.getElementById('unlockMusicWrap');
    const playSongBtn = document.getElementById('playSongBtn');
    const pauseSongBtn = document.getElementById('pauseSongBtn');
    const musicStatus = document.getElementById('musicStatus');
    const audioRescueWrap = document.getElementById('audioRescueWrap');
    const audioRescueBtn = document.getElementById('audioRescueBtn');
    const audioRescueNote = document.getElementById('audioRescueNote');
    const voiceRow = document.getElementById('voiceRow');
    const toggleVoiceBtn = document.getElementById('toggleVoiceBtn');
    const readLetterBtn = document.getElementById('readLetterBtn');
    const voicePill = document.getElementById('voicePill');
    const voiceStatus = document.getElementById('voiceStatus');
    const afterYSiOverlay = document.getElementById('afterYSiOverlay');
    const afterYSiText = document.getElementById('afterYSiText');
    const birthdayFinalOverlay = document.getElementById('birthdayFinalOverlay');
    const afterYSiBackBtn = document.getElementById('afterYSiBackBtn');
    const afterYSiNextBtn = document.getElementById('afterYSiNextBtn');
    const fireworksLayer = document.getElementById('fireworksLayer');
    const openAfterYSiBtn = document.getElementById('openAfterYSiBtn');
    const birthdayFinalBackBtn = document.getElementById('birthdayFinalBackBtn');

    console.assert(Boolean(introOverlay), 'intro overlay should exist');
    console.assert(Boolean(roseReference), 'rose image should exist');
    console.assert(Boolean(introSong), 'intro song should exist');
    console.assert(Boolean(introWaitPanel), 'intro wait panel should exist');
    console.assert(Boolean(statusBadge), 'status badge should exist');
    console.assert(Boolean(finalEntryOverlay && enterLettersBtn), 'final entry overlay should exist');
    console.assert(Boolean(title), 'title should exist');
    console.assert(Boolean(description), 'description should exist');
    console.assert(Boolean(countdown), 'countdown should exist');
    console.assert(Boolean(daysEl && hoursEl && minutesEl && secondsEl), 'countdown values should exist');
    console.assert(Boolean(notice && unlockSpace && mainContent), 'unlock content should exist');
    console.assert(Boolean(notifyBtn && forcePassword && forceUnlockBtn && passwordWrap), 'action controls should exist');
    console.assert(Boolean(unlockSong && unlockMusicWrap && playSongBtn && pauseSongBtn && musicStatus), 'music controls should exist');
    console.assert(Boolean(audioRescueWrap && audioRescueBtn && audioRescueNote), 'audio rescue controls should exist');
    console.assert(Boolean(toggleVoiceBtn && readLetterBtn), 'voice controls should exist');
    console.assert(Boolean(afterYSiOverlay && birthdayFinalOverlay && afterYSiNextBtn && fireworksLayer && openAfterYSiBtn), 'post-letter overlays should exist');

    let isUnlocked = false;
    let previewAccess = false;
    let countdownFinished = false;
    let notificationShown = false;
    let introEnded = false;
    let userInteracted = false;
    let pendingFinalEntry = false;
    let speechEnabled = true;
    let speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    let preferredSpeechVoice = null;
    let speechSessionId = 0;
    let isVoiceSpeaking = false;
    let speechResumeOnReturn = false;
    let duckedPlayer = null;
    let duckedPlayerPreviousVolume = null;
    let activeSpeechTarget = '';
    let postYSiSequenceRunning = false;
    let postYSiSequenceTimer = null;
    let fireworksInterval = null;
    let voiceMotionHeartbeat = null;
    let voiceMotionResetTimer = null;
    let fireworksAudioContext = null;
    let fireworksMasterGain = null;
    let fireworkNoiseBuffer = null;
    const speechScrollTargets = new Map();
    let speechScrollAnimator = null;
    const speechScrollPauseUntil = new WeakMap();
    let lastFireworkSoundAt = 0;
    let fallbackAdvanceTimer = null;
    const SPEECH_MAX_RETRIES = 1;
    const SPEECH_RETRY_DELAY_MS = 180;
    const SPEECH_START_TIMEOUT_MS = 1800;

    const postYSiChunks = [
      'Por si no alcanzo a darte este feliz cumpleaños en persona, quise entregártelo por aquí, de una manera que también hablara por mí y te hiciera sentir lo importante que eres para mi corazón.',
      'Esta carta la hice con muchísimo amor para ti, cuidando cada detalle, corrigiendo errores, acomodando voces, música y pequeños momentos, incluso en esos ratos en los que me daba dolor de cabeza seguirla arreglando, porque quería que quedara bonita, especial y hecha de verdad solo para ti.',
      'Este es un detalle para ti por si no logro darte tu regalo con mis propias manos o si por alguna razón no puedo acompañarte en tu día especial: un recuerdo lindo, hecho con el alma, para que siempre puedas volver a mirarlo, sonreír, acordarte de mí y recordar también lo inmenso que es el amor y el cariño que te tengo.',
      'Deseo de todo corazón que este día esté lleno de alegría, de abrazos sinceros, de sonrisas, de bendiciones y de momentos hermosos que te hagan sentir amada. Y si Dios lo permite, nos vemos mañana en tu cumpleaños.',
      'Nunca olvides algo, mi niña: te quiero muchísimo, te llevo conmigo y siempre voy a desear lo mejor para ti.'
    ];

    const SONG_BASE_VOLUMES = {
      'feliz-cumple': 0.96,
      'te-amo-porque': 0.94,
      'y-si': 0.56,
      'after-y-si': 0.56
    };
    const SONG_DUCKED_VOLUMES = {
      'feliz-cumple': 0.78,
      'te-amo-porque': 0.76,
      'y-si': 0.40,
      'after-y-si': 0.40
    };

    function getSongBaseVolume(target = currentSongTarget) {
      const safeTarget = Object.prototype.hasOwnProperty.call(SONG_BASE_VOLUMES, target) ? target : 'feliz-cumple';
      return SONG_BASE_VOLUMES[safeTarget];
    }

    function getSongDuckedVolume(target = currentSongTarget) {
      const safeTarget = Object.prototype.hasOwnProperty.call(SONG_DUCKED_VOLUMES, target) ? target : 'feliz-cumple';
      return Math.min(getSongBaseVolume(safeTarget), SONG_DUCKED_VOLUMES[safeTarget]);
    }

    const songMap = {
      'feliz-cumple': { src: 'cancion-feliz-cumple.m4a', label: 'Feliz cumpleaños mi niña' },
      'te-amo-porque': { src: 'cancion-te-amo-porque.m4a', label: 'Te amo porque' },
      'y-si': { src: 'cancion-y-si.m4a', label: 'Y si' },
      'after-y-si': { src: 'cancion-y-si.m4a', label: 'Tu detalle' }
    };

    const songPlayers = Object.fromEntries(Object.entries(songMap).map(([key, song]) => {
      const player = new Audio(song.src);
      player.preload = 'auto';
      player.loop = true;
      player.volume = getSongBaseVolume(key);
      player.playsInline = true;
      player.setAttribute('playsinline', '');
      try { player.load(); } catch (error) {}
      return [key, player];
    }));

    let currentSongTarget = 'feliz-cumple';
    let currentSongPlayer = songPlayers[currentSongTarget] || unlockSong;
    let introReplayTimer = null;
    let introReplayMode = false;

    if (introSong) {
      introSong.volume = 0.18;
      introSong.autoplay = true;
      introSong.setAttribute('autoplay', '');
      introSong.playsInline = true;
      introSong.muted = true;
      introSong.defaultMuted = true;
      introSong.addEventListener('ended', endIntro);
      introSong.addEventListener('play', () => {
        hideAudioRescue();
        setTimeout(() => {
          if (!introEnded) {
            introSong.muted = false;
            introSong.defaultMuted = false;
            introSong.volume = 0.18;
          }
        }, 120);
      });
      introSong.addEventListener('pause', () => syncAudioRescueButton());
    }

    if (countdownAmbience) {
      countdownAmbience.volume = 0.10;
      countdownAmbience.addEventListener('play', () => syncAudioRescueButton());
      countdownAmbience.addEventListener('pause', () => syncAudioRescueButton());
      countdownAmbience.addEventListener('ended', () => syncAudioRescueButton());
    }

    let introPanelVisible = false;

    function clearIntroReplayTimer() {
      if (introReplayTimer) {
        clearTimeout(introReplayTimer);
        introReplayTimer = null;
      }
    }

    function restartCssAnimation(element) {
      if (!element) return;
      element.style.animation = 'none';
      void element.offsetWidth;
      element.style.animation = '';
    }

    function resetIntroVisualSequence() {
      if (introWaitPanel) {
        introPanelVisible = false;
        introWaitPanel.classList.remove('sync-run');
        void introWaitPanel.offsetWidth;
      }
      [
        roseReference,
        introOverlay && introOverlay.querySelector('.rose-glow'),
        introOverlay && introOverlay.querySelector('.rose-shadow'),
        introOverlay && introOverlay.querySelector('.rose-particles'),
        introOverlay && introOverlay.querySelector('.intro-video'),
        introOverlay && introOverlay.querySelector('.intro-sparkles')
      ].forEach(restartCssAnimation);
      if (introOverlay) {
        introOverlay.scrollTop = 0;
      }
    }

    function startIntroReplaySequence(fromHistory = false) {
      clearIntroReplayTimer();
      introEnded = false;
      introReplayMode = !!fromHistory;
      resetIntroVisualSequence();
      scheduleIntroWaitPanel();
      if (introSong) {
        introSong.pause();
        try { introSong.currentTime = 0; } catch (error) {}
        try { introSong.load(); } catch (error) {}
      }
      tryPlayIntroSong();
      introReplayTimer = setTimeout(() => {
        endIntro();
      }, INTRO_DURATION_MS);
    }

    function showIntroWaitPanel() {
      if (introPanelVisible || !introWaitPanel || introEnded) return;
      introPanelVisible = true;
      introWaitPanel.style.setProperty('--intro-total-ms', `${INTRO_DURATION_MS}ms`);
      introWaitPanel.classList.add('sync-run');
    }

    function scheduleIntroWaitPanel() {
      if (!introWaitPanel || introEnded) return;
      showIntroWaitPanel();
    }


    function pad(value) {
      return String(value).padStart(2, '0');
    }

    console.assert(pad(5) === '05', 'pad should add a leading zero');
    console.assert(pad(12) === '12', 'pad should preserve two digits');

    function setAnimatedValue(element, value) {
      const next = pad(value);
      if (element.textContent !== next) {
        element.classList.remove('tick');
        void element.offsetWidth;
        element.textContent = next;
        element.classList.add('tick');
        setTimeout(() => element.classList.remove('tick'), 180);
      }
    }

    function hideAudioRescue() {
      if (!audioRescueWrap) return;
      audioRescueWrap.classList.remove('show');
      audioRescueWrap.setAttribute('aria-hidden', 'true');
      syncFloatingControlOffsets();
    }

    function showAudioRescue(label, note) {
      if (!audioRescueWrap || !audioRescueBtn || !pageAllowsAudioPlayback()) return;
      audioRescueBtn.textContent = label || '▶ Activar sonido';
      if (audioRescueNote) {
        audioRescueNote.textContent = note || '';
      }
      audioRescueWrap.classList.add('show');
      audioRescueWrap.setAttribute('aria-hidden', 'false');
      syncFloatingControlOffsets();
    }


    function getVisibleLetterTarget() {
      if (!mainContent || !mainContent.classList.contains('show')) return null;
      if (birthdayFinalOverlay && birthdayFinalOverlay.classList.contains('show')) return null;
      if (afterYSiOverlay && afterYSiOverlay.classList.contains('show')) return 'after-y-si';
      if (finalEntryOverlay && finalEntryOverlay.classList.contains('show')) return null;
      const activePanel = document.querySelector('.letter-panel.active');
      const panelTarget = activePanel && activePanel.dataset ? activePanel.dataset.panel : '';
      return Object.prototype.hasOwnProperty.call(songMap, panelTarget) ? panelTarget : null;
    }

    function isIntroStageVisible() {
      return Boolean(introOverlay && !introOverlay.classList.contains('hide') && !introEnded);
    }

    function isCountdownStageVisible() {
      return Boolean(introEnded && !countdownFinished && !isUnlocked && !pendingFinalEntry && !(finalEntryOverlay && finalEntryOverlay.classList.contains('show')));
    }

    function enforceStageAudioIsolation(options = {}) {
      const resetPosition = options.resetPosition !== false;
      const visibleLetterTarget = getVisibleLetterTarget();
      const allowIntro = isIntroStageVisible();
      const allowCountdown = isCountdownStageVisible();

      if (introSong && !allowIntro) {
        introSong.pause();
        if (resetPosition) {
          try { introSong.currentTime = 0; } catch (error) {}
        }
      }

      if (countdownAmbience && !allowCountdown) {
        countdownAmbience.pause();
        if (resetPosition) {
          try { countdownAmbience.currentTime = COUNTDOWN_AUDIO_START_OFFSET; } catch (error) {}
        }
      }

      Object.entries(songPlayers).forEach(([key, player]) => {
        if (!player) return;
        const shouldPlayHere = visibleLetterTarget === key;
        if (!shouldPlayHere) {
          player.pause();
          if (resetPosition) {
            try { player.currentTime = 0; } catch (error) {}
          }
          return;
        }
        player.volume = isVoiceSpeaking ? getSongDuckedVolume(key) : getSongBaseVolume(key);
        currentSongTarget = key;
        currentSongPlayer = player;
      });

      if (!visibleLetterTarget && unlockSong) {
        unlockSong.pause();
        if (resetPosition) {
          try { unlockSong.currentTime = 0; } catch (error) {}
        }
      }

      syncCountdownAmbienceState();
      syncMusicState();
    }

    function getExpectedAudioContext() {
      if (!pageAllowsAudioPlayback()) return null;
      if (isIntroStageVisible() && introSong) {
        return {
          player: introSong,
          label: '▶ Sonido',
          note: 'Si el sonido del inicio no arrancó, toca aquí para activarlo.'
        };
      }
      if (isCountdownStageVisible() && countdownAmbience) {
        return {
          player: countdownAmbience,
          label: '▶ Sonido',
          note: 'Si el sonido de espera se detuvo, toca aquí para volver a activarlo.'
        };
      }
      const visibleLetterTarget = getVisibleLetterTarget();
      if (visibleLetterTarget) {
        const labelName = (songMap[visibleLetterTarget] || songMap['feliz-cumple']).label;
        const activePlayer = songPlayers[visibleLetterTarget] || currentSongPlayer || unlockSong;
        return {
          player: activePlayer,
          label: '▶ Sonido',
          note: `Si la canción de ${labelName} no suena, toca aquí para activarla.`
        };
      }
      return null;
    }

    function syncAudioRescueButton(forceReason = '') {
      const context = getExpectedAudioContext();
      if (!context || !context.player) {
        hideAudioRescue();
        return;
      }
      const shouldShow = context.player.paused || context.player.ended || (!introEnded && context.player.muted);
      if (shouldShow) {
        showAudioRescue(context.label, forceReason || context.note);
      } else {
        hideAudioRescue();
      }
    }

    function syncCountdownAmbienceState() {
      document.body.classList.toggle('countdown-ambient-on', Boolean(countdownAmbience) && !countdownAmbience.paused && !countdownAmbience.ended && introEnded && !countdownFinished);
    }

    function stopCountdownAmbience(reset = true) {
      if (!countdownAmbience) return;
      countdownAmbience.pause();
      if (reset) {
        try { countdownAmbience.currentTime = COUNTDOWN_AUDIO_START_OFFSET; } catch (error) {}
      }
      syncCountdownAmbienceState();
      syncAudioRescueButton();
    }


    let resumeIntroOnReturn = false;
    let resumeCountdownOnReturn = false;
    let resumeUnlockSongOnReturn = false;

    function pageAllowsAudioPlayback() {
      return document.visibilityState === 'visible';
    }

    function pauseAllPageAudioForInactivity() {
      const visibleLetterTarget = getVisibleLetterTarget();
      const visiblePlayer = visibleLetterTarget ? songPlayers[visibleLetterTarget] : null;
      resumeIntroOnReturn = Boolean(isIntroStageVisible() && introSong && !introSong.paused && !introSong.ended);
      resumeCountdownOnReturn = Boolean(isCountdownStageVisible() && countdownAmbience && !countdownAmbience.paused && !countdownAmbience.ended);
      resumeUnlockSongOnReturn = Boolean(visiblePlayer && !visiblePlayer.paused && !visiblePlayer.ended);

      if (introSong && !introSong.paused) {
        introSong.pause();
      }

      if (countdownAmbience && !countdownAmbience.paused) {
        countdownAmbience.pause();
      }

      Object.values(songPlayers).forEach((player) => {
        if (player && !player.paused) {
          player.pause();
        }
      });

      syncCountdownAmbienceState();
      syncMusicState();
      hideAudioRescue();
    }

    function resumePageAudioIfNeeded() {
      if (!pageAllowsAudioPlayback()) return;

      if (resumeIntroOnReturn && isIntroStageVisible()) {
        resumeIntroOnReturn = false;
        tryPlayIntroSong();
        return;
      }

      if (resumeCountdownOnReturn && isCountdownStageVisible()) {
        resumeCountdownOnReturn = false;
        tryPlayCountdownAmbience();
        return;
      }

      if (resumeUnlockSongOnReturn && getVisibleLetterTarget()) {
        resumeUnlockSongOnReturn = false;
        tryPlayUnlockSong('auto');
        return;
      }

      enforceStageAudioIsolation({ resetPosition: false });
    }

    function handlePageAudioVisibility() {
      if (pageAllowsAudioPlayback()) {
        resumePageAudioIfNeeded();
      } else {
        pauseAllPageAudioForInactivity();
      }
    }

    async function tryPlayCountdownAmbience() {
      if (!countdownAmbience || !introEnded || countdownFinished || !pageAllowsAudioPlayback()) return false;
      if (!countdownAmbience.paused && !countdownAmbience.ended) {
        syncCountdownAmbienceState();
        syncAudioRescueButton();
        return true;
      }
      try {
        if (countdownAmbience.ended || countdownAmbience.currentTime < COUNTDOWN_AUDIO_START_OFFSET) {
          try { countdownAmbience.currentTime = COUNTDOWN_AUDIO_START_OFFSET; } catch (error) {}
        }
        const playResult = countdownAmbience.play();
        if (playResult && typeof playResult.then === 'function') {
          await playResult;
        }
        syncCountdownAmbienceState();
        syncAudioRescueButton();
        return true;
      } catch (error) {
        syncCountdownAmbienceState();
        syncAudioRescueButton('Si el sonido de espera no arrancó, toca aquí para activarlo.');
        return false;
      }
    }

    function endIntro() {
      if (introEnded) return;
      introEnded = true;
      clearIntroReplayTimer();
      if (introSong) {
        introSong.pause();
        try { introSong.currentTime = 0; } catch (error) {}
      }
      introOverlay.classList.add('hide');
      document.body.classList.remove('intro-lock');
      document.body.classList.add('ready');

      const shouldShowEntry = Boolean(countdownFinished || isUnlocked || pendingFinalEntry);
      if (shouldShowEntry) {
        showFinalEntryStep({ skipHistory: true });
        syncBrowserHistory('entry', introReplayMode ? 'replace' : 'push');
        introReplayMode = false;
        return;
      }

      enforceStageAudioIsolation();
      tryPlayCountdownAmbience();
      syncBrowserHistory('home', introReplayMode ? 'replace' : 'push');
      introReplayMode = false;
    }



    function setSongForTarget(target, preservePlayback = true) {
      const safeTarget = Object.prototype.hasOwnProperty.call(songMap, target) ? target : 'feliz-cumple';
      const song = songMap[safeTarget] || songMap['feliz-cumple'];
      const previousPlayer = currentSongPlayer;
      const nextPlayer = songPlayers[safeTarget] || unlockSong;
      const shouldKeepPlaying = preservePlayback && countdownFinished && previousPlayer && !previousPlayer.paused && !previousPlayer.ended;
      currentSongTarget = safeTarget;
      currentSongPlayer = nextPlayer;

      Object.entries(songPlayers).forEach(([key, player]) => {
        if (key !== safeTarget) {
          player.pause();
          try {
            player.currentTime = 0;
          } catch (error) {}
        }
      });

      if (!shouldKeepPlaying && currentSongPlayer) {
        currentSongPlayer.pause();
        try {
          currentSongPlayer.currentTime = 0;
        } catch (error) {}
      }

      if (currentSongPlayer) {
        currentSongPlayer.volume = getSongBaseVolume(safeTarget);
      }

      if (countdownFinished) {
        updateMusicStatus(`Canción seleccionada: ${song.label}.`);
      }
    }

    function updateMusicStatus(message) {
      musicStatus.textContent = message;
    }

    function clearFallbackAdvanceTimer() {
      if (fallbackAdvanceTimer) {
        clearTimeout(fallbackAdvanceTimer);
        fallbackAdvanceTimer = null;
      }
    }

    
function estimateSpeechDuration(text) {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  return Math.max(1800, Math.min(18000, clean.length * 48));
}

    function setButtonFallbackVisibility(button, visible) {
      if (!button) return;
      button.classList.toggle('show', visible);
      button.disabled = !visible;
      button.hidden = !visible;
      button.style.display = visible ? 'inline-flex' : 'none';
      button.style.visibility = visible ? 'visible' : 'hidden';
      button.style.opacity = visible ? '1' : '0';
      button.style.pointerEvents = visible ? 'auto' : 'none';
      button.style.transform = visible ? 'translateY(0) scale(1)' : '';
    }

    function revealOpenAfterYSiButton() {
      setButtonFallbackVisibility(openAfterYSiBtn, true);
      openAfterYSiBtn.disabled = false;
    }

    function hideOpenAfterYSiButton() {
      setButtonFallbackVisibility(openAfterYSiBtn, false);
    }

    function getActiveLetterPanelTarget() {
      const activePanel = document.querySelector('.letter-panel.active');
      const panelTarget = activePanel && activePanel.dataset ? activePanel.dataset.panel : '';
      return panelTarget || currentSongTarget || 'feliz-cumple';
    }

    function resolveDisplayedSpeechTarget(preferredTarget = '') {
      if (birthdayFinalOverlay && birthdayFinalOverlay.classList.contains('show')) return 'birthday-final';
      if (afterYSiOverlay && afterYSiOverlay.classList.contains('show')) return 'after-y-si';
      const normalizedPreferred = preferredTarget && Object.prototype.hasOwnProperty.call(songMap, preferredTarget) ? preferredTarget : '';
      return normalizedPreferred || getActiveLetterPanelTarget();
    }

    function updateReadButtonLabel() {
      if (!readLetterBtn) return;
      const target = resolveDisplayedSpeechTarget();
      const labels = {
        'feliz-cumple': 'Feliz cumpleaños mi niña',
        'te-amo-porque': 'Te amo porque',
        'y-si': 'Y si',
        'after-y-si': 'tu detalle',
        'birthday-final': 'el mensaje final'
      };
      const label = labels[target] || 'esta carta';
      const shortText = target === 'birthday-final' ? '↻ Leer final' : (target === 'after-y-si' ? '↻ Leer detalle' : '↻ Leer carta');
      readLetterBtn.textContent = shortText;
      readLetterBtn.title = `Volver a leer ${label}`;
      readLetterBtn.setAttribute('aria-label', `Volver a leer ${label}`);
    }

    function getSpeechScrollContainer(target = '') {
      const safeTarget = resolveDisplayedSpeechTarget(target || activeSpeechTarget || currentSongTarget || 'feliz-cumple');
      if (safeTarget === 'after-y-si') {
        return afterYSiOverlay ? afterYSiOverlay.querySelector('.post-letter-card') : null;
      }
      if (safeTarget === 'birthday-final') {
        return birthdayFinalOverlay ? birthdayFinalOverlay.querySelector('.birthday-final-stage') : null;
      }
      const panel = document.querySelector(`.letter-panel[data-panel="${safeTarget}"] .real-letter`);
      return panel || null;
    }

    function resetSpeechScroll(target = '') {
      const container = getSpeechScrollContainer(target);
      if (!container) return;
      speechScrollTargets.delete(container);
      container.scrollTop = 0;
    }

    function pauseManualScrollControl(container, duration = 1500) {
      if (!container) return;
      speechScrollPauseUntil.set(container, performance.now() + duration);
    }

    
function runSpeechScrollAnimator() {
  if (speechScrollAnimator) return;
  let lastFrameTime = 0;
  const step = (timestamp) => {
    const dt = lastFrameTime ? Math.min(34, timestamp - lastFrameTime) : 16;
    lastFrameTime = timestamp;
    let hasActiveScroll = false;
    speechScrollTargets.forEach((targetTop, container) => {
      if (!container || !container.isConnected) {
        speechScrollTargets.delete(container);
        return;
      }
      const pauseUntil = speechScrollPauseUntil.get(container) || 0;
      if (pauseUntil > performance.now()) {
        hasActiveScroll = true;
        return;
      }
      const delta = targetTop - container.scrollTop;
      const distance = Math.abs(delta);
      if (distance <= 0.28) {
        container.scrollTop = targetTop;
        if (!isVoiceSpeaking) {
          speechScrollTargets.delete(container);
        }
        return;
      }
      const smoothing = 1 - Math.pow(0.001, dt / 240);
      container.scrollTop += delta * smoothing;
      hasActiveScroll = true;
    });
    if (hasActiveScroll || speechScrollTargets.size) {
      speechScrollAnimator = window.requestAnimationFrame(step);
    } else {
      speechScrollAnimator = null;
    }
  };
  speechScrollAnimator = window.requestAnimationFrame(step);
}

    function syncSpeechScroll(target, ratio, immediate = false) {
      const container = getSpeechScrollContainer(target);
      if (!container) return;
      const maxScroll = Math.max(0, container.scrollHeight - container.clientHeight);
      if (maxScroll <= 2) return;
      const clamped = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
      const eased = Math.pow(clamped, 1.02);
      const targetTop = maxScroll * eased;
      if (immediate) {
        speechScrollTargets.delete(container);
        container.scrollTop = targetTop;
        return;
      }
      speechScrollTargets.set(container, targetTop);
      runSpeechScrollAnimator();
    }

    function getSpeechProgressRatio(event, fullText = '') {
      if (!event || typeof event.charIndex !== 'number') return 0;
      const total = Math.max(1, (fullText || '').length);
      return Math.max(0, Math.min(1, event.charIndex / total));
    }

    function clearPostYSiSequenceTimer() {

      if (postYSiSequenceTimer) {
        clearTimeout(postYSiSequenceTimer);
        postYSiSequenceTimer = null;
      }
    }

    function initFireworksAudio() {
      if (fireworksAudioContext) return fireworksAudioContext;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      try {
        fireworksAudioContext = new AudioContextClass();
        fireworksMasterGain = fireworksAudioContext.createGain();
        fireworksMasterGain.gain.value = 0.22;
        fireworksMasterGain.connect(fireworksAudioContext.destination);

        const bufferSize = Math.max(1, Math.floor(fireworksAudioContext.sampleRate * 1.15));
        fireworkNoiseBuffer = fireworksAudioContext.createBuffer(1, bufferSize, fireworksAudioContext.sampleRate);
        const channel = fireworkNoiseBuffer.getChannelData(0);
        for (let i = 0; i < channel.length; i += 1) {
          channel[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / channel.length, 0.55);
        }
      } catch (error) {
        fireworksAudioContext = null;
        fireworksMasterGain = null;
        fireworkNoiseBuffer = null;
      }
      return fireworksAudioContext;
    }

    function ensureFireworksAudioReady() {
      const context = initFireworksAudio();
      if (!context) return null;
      if (context.state === 'suspended' && userInteracted) {
        context.resume().catch(() => {});
      }
      return context;
    }

    function playFireworkSound(strength = 1) {
      if (!userInteracted || !pageAllowsAudioPlayback()) return;
      const context = ensureFireworksAudioReady();
      if (!context || !fireworksMasterGain || !fireworkNoiseBuffer) return;

      const nowMs = Date.now();
      if (nowMs - lastFireworkSoundAt < 95) return;
      lastFireworkSoundAt = nowMs;

      const now = context.currentTime + 0.01;
      const power = Math.max(0.65, Math.min(1.55, strength));

      const burstNoise = context.createBufferSource();
      burstNoise.buffer = fireworkNoiseBuffer;
      burstNoise.playbackRate.value = 0.84 + Math.random() * 0.34;

      const crackleFilter = context.createBiquadFilter();
      crackleFilter.type = 'highpass';
      crackleFilter.frequency.setValueAtTime(420 + Math.random() * 260, now);

      const sparkleFilter = context.createBiquadFilter();
      sparkleFilter.type = 'bandpass';
      sparkleFilter.frequency.setValueAtTime(1500 + Math.random() * 1400, now);
      sparkleFilter.Q.value = 0.85;

      const crackleGain = context.createGain();
      crackleGain.gain.setValueAtTime(0.0001, now);
      crackleGain.gain.exponentialRampToValueAtTime(0.22 * power, now + 0.018);
      crackleGain.gain.exponentialRampToValueAtTime(0.00012, now + 0.54);

      burstNoise.connect(crackleFilter);
      crackleFilter.connect(sparkleFilter);
      sparkleFilter.connect(crackleGain);
      crackleGain.connect(fireworksMasterGain);

      const boomOsc = context.createOscillator();
      boomOsc.type = 'sine';
      boomOsc.frequency.setValueAtTime(170 + Math.random() * 65, now);
      boomOsc.frequency.exponentialRampToValueAtTime(48 + Math.random() * 16, now + 0.58);

      const boomGain = context.createGain();
      boomGain.gain.setValueAtTime(0.0001, now);
      boomGain.gain.exponentialRampToValueAtTime(0.16 * power, now + 0.03);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

      boomOsc.connect(boomGain);
      boomGain.connect(fireworksMasterGain);

      const whistleOsc = context.createOscillator();
      whistleOsc.type = 'triangle';
      whistleOsc.frequency.setValueAtTime(760 + Math.random() * 240, now);
      whistleOsc.frequency.exponentialRampToValueAtTime(240 + Math.random() * 80, now + 0.16);

      const whistleGain = context.createGain();
      whistleGain.gain.setValueAtTime(0.0001, now);
      whistleGain.gain.exponentialRampToValueAtTime(0.055 * power, now + 0.02);
      whistleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

      whistleOsc.connect(whistleGain);
      whistleGain.connect(fireworksMasterGain);

      burstNoise.start(now);
      burstNoise.stop(now + 0.56);
      boomOsc.start(now);
      boomOsc.stop(now + 0.64);
      whistleOsc.start(now);
      whistleOsc.stop(now + 0.20);
    }

    function stopFireworks() {
      if (fireworksInterval) {
        clearInterval(fireworksInterval);
        fireworksInterval = null;
      }
      if (fireworksLayer) {
        fireworksLayer.innerHTML = '';
      }
    }

    function revealAfterYSiNextButton() {
      setButtonFallbackVisibility(afterYSiNextBtn, true);
      afterYSiNextBtn.disabled = false;
    }

    function hideAfterYSiNextButton() {
      setButtonFallbackVisibility(afterYSiNextBtn, false);
    }

    function createFireworkBurst() {
      if (!fireworksLayer) return;
      playFireworkSound(0.9 + Math.random() * 0.5);
      const burst = document.createElement('div');
      burst.className = 'firework-burst';
      const x = `${12 + Math.random() * 76}%`;
      const y = `${8 + Math.random() * 54}%`;
      const palette = [
        ['#ffd7f7', 'rgba(255, 215, 247, 0.55)'],
        ['#ffe58a', 'rgba(255, 229, 138, 0.55)'],
        ['#d9b3ff', 'rgba(217, 179, 255, 0.55)'],
        ['#fff0f8', 'rgba(255, 240, 248, 0.52)'],
        ['#f6b6ff', 'rgba(246, 182, 255, 0.50)']
      ];
      const particles = 42 + Math.floor(Math.random() * 18);
      for (let i = 0; i < particles; i += 1) {
        const particle = document.createElement('span');
        particle.className = 'firework-particle';
        const angle = (Math.PI * 2 * i) / particles + (Math.random() * 0.22);
        const distance = 82 + Math.random() * 190;
        const size = 3.5 + Math.random() * 6.2;
        const [color, glow] = palette[Math.floor(Math.random() * palette.length)];
        particle.style.setProperty('--x', x);
        particle.style.setProperty('--y', y);
        particle.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
        particle.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
        particle.style.setProperty('--size', `${size}px`);
        particle.style.setProperty('--color', color);
        particle.style.setProperty('--glow', glow);
        particle.style.animationDelay = `${Math.random() * 0.08}s`;
        burst.appendChild(particle);
      }
      fireworksLayer.appendChild(burst);
      setTimeout(() => {
        burst.remove();
      }, 2050);
    }

    function startFireworks() {
      stopFireworks();
      if (!fireworksLayer) return;
      for (let i = 0; i < 12; i += 1) {
        setTimeout(createFireworkBurst, i * 120);
      }
      fireworksInterval = setInterval(() => {
        createFireworkBurst();
        if (Math.random() > 0.15) {
          setTimeout(createFireworkBurst, 100 + Math.random() * 140);
        }
        if (Math.random() > 0.55) {
          setTimeout(createFireworkBurst, 180 + Math.random() * 120);
        }
      }, 320);
    }

    function hidePostYSiSequence() {
      clearPostYSiSequenceTimer();
      clearFallbackAdvanceTimer();
      hideOpenAfterYSiButton();
      stopFireworks();
      hideAfterYSiNextButton();
      postYSiSequenceRunning = false;
      afterYSiOverlay.classList.remove('show');
      updateReadButtonLabel();
      afterYSiOverlay.setAttribute('aria-hidden', 'true');
      birthdayFinalOverlay.classList.remove('show');
      updateReadButtonLabel();
      birthdayFinalOverlay.setAttribute('aria-hidden', 'true');
      if (speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch (error) {}
      }
      isVoiceSpeaking = false;
      document.body.classList.remove('voice-speaking');
      stopVoiceMotion();
      updateVoiceUi();
      enforceStageAudioIsolation();
    }

    function showBirthdayFinalMessage(options = {}) {
      clearPostYSiSequenceTimer();
      afterYSiOverlay.classList.remove('show');
      updateReadButtonLabel();
      afterYSiOverlay.setAttribute('aria-hidden', 'true');
      birthdayFinalOverlay.classList.add('show');
      updateReadButtonLabel();
      birthdayFinalOverlay.setAttribute('aria-hidden', 'false');
      wireDragScrollSurfaces();
      postYSiSequenceRunning = true;
      startFireworks();
      enforceStageAudioIsolation();
      if (!options.skipHistory) {
        syncBrowserHistory('birthday-final');
      }
      if (speechSupported && speechEnabled) {
        try {
          const finalUtterance = buildUtterance('Feliz cumpleaños mi niña', 0);
          finalUtterance.rate = 1.28;
          finalUtterance.pitch = 0.86;
          wireUtteranceVoiceMotion(finalUtterance, 'birthday-final', speechSessionId, 1.05);
          finalUtterance.onstart = () => {
            isVoiceSpeaking = true;
            document.body.classList.add('voice-speaking');
            startVoiceMotion('birthday-final');
            updateVoiceUi();
          };
          finalUtterance.onend = () => {
            isVoiceSpeaking = false;
            document.body.classList.remove('voice-speaking');
            stopVoiceMotion();
            updateVoiceUi();
          };
          finalUtterance.onerror = () => {
            isVoiceSpeaking = false;
            document.body.classList.remove('voice-speaking');
            stopVoiceMotion();
            updateVoiceUi();
          };
          window.speechSynthesis.cancel();
          speakUtteranceSafely(() => {
            const retryUtterance = buildUtterance('Feliz cumpleaños mi niña', 0);
            retryUtterance.rate = 1.28;
            retryUtterance.pitch = 0.86;
            wireUtteranceVoiceMotion(retryUtterance, 'birthday-final', speechSessionId, 1.05);
            retryUtterance.onstart = finalUtterance.onstart;
            retryUtterance.onend = finalUtterance.onend;
            retryUtterance.onerror = finalUtterance.onerror;
            return retryUtterance;
          }, speechSessionId);
        } catch (error) {}
      }
    }

    function showAfterYSiOverlayOnly(options = {}) {
      clearFallbackAdvanceTimer();
      stopFireworks();
      birthdayFinalOverlay.classList.remove('show');
      updateReadButtonLabel();
      birthdayFinalOverlay.setAttribute('aria-hidden', 'true');
      afterYSiOverlay.classList.add('show');
      updateReadButtonLabel();
      afterYSiOverlay.setAttribute('aria-hidden', 'false');
      postYSiSequenceRunning = true;
      resetSpeechScroll('after-y-si');
  wireDragScrollSurfaces();
      hideAfterYSiNextButton();
      if (speechSupported) {
        try { window.speechSynthesis.cancel(); } catch (error) {}
      }
      isVoiceSpeaking = false;
      document.body.classList.remove('voice-speaking');
      updateVoiceUi();
      enforceStageAudioIsolation();
      tryPlayUnlockSong('auto');
      if (!options.skipHistory) {
        syncBrowserHistory('after-y-si');
      }
    }

    
function showPostYSiSequence(options = {}) {
  hidePostYSiSequence();
  clearFallbackAdvanceTimer();
  postYSiSequenceRunning = true;
  hideAfterYSiNextButton();
  const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || unlockSong;
  if (activePlayer && !activePlayer.paused) {
    activePlayer.pause();
  }
  syncMusicState();
  afterYSiOverlay.classList.add('show');
  afterYSiOverlay.setAttribute('aria-hidden', 'false');
  resetSpeechScroll('after-y-si');
  enforceStageAudioIsolation({ resetPosition: false });
  tryPlayUnlockSong('auto');

  const combinedPostText = postYSiChunks.join(' ');
  const combinedDuration = estimateSpeechDuration(combinedPostText);

  if (!options.skipHistory) {
    syncBrowserHistory('after-y-si');
  }

  const revealRescueButton = () => {
    if (!postYSiSequenceRunning || !afterYSiOverlay.classList.contains('show') || birthdayFinalOverlay.classList.contains('show')) return;
    revealAfterYSiNextButton();
  };

  if (speechSupported && speechEnabled) {
    stopLetterSpeech(false);
    speechSessionId += 1;
    const sessionId = speechSessionId;
    const totalChars = Math.max(1, combinedPostText.length);
    isVoiceSpeaking = true;
    document.body.classList.add('voice-speaking');
    updateVoiceUi();

    clearFallbackAdvanceTimer();
    fallbackAdvanceTimer = setTimeout(() => {
      if (sessionId !== speechSessionId) return;
      revealRescueButton();
    }, combinedDuration + 1800);

    const speakStandalone = (index = 0, consumedChars = 0) => {
      if (sessionId !== speechSessionId || !speechEnabled) return;
      if (index >= postYSiChunks.length) {
        isVoiceSpeaking = false;
        document.body.classList.remove('voice-speaking');
        stopVoiceMotion();
        syncSpeechScroll('after-y-si', 1);
        updateVoiceUi();
        clearFallbackAdvanceTimer();
        setTimeout(() => {
          if (sessionId !== speechSessionId || !postYSiSequenceRunning || !afterYSiOverlay.classList.contains('show')) return;
          showBirthdayFinalMessage();
        }, 360);
        return;
      }

      const chunkText = postYSiChunks[index];
      const chunkChars = Math.max(1, chunkText.length);
      const startRatio = consumedChars / totalChars;
      const endRatio = Math.min(1, (consumedChars + chunkChars) / totalChars);
      const createUtterance = () => {
        const utterance = buildUtterance(chunkText, index);
        wireUtteranceVoiceMotion(utterance, 'after-y-si', sessionId, index === 0 ? 0.9 : 1.02, {
          text: chunkText,
          startRatio,
          endRatio
        });
        utterance.onstart = () => {
          if (sessionId !== speechSessionId) return;
          isVoiceSpeaking = true;
          document.body.classList.add('voice-speaking');
          startVoiceMotion('after-y-si');
          syncSpeechScroll('after-y-si', startRatio);
          updateVoiceUi();
        };
        utterance.onend = () => {
          if (sessionId !== speechSessionId) return;
          syncSpeechScroll('after-y-si', endRatio);
          setTimeout(() => speakStandalone(index + 1, consumedChars + chunkChars), 85);
        };
        utterance.onerror = () => {
          if (sessionId !== speechSessionId) return;
          isVoiceSpeaking = false;
          document.body.classList.remove('voice-speaking');
          stopVoiceMotion();
          updateVoiceUi();
          revealRescueButton();
        };
        return utterance;
      };
      speakUtteranceSafely(createUtterance, sessionId);
    };

    setTimeout(() => {
      if (sessionId !== speechSessionId || !speechEnabled) return;
      speakStandalone(0, 0);
    }, 90);
    return;
  }

  clearFallbackAdvanceTimer();
  fallbackAdvanceTimer = setTimeout(() => {
    if (!postYSiSequenceRunning || !afterYSiOverlay.classList.contains('show')) return;
    showBirthdayFinalMessage();
  }, combinedDuration);
  setTimeout(() => {
    revealRescueButton();
  }, combinedDuration + 1800);
}


function getVoiceMotionElements(target = '') {
      if (birthdayFinalOverlay && birthdayFinalOverlay.classList.contains('show')) {
        return Array.from(birthdayFinalOverlay.querySelectorAll('.birthday-final-card')).filter(Boolean);
      }
      if (afterYSiOverlay && afterYSiOverlay.classList.contains('show')) {
        return Array.from(afterYSiOverlay.querySelectorAll('.post-letter-card')).filter(Boolean);
      }
      const safeTarget = resolveDisplayedSpeechTarget(target || activeSpeechTarget || currentSongTarget || 'feliz-cumple');
      const panel = document.querySelector(`.letter-panel[data-panel="${safeTarget}"] .real-letter`);
      return panel ? [panel] : [];
    }

    function resetVoiceMotion(removeClass = false) {
      clearTimeout(voiceMotionResetTimer);
      getVoiceMotionElements().forEach((element) => {
        element.style.setProperty('--voice-shift', '0px');
        element.style.setProperty('--voice-scale', '1');
        element.style.setProperty('--voice-tilt', '0deg');
        if (removeClass) {
          element.classList.remove('speech-motion-card');
        }
      });
    }

    function stopVoiceMotion() {
      clearInterval(voiceMotionHeartbeat);
      voiceMotionHeartbeat = null;
      resetVoiceMotion(true);
    }

    function pulseVoiceMotion(intensity = 1, target = '') {
      const elements = getVoiceMotionElements(target);
      if (!elements.length) return;
      elements.forEach((element) => {
        element.classList.add('speech-motion-card');
        element.style.setProperty('--voice-shift', '0px');
        element.style.setProperty('--voice-scale', '1');
        element.style.setProperty('--voice-tilt', '0deg');
      });
      clearTimeout(voiceMotionResetTimer);
      voiceMotionResetTimer = setTimeout(() => resetVoiceMotion(false), 210);
    }

    function startVoiceMotion(target = '') {
      clearInterval(voiceMotionHeartbeat);
      pulseVoiceMotion(0.55, target);
      voiceMotionHeartbeat = setInterval(() => {
        if (!isVoiceSpeaking) return;
        pulseVoiceMotion(0.5, target || activeSpeechTarget || currentSongTarget);
      }, 420);
    }

    function wireUtteranceVoiceMotion(utterance, target, sessionId, intensity = 1, progressConfig = null) {
      utterance.onboundary = (event) => {
        if (sessionId && sessionId !== speechSessionId) return;
        pulseVoiceMotion(intensity, target);
        if (progressConfig) {
          const startRatio = Number.isFinite(progressConfig.startRatio) ? progressConfig.startRatio : 0;
          const endRatio = Number.isFinite(progressConfig.endRatio) ? progressConfig.endRatio : 1;
          const localRatio = getSpeechProgressRatio(event, progressConfig.text || '');
          syncSpeechScroll(target, startRatio + ((endRatio - startRatio) * localRatio));
        }
      };
    }

    
function syncFloatingControlOffsets() {
  if (!voiceRow) return;
  const rescueVisible = Boolean(audioRescueWrap && audioRescueWrap.classList.contains('show'));
  const offset = rescueVisible ? 58 : 14;
  voiceRow.style.top = `calc(${offset}px + env(safe-area-inset-top, 0px))`;
}

function updateVoiceControlsVisibility() {
  if (!voiceRow) return;
  const visible = Boolean(isUnlocked && mainContent && mainContent.classList.contains('show'));
  voiceRow.classList.toggle('show', visible);
  voiceRow.setAttribute('aria-hidden', visible ? 'false' : 'true');
  syncFloatingControlOffsets();
}

    function updateVoiceUi() {
      updateVoiceControlsVisibility();
      if (!toggleVoiceBtn || !voicePill || !voiceStatus) return;
      toggleVoiceBtn.classList.toggle('active', speechEnabled);
      toggleVoiceBtn.setAttribute('aria-pressed', speechEnabled ? 'true' : 'false');
      toggleVoiceBtn.textContent = speechEnabled ? '🎙️ Voz' : '🔇 Voz';
      if (!speechSupported) {
        voicePill.textContent = 'Voz no disponible';
        voiceStatus.textContent = '';
        return;
      }
      if (!speechEnabled) {
        voicePill.textContent = 'Voz apagada';
        voiceStatus.textContent = '';
        return;
      }
      if (isVoiceSpeaking) {
        voicePill.textContent = 'Leyendo ahora';
        voiceStatus.textContent = '';
        updateReadButtonLabel();
        return;
      }
      updateReadButtonLabel();
      voicePill.textContent = 'Voz activada';
      voiceStatus.textContent = '';
    }

    function selectPreferredSpeechVoice() {
      if (!speechSupported) return null;
      const voices = window.speechSynthesis.getVoices();
      if (!voices || !voices.length) return null;
      const spanishVoices = voices.filter((voice) => /^es([_-]|$)/i.test(voice.lang || ''));
      const preferredNames = ['Jorge', 'Carlos', 'Diego', 'Miguel', 'Pablo', 'Mateo', 'Andrés', 'Andres', 'Alejandro', 'Sebastián', 'Sebastian', 'Tomás', 'Tomas', 'Google español'];
      preferredSpeechVoice = spanishVoices.find((voice) => preferredNames.some((name) => (voice.name || '').toLowerCase().includes(name.toLowerCase())))
        || spanishVoices.find((voice) => /male|man|hombre|masculin/i.test(`${voice.name} ${voice.voiceURI}`))
        || spanishVoices[0]
        || voices.find((voice) => /es/i.test(voice.lang || ''))
        || voices[0]
        || null;
      return preferredSpeechVoice;
    }

    function getLetterSpeechChunks(target) {
      const safeTarget = resolveDisplayedSpeechTarget(target);
      const panel = document.querySelector(`.letter-panel[data-panel="${safeTarget}"] .real-letter`);
      if (!panel) return [];
      const chunks = [];
      const titleEl = panel.querySelector('.letter-title');
      if (titleEl && titleEl.textContent.trim()) {
        chunks.push(titleEl.textContent.trim());
      }
      panel.querySelectorAll('.letter-text p').forEach((paragraph) => {
        const text = paragraph.textContent.replace(/\s+/g, ' ').trim();
        if (text) chunks.push(text);
      });
      const signature = panel.querySelector('.letter-signature');
      if (signature && signature.textContent.trim()) {
        chunks.push(signature.textContent.trim());
      }
      return chunks;
    }

    function duckActiveSongForSpeech() {
      const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || null;
      if (!activePlayer || activePlayer.paused || activePlayer.ended) return;
      duckedPlayer = activePlayer;
      duckedPlayerPreviousVolume = typeof activePlayer.volume === 'number' ? activePlayer.volume : getSongBaseVolume(currentSongTarget);
      activePlayer.volume = Math.min(duckedPlayerPreviousVolume, getSongDuckedVolume(currentSongTarget));
    }

    function restoreSongAfterSpeech() {
      if (!duckedPlayer) return;
      try {
        duckedPlayer.volume = typeof duckedPlayerPreviousVolume === 'number' ? duckedPlayerPreviousVolume : getSongBaseVolume(currentSongTarget);
      } catch (error) {}
      duckedPlayer = null;
      duckedPlayerPreviousVolume = null;
    }

    function stopLetterSpeech(updateUi = true) {
      clearFallbackAdvanceTimer();
      speechSessionId += 1;
      activeSpeechTarget = '';
      if (speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch (error) {}
      }
      isVoiceSpeaking = false;
      document.body.classList.remove('voice-speaking');
      stopVoiceMotion();
      restoreSongAfterSpeech();
      if (updateUi) updateVoiceUi();
    }

    
function buildUtterance(text, index) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = (preferredSpeechVoice && preferredSpeechVoice.lang) || 'es-CO';
  if (preferredSpeechVoice) {
    utterance.voice = preferredSpeechVoice;
  }
  utterance.rate = index === 0 ? 1.48 : 1.58;
  utterance.pitch = index === 0 ? 0.84 : 0.82;
  utterance.volume = 1;
  return utterance;
}

function speakUtteranceSafely(factory, sessionId, retryCount = 0) {
  if (!speechSupported || !speechEnabled || sessionId !== speechSessionId) return false;
  const utterance = typeof factory === 'function' ? factory() : factory;
  if (!utterance) return false;

  let started = false;
  let settled = false;
  let watchdog = null;
  const originalStart = utterance.onstart;
  const originalEnd = utterance.onend;
  const originalError = utterance.onerror;

  const clearWatchdog = () => {
    if (watchdog) {
      clearTimeout(watchdog);
      watchdog = null;
    }
  };

  const retryOrFail = (errorEvent) => {
    if (settled) return;
    settled = true;
    clearWatchdog();
    try { window.speechSynthesis.cancel(); } catch (error) {}
    if (retryCount < SPEECH_MAX_RETRIES && sessionId === speechSessionId && speechEnabled) {
      setTimeout(() => {
        if (sessionId !== speechSessionId || !speechEnabled) return;
        speakUtteranceSafely(factory, sessionId, retryCount + 1);
      }, SPEECH_RETRY_DELAY_MS);
      return;
    }
    if (typeof originalError === 'function') {
      originalError(errorEvent);
    }
  };

  utterance.onstart = (event) => {
    if (settled) return;
    started = true;
    clearWatchdog();
    if (typeof originalStart === 'function') {
      originalStart(event);
    }
  };

  utterance.onend = (event) => {
    if (settled) return;
    settled = true;
    clearWatchdog();
    if (typeof originalEnd === 'function') {
      originalEnd(event);
    }
  };

  utterance.onerror = (event) => {
    retryOrFail(event);
  };

  watchdog = setTimeout(() => {
    if (settled || started || sessionId !== speechSessionId) return;
    retryOrFail(new Error('speech_start_timeout'));
  }, SPEECH_START_TIMEOUT_MS);

  try {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch (error) {
    retryOrFail(error);
    return false;
  }
}

    function speakLetterChunks(chunks, target, sessionId, index = 0, consumedChars = 0, totalChars = null) {
      if (!speechSupported || !speechEnabled || sessionId !== speechSessionId) return;
      const safeTotalChars = totalChars || Math.max(1, chunks.join(' ').length);
      if (index >= chunks.length) {
        isVoiceSpeaking = false;
        activeSpeechTarget = '';
        document.body.classList.remove('voice-speaking');
        stopVoiceMotion();
        restoreSongAfterSpeech();
        updateVoiceUi();
        syncSpeechScroll(target, 1);
        if (target === 'y-si') {
          hideOpenAfterYSiButton();
          showPostYSiSequence();
        }
        return;
      }
      const chunkText = chunks[index];
      const chunkChars = Math.max(1, chunkText.length);
      const startRatio = consumedChars / safeTotalChars;
      const endRatio = Math.min(1, (consumedChars + chunkChars) / safeTotalChars);
      const createUtterance = () => {
        const utterance = buildUtterance(chunkText, index);
        wireUtteranceVoiceMotion(utterance, target, sessionId, index === 0 ? 0.88 : 1, {
          text: chunkText,
          startRatio,
          endRatio
        });
        utterance.onstart = () => {
          if (sessionId !== speechSessionId) return;
          isVoiceSpeaking = true;
          activeSpeechTarget = resolvedTarget;
          document.body.classList.add('voice-speaking');
          startVoiceMotion(target);
          syncSpeechScroll(target, startRatio);
          duckActiveSongForSpeech();
          updateVoiceUi();
        };
        utterance.onend = () => {
          if (sessionId !== speechSessionId) return;
          syncSpeechScroll(target, endRatio);
          setTimeout(() => speakLetterChunks(chunks, target, sessionId, index + 1, consumedChars + chunkChars, safeTotalChars), index === 0 ? 180 : 110);
        };
        utterance.onerror = () => {
          if (sessionId !== speechSessionId) return;
          isVoiceSpeaking = false;
          activeSpeechTarget = '';
          document.body.classList.remove('voice-speaking');
          stopVoiceMotion();
          restoreSongAfterSpeech();
          if (target === 'y-si') {
            revealOpenAfterYSiButton();
          }
          if (voiceStatus) {
            voiceStatus.textContent = '';
          }
          if (voicePill) {
            voicePill.textContent = 'Lectura detenida';
          }
        };
        return utterance;
      };
      speakUtteranceSafely(createUtterance, sessionId);
    }

    
function startLetterSpeech(target = currentSongTarget, reason = 'auto') {
  const resolvedTarget = resolveDisplayedSpeechTarget(target);
  if (!speechSupported || !speechEnabled || !countdownFinished || !isUnlocked) {
    updateVoiceUi();
    return false;
  }
  selectPreferredSpeechVoice();
  const chunks = getLetterSpeechChunks(resolvedTarget);
  if (!chunks.length) {
    updateVoiceUi();
    return false;
  }
  resetSpeechScroll(resolvedTarget);
  stopLetterSpeech(false);
  speechSessionId += 1;
  const sessionId = speechSessionId;
  activeSpeechTarget = target;
  document.body.classList.add('voice-speaking');
  duckActiveSongForSpeech();
  isVoiceSpeaking = true;
  if (target === 'y-si') {
    clearFallbackAdvanceTimer();
    const rescueDelay = estimateSpeechDuration(chunks.join(' ')) + 1800;
    fallbackAdvanceTimer = setTimeout(() => {
      if (sessionId !== speechSessionId || resolveDisplayedSpeechTarget(currentSongTarget) !== 'y-si' || postYSiSequenceRunning) return;
      revealOpenAfterYSiButton();
    }, rescueDelay);
  }
  updateVoiceUi();
  setTimeout(() => {
    if (sessionId !== speechSessionId || !speechEnabled) return;
    speakLetterChunks(chunks, resolvedTarget, sessionId, 0, 0, Math.max(1, chunks.join(' ').length));
  }, 90);
  return true;
}

    function scheduleLetterSpeech(target = currentSongTarget, reason = 'auto') {
      const resolvedTarget = resolveDisplayedSpeechTarget(target);
      if (!speechSupported || !speechEnabled || !countdownFinished || !isUnlocked) {
        updateVoiceUi();
        return;
      }
      setTimeout(() => {
        if (!speechEnabled || !countdownFinished || !isUnlocked) return;
        startLetterSpeech(resolvedTarget, reason);
      }, 260);
    }

    function syncMusicState() {
      const activePlayer = currentSongPlayer || unlockSong;
      document.body.classList.toggle('music-playing', Boolean(activePlayer) && !activePlayer.paused && !activePlayer.ended);
      syncAudioRescueButton();
    }

    async function tryPlayUnlockSong(reason = 'manual') {
      const visibleLetterTarget = getVisibleLetterTarget();
      if (!visibleLetterTarget) {
        enforceStageAudioIsolation({ resetPosition: false });
        return false;
      }
      currentSongTarget = visibleLetterTarget;
      currentSongPlayer = songPlayers[visibleLetterTarget] || currentSongPlayer || unlockSong;
      const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || unlockSong;
      if (!activePlayer || !pageAllowsAudioPlayback()) return false;
      unlockMusicWrap.classList.add('show');

      Object.entries(songPlayers).forEach(([key, player]) => {
        if (player !== activePlayer) {
          player.pause();
          try {
            player.currentTime = 0;
          } catch (error) {}
        }
      });

      try {
        activePlayer.currentTime = 0;
      } catch (error) {}
      activePlayer.volume = getSongBaseVolume(currentSongTarget);
      try {
        const playResult = activePlayer.play();
        if (playResult && typeof playResult.then === 'function') {
          await playResult;
        }
        if (isVoiceSpeaking) {
          activePlayer.volume = getSongDuckedVolume(currentSongTarget);
          duckedPlayer = activePlayer;
          duckedPlayerPreviousVolume = getSongBaseVolume(currentSongTarget);
        }
        const label = (songMap[currentSongTarget] || songMap['feliz-cumple']).label;
        updateMusicStatus(reason === 'auto'
          ? `Ya está sonando la canción de ${label}.`
          : reason === 'switch'
            ? `Ahora está sonando la canción de ${label}.`
            : `Ya está sonando la canción de ${label}.`);
        syncMusicState();
        hideAudioRescue();
        return true;
      } catch (error) {
        const label = (songMap[currentSongTarget] || songMap['feliz-cumple']).label;
        updateMusicStatus(`Tu navegador bloqueó la reproducción automática. Toca “Tocar canción” para escuchar ${label}.`);
        syncMusicState();
        syncAudioRescueButton(`Si la canción de ${label} no arrancó, toca aquí para activarla.`);
        return false;
      }
    }

    async function tryPlayIntroSong() {
      if (!introSong || introEnded || !pageAllowsAudioPlayback()) return false;
      try {
        introSong.volume = 0.18;
        introSong.playsInline = true;
        introSong.setAttribute('playsinline', '');
        introSong.setAttribute('autoplay', '');
        introSong.muted = true;
        introSong.defaultMuted = true;
        const playResult = introSong.play();
        if (playResult && typeof playResult.then === 'function') {
          await playResult;
        }
        setTimeout(() => {
          if (!introEnded) {
            introSong.muted = false;
            introSong.defaultMuted = false;
            introSong.volume = 0.18;
            syncAudioRescueButton();
          }
        }, 120);
        hideAudioRescue();
        return true;
      } catch (error) {
        syncAudioRescueButton('Si el sonido del inicio no arrancó, toca aquí para activarlo.');
        return false;
      }
    }

    function bindAggressiveIntroAutoplay() {
      if (!introSong) return;
      const attemptIntroPlayback = () => {
        if (!introEnded && introSong.paused) {
          tryPlayIntroSong();
        }
      };

      ['loadstart', 'loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough'].forEach((eventName) => {
        introSong.addEventListener(eventName, attemptIntroPlayback);
      });

      ['DOMContentLoaded', 'readystatechange', 'pageshow', 'focus', 'visibilitychange'].forEach((eventName) => {
        window.addEventListener(eventName, attemptIntroPlayback, { passive: true });
      });

      setTimeout(attemptIntroPlayback, 0);
      setTimeout(attemptIntroPlayback, 120);
      setTimeout(attemptIntroPlayback, 400);
      setTimeout(attemptIntroPlayback, 900);
    }

    function registerUserGesture() {
      userInteracted = true;
      ensureFireworksAudioReady();
      if (!introEnded && introSong && introSong.paused) {
        tryPlayIntroSong();
      }
      if (introEnded && !countdownFinished && countdownAmbience && countdownAmbience.paused) {
        tryPlayCountdownAmbience();
      }
      if (isUnlocked) {
        const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || unlockSong;
        if (activePlayer && activePlayer.paused) {
          tryPlayUnlockSong('manual');
        }
      }
    }

    window.addEventListener('pointerdown', registerUserGesture, { passive: true });
    window.addEventListener('keydown', registerUserGesture, { passive: true });

    playSongBtn.addEventListener('click', () => {
      userInteracted = true;
      tryPlayUnlockSong('manual');
    });

    audioRescueBtn.addEventListener('click', async () => {
      userInteracted = true;
      const context = getExpectedAudioContext();
      if (!context) return;
      if (!introEnded) {
        await tryPlayIntroSong();
      } else if (!countdownFinished) {
        await tryPlayCountdownAmbience();
      } else {
        await tryPlayUnlockSong('manual');
      }
      syncAudioRescueButton();
    });

    const dragScrollRegistry = new WeakSet();

    function enableDragScroll(element) {
      if (!element || dragScrollRegistry.has(element)) return;
      dragScrollRegistry.add(element);
      let activePointerId = null;
      let startY = 0;
      let startTop = 0;
      let moved = false;
      let touchActive = false;
      let touchStartY = 0;
      let touchStartTop = 0;

      const clampScrollTop = (value) => {
        const max = Math.max(0, element.scrollHeight - element.clientHeight);
        return Math.max(0, Math.min(max, value));
      };

      const stopDrag = (event) => {
        if (event && activePointerId !== null && event.pointerId !== activePointerId) return;
        if (moved) {
          pauseManualScrollControl(element, 1700);
        }
        activePointerId = null;
        moved = false;
        element.classList.remove('drag-scroll-active');
        try { element.releasePointerCapture && event && element.releasePointerCapture(event.pointerId); } catch (error) {}
      };

      element.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        activePointerId = event.pointerId;
        startY = event.clientY;
        startTop = element.scrollTop;
        moved = false;
        pauseManualScrollControl(element, 1700);
        element.classList.add('drag-scroll-active');
        try { element.setPointerCapture(event.pointerId); } catch (error) {}
      });

      element.addEventListener('pointermove', (event) => {
        if (activePointerId === null || event.pointerId !== activePointerId) return;
        const deltaY = event.clientY - startY;
        if (Math.abs(deltaY) > 2) {
          moved = true;
          pauseManualScrollControl(element, 1700);
          speechScrollTargets.delete(element);
        }
        element.scrollTop = clampScrollTop(startTop - deltaY);
        event.preventDefault();
      }, { passive: false });

      element.addEventListener('pointerup', stopDrag);
      element.addEventListener('pointercancel', stopDrag);
      element.addEventListener('lostpointercapture', stopDrag);

      element.addEventListener('touchstart', (event) => {
        if (!event.touches || !event.touches.length) return;
        touchActive = true;
        touchStartY = event.touches[0].clientY;
        touchStartTop = element.scrollTop;
        pauseManualScrollControl(element, 1700);
        element.classList.add('drag-scroll-active');
      }, { passive: true });

      element.addEventListener('touchmove', (event) => {
        if (!touchActive || !event.touches || !event.touches.length) return;
        const deltaY = event.touches[0].clientY - touchStartY;
        speechScrollTargets.delete(element);
        pauseManualScrollControl(element, 1700);
        element.scrollTop = clampScrollTop(touchStartTop - deltaY);
        event.preventDefault();
      }, { passive: false });

      element.addEventListener('touchend', () => {
        touchActive = false;
        element.classList.remove('drag-scroll-active');
      }, { passive: true });

      element.addEventListener('touchcancel', () => {
        touchActive = false;
        element.classList.remove('drag-scroll-active');
      }, { passive: true });

      element.addEventListener('wheel', () => {
        pauseManualScrollControl(element, 1200);
      }, { passive: true });

      element.addEventListener('dragstart', (event) => event.preventDefault());
    }

    function wireDragScrollSurfaces() {
      document.querySelectorAll('.real-letter, .post-letter-card').forEach(enableDragScroll);
    }

    wireDragScrollSurfaces();
    syncFloatingControlOffsets();
    window.addEventListener('resize', syncFloatingControlOffsets, { passive: true });

    toggleVoiceBtn.addEventListener('click', () => {
      speechEnabled = !speechEnabled;
      if (!speechEnabled) {
        speechResumeOnReturn = false;
        stopLetterSpeech(false);
        if (currentSongTarget === 'y-si' && !postYSiSequenceRunning) {
          revealOpenAfterYSiButton();
        }
        if (afterYSiOverlay && afterYSiOverlay.classList.contains('show') && !(birthdayFinalOverlay && birthdayFinalOverlay.classList.contains('show'))) {
          revealAfterYSiNextButton();
        }
      }
      updateVoiceUi();
      if (speechEnabled && countdownFinished && isUnlocked && mainContent.classList.contains('show')) {
        if (afterYSiOverlay && afterYSiOverlay.classList.contains('show') && !(birthdayFinalOverlay && birthdayFinalOverlay.classList.contains('show'))) {
          showPostYSiSequence({ skipHistory: true });
          return;
        }
        scheduleLetterSpeech(currentSongTarget, 'auto');
      }
    });

    readLetterBtn.addEventListener('click', () => {
      if (!speechSupported) {
        updateVoiceUi();
        return;
      }
      if (!speechEnabled) {
        speechEnabled = true;
      }
      startLetterSpeech(resolveDisplayedSpeechTarget(currentSongTarget), 'manual');
    });

    pauseSongBtn.addEventListener('click', () => {
      const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || unlockSong;
      if (activePlayer) {
        activePlayer.pause();
      }
      syncMusicState();
      const label = (songMap[currentSongTarget] || songMap['feliz-cumple']).label;
      updateMusicStatus(`La canción de ${label} quedó pausada.`);
    });

    enterLettersBtn.addEventListener('click', () => {
      completeUnlockFlow(true);
    });

    introOverlay.addEventListener('click', (event) => {
      if (!introOverlay.classList.contains('hide') && event.target && !event.target.closest('.final-entry-card')) {
        userInteracted = true;
        endIntro();
        enforceStageAudioIsolation({ resetPosition: false });
      }
    });

    Object.entries(songPlayers).forEach(([key, player]) => {
      player.addEventListener('play', () => {
        const visibleLetterTarget = getVisibleLetterTarget();
        if (visibleLetterTarget !== key) {
          player.pause();
          try { player.currentTime = 0; } catch (error) {}
          syncMusicState();
          return;
        }
        currentSongTarget = key;
        currentSongPlayer = player;
        enforceStageAudioIsolation({ resetPosition: false });
        syncMusicState();
      });
      player.addEventListener('pause', syncMusicState);
      player.addEventListener('ended', () => {
        syncMusicState();
        const label = (songMap[currentSongTarget] || songMap['feliz-cumple']).label;
        updateMusicStatus(`La canción de ${label} terminó de sonar.`);
      });
    });

    if (countdownAmbience) {
      countdownAmbience.addEventListener('play', syncCountdownAmbienceState);
      countdownAmbience.addEventListener('pause', syncCountdownAmbienceState);
      countdownAmbience.addEventListener('ended', syncCountdownAmbienceState);
    }


    document.addEventListener('visibilitychange', handlePageAudioVisibility, { passive: true });
    window.addEventListener('focus', handlePageAudioVisibility, { passive: true });
    window.addEventListener('blur', handlePageAudioVisibility, { passive: true });
    window.addEventListener('pagehide', handlePageAudioVisibility, { passive: true });

    setInterval(() => {
      syncAudioRescueButton();
    }, 900);

    function showBrowserNotification() {
      if (notificationShown) return;
      if (!('Notification' in window)) return;
      if (Notification.permission !== 'granted') return;

      new Notification('Página desbloqueada', {
        body: 'El contenido ya está disponible.'
      });

      notificationShown = true;
    }

    function stopLetterStagePlayback(resetPosition = true) {
      clearFallbackAdvanceTimer();
      hideOpenAfterYSiButton();
      hideAfterYSiNextButton();
      restoreSongAfterSpeech();
      stopLetterSpeech(false);
      Object.values(songPlayers).forEach((player) => {
        if (!player) return;
        player.pause();
        if (resetPosition) {
          try { player.currentTime = 0; } catch (error) {}
        }
      });
      if (unlockSong) {
        unlockSong.pause();
        if (resetPosition) {
          try { unlockSong.currentTime = 0; } catch (error) {}
        }
      }
      syncMusicState();
      updateMusicStatus('');
      updateReadButtonLabel();
    }

    function enablePreviewAccess() {
      if (previewAccess || countdownFinished) return;

      previewAccess = true;
      document.body.classList.add('pre-access');
      statusBadge.textContent = '🔓 Acceso previo habilitado';
      statusBadge.classList.remove('locked');
      statusBadge.classList.add('unlocked');
      title.textContent = 'Ya puedes entrar';
      description.innerHTML = 'Entraste con contraseña.';
      notice.textContent = '⏳ Aún falta para el desbloqueo completo.';
      notice.classList.add('show');
      unlockSpace.classList.remove('show');
      unlockMusicWrap.classList.remove('show');
      mainContent.classList.add('show');
      updateReadButtonLabel();
      passwordWrap.style.display = 'none';
      forcePassword.value = '';
      setSongForTarget('feliz-cumple', false);
    showLetterPanel('feliz-cumple');
    }

    function hideAllEndOverlays() {
      clearPostYSiSequenceTimer();
      stopFireworks();
      afterYSiOverlay.classList.remove('show');
      updateReadButtonLabel();
      afterYSiOverlay.setAttribute('aria-hidden', 'true');
      birthdayFinalOverlay.classList.remove('show');
      updateReadButtonLabel();
      birthdayFinalOverlay.setAttribute('aria-hidden', 'true');
      postYSiSequenceRunning = false;
      if (speechSupported) {
        try { window.speechSynthesis.cancel(); } catch (error) {}
      }
      isVoiceSpeaking = false;
      document.body.classList.remove('voice-speaking');
      updateVoiceUi();
    }

    function showRoseIntroHistoryStep(options = {}) {
      hideAllEndOverlays();
      stopLetterStagePlayback(true);
      finalEntryOverlay.classList.remove('show');
      finalEntryOverlay.setAttribute('aria-hidden', 'true');
      unlockSpace.classList.remove('show');
      unlockMusicWrap.classList.remove('show');
      mainContent.classList.remove('show');
      updateReadButtonLabel();
      pendingFinalEntry = false;
      if (currentSongPlayer) {
        currentSongPlayer.pause();
        try { currentSongPlayer.currentTime = 0; } catch (error) {}
      }
      if (unlockSong) {
        unlockSong.pause();
        try { unlockSong.currentTime = 0; } catch (error) {}
      }
      stopCountdownAmbience();
      introOverlay.classList.remove('hide');
      document.body.classList.add('intro-lock');
      document.body.classList.remove('ready');
      startIntroReplaySequence(!!options.fromHistory);
      enforceStageAudioIsolation();
      if (!options.skipHistory) {
        syncBrowserHistory('rose-intro');
      }
    }

    function showPostIntroHomeStep(options = {}) {
      if (countdownFinished || isUnlocked || pendingFinalEntry) {
        showFinalEntryStep({ skipHistory: !!options.skipHistory });
        return;
      }
      hideAllEndOverlays();
      stopLetterStagePlayback(true);
      clearIntroReplayTimer();
      introEnded = true;
      introReplayMode = false;
      if (introSong) {
        introSong.pause();
        try { introSong.currentTime = 0; } catch (error) {}
      }
      introOverlay.classList.add('hide');
      document.body.classList.remove('intro-lock');
      document.body.classList.add('ready');
      finalEntryOverlay.classList.remove('show');
      finalEntryOverlay.setAttribute('aria-hidden', 'true');
      unlockSpace.classList.remove('show');
      unlockMusicWrap.classList.remove('show');
      mainContent.classList.remove('show');
      updateReadButtonLabel();
      pendingFinalEntry = false;
      enforceStageAudioIsolation();
      if (!options.skipHistory) {
        syncBrowserHistory('home');
      }
    }

    function showFinalEntryStep(options = {}) {
      hideAllEndOverlays();
      stopLetterStagePlayback(true);
      stopCountdownAmbience();
      clearIntroReplayTimer();
      introEnded = true;
      introReplayMode = false;
      if (introSong) {
        introSong.pause();
        try { introSong.currentTime = 0; } catch (error) {}
      }
      introOverlay.classList.add('hide');
      document.body.classList.remove('intro-lock');
      document.body.classList.add('ready');
      pendingFinalEntry = true;
      finalEntryOverlay.classList.add('show');
      finalEntryOverlay.setAttribute('aria-hidden', 'false');
      unlockSpace.classList.remove('show');
      unlockMusicWrap.classList.remove('show');
      mainContent.classList.remove('show');
      updateReadButtonLabel();
      notice.textContent = '✨ Ya puedes entrar.';
      notice.classList.add('show');
      enforceStageAudioIsolation();
      syncAudioRescueButton();
      if (introEnded && !options.skipHistory) {
        syncBrowserHistory('entry');
      }
    }

    function completeUnlockFlow(fromButton = false, options = {}) {
      pendingFinalEntry = false;
      clearIntroReplayTimer();
      stopCountdownAmbience();
      introEnded = true;
      introReplayMode = false;
      if (introSong) {
        introSong.pause();
        try { introSong.currentTime = 0; } catch (error) {}
      }
      introOverlay.classList.add('hide');
      document.body.classList.remove('intro-lock');
      document.body.classList.add('ready');
      finalEntryOverlay.classList.remove('show');
      finalEntryOverlay.setAttribute('aria-hidden', 'true');
      unlockSpace.classList.add('show');
      unlockMusicWrap.classList.add('show');
      mainContent.classList.add('show');
      updateReadButtonLabel();
      showLetterPanel(currentSongTarget || 'feliz-cumple', { skipHistory: !!options.skipHistory });
      enforceStageAudioIsolation({ resetPosition: false });
      updateMusicStatus('');
      if (fromButton) {
        userInteracted = true;
      }
      tryPlayUnlockSong('auto');
      syncAudioRescueButton();
    }

    function unlockPage(triggerNotification = true, manual = false) {
      if (isUnlocked) return;

      stopCountdownAmbience();
      isUnlocked = true;
      countdownFinished = true;
      document.body.classList.remove('pre-access');
      document.body.classList.add('countdown-finished');
      statusBadge.textContent = manual ? '🔓 Acceso forzado habilitado' : '🔓 Acceso habilitado';
      statusBadge.classList.remove('locked');
      statusBadge.classList.add('unlocked');
      title.textContent = 'La página ya está desbloqueada';
      description.innerHTML = manual
        ? 'El acceso fue habilitado manualmente.'
        : 'El acceso fue habilitado automáticamente.';
      countdown.style.display = 'none';
      passwordWrap.style.display = 'none';

      if (manual) {
        notice.textContent = '✅ Ya está listo.';
        notice.classList.add('show');
        completeUnlockFlow(false);
      } else {
        showFinalEntryStep();
      }

      if (triggerNotification) {
        showBrowserNotification();
      }
      syncAudioRescueButton();
    }

    function updateCountdown() {
      const now = Date.now();
      const diff = TARGET_TIME_UTC - now;

      if (diff <= 0) {
        setAnimatedValue(daysEl, 0);
        setAnimatedValue(hoursEl, 0);
        setAnimatedValue(minutesEl, 0);
        setAnimatedValue(secondsEl, 0);
        unlockPage(true, false);
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setAnimatedValue(daysEl, days);
      setAnimatedValue(hoursEl, hours);
      setAnimatedValue(minutesEl, minutes);
      setAnimatedValue(secondsEl, seconds);
    }

    notifyBtn.addEventListener('click', async () => {
      if (!('Notification' in window)) {
        alert('Este navegador no soporta notificaciones.');
        return;
      }

      const permission = await Notification.requestPermission();

      if (permission === 'granted') {
        alert('Aviso activado correctamente.');
        if (Date.now() >= TARGET_TIME_UTC) {
          showBrowserNotification();
        }
      } else {
        alert('No se concedió permiso para mostrar el aviso del navegador.');
      }
    });

    forceUnlockBtn.addEventListener('click', () => {
      const value = forcePassword.value.trim();
      if (value === 'torres911') {
        if (countdownFinished) {
          unlockPage(false, true);
        } else {
          enablePreviewAccess();
        }
      } else {
        alert('Contraseña incorrecta.');
      }
    });

    forcePassword.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        forceUnlockBtn.click();
      }
    });

    let introBootedOnce = false;

    function bootInitialIntro(force = false) {
      if (introBootedOnce && !force) return;
      introBootedOnce = true;
      startIntroReplaySequence(false);
    }

    if (speechSupported) {
      selectPreferredSpeechVoice();
      updateVoiceUi();
      if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = () => {
          selectPreferredSpeechVoice();
          updateVoiceUi();
        };
      }
    } else {
      updateVoiceUi();
    }

    bindAggressiveIntroAutoplay();
    handlePageAudioVisibility();
    tryPlayIntroSong();
    window.addEventListener('load', () => {
      if (!introEnded && introSong && introSong.paused) {
        tryPlayIntroSong();
      }
      setTimeout(() => bootInitialIntro(), 80);
    }, { once: true });

    if (roseReference) {
      roseReference.addEventListener('load', () => {
        console.assert(roseReference.naturalWidth > 0, 'embedded rose image should load correctly');
      });

      roseReference.addEventListener('error', () => {
        console.error('La rosa no se pudo cargar completa. La intro seguirá con el video de fondo.');
      });
    }

    setTimeout(() => {
      if (!introBootedOnce) {
        bootInitialIntro();
      }
    }, 900);

    const letterButtons = Array.from(document.querySelectorAll('.letter-nav-btn'));
    const letterPanels = Array.from(document.querySelectorAll('.letter-panel'));

    console.assert(letterButtons.length === 3, 'there should be three letter buttons');
    console.assert(letterPanels.length === 3, 'there should be three letter panels');

    let applyingBrowserHistoryState = false;

    function syncBrowserHistory(viewState, mode = 'push') {
      if (applyingBrowserHistoryState || !window.history || typeof window.history.pushState !== 'function') return;
      const nextState = { viewState };
      if (mode === 'replace') {
        window.history.replaceState(nextState, '', window.location.href);
        return;
      }
      if (window.history.state && window.history.state.viewState === viewState) return;
      window.history.pushState(nextState, '', window.location.href);
    }

    function applyBrowserHistoryView(viewState) {
      const safeState = typeof viewState === 'string' && viewState ? viewState : 'rose-intro';
      if (safeState === 'rose-intro') {
        showRoseIntroHistoryStep({ skipHistory: true, fromHistory: true });
        return;
      }
      if (safeState === 'home') {
        showPostIntroHomeStep({ skipHistory: true });
        return;
      }
      if (safeState === 'entry') {
        showFinalEntryStep({ skipHistory: true });
        return;
      }
      if (safeState === 'birthday-final') {
        completeUnlockFlow(false, { skipHistory: true });
        showLetterPanel('y-si', { skipHistory: true });
        showBirthdayFinalMessage({ skipHistory: true });
        return;
      }
      if (safeState === 'after-y-si') {
        completeUnlockFlow(false, { skipHistory: true });
        showLetterPanel('y-si', { skipHistory: true });
        showPostYSiSequence({ skipHistory: true });
        return;
      }
      if (safeState.startsWith('letter:')) {
        completeUnlockFlow(false, { skipHistory: true });
        showLetterPanel(safeState.slice(7) || 'feliz-cumple', { skipHistory: true });
        return;
      }
      showRoseIntroHistoryStep({ skipHistory: true });
    }

    function getFallbackHistoryView() {
      if (!introOverlay.classList.contains('hide')) return 'rose-intro';
      if (birthdayFinalOverlay.classList.contains('show')) return 'birthday-final';
      if (afterYSiOverlay.classList.contains('show')) return 'after-y-si';
      if (finalEntryOverlay.classList.contains('show')) return 'entry';
      if (mainContent.classList.contains('show')) return `letter:${currentSongTarget || 'feliz-cumple'}`;
      if (countdownFinished || isUnlocked || pendingFinalEntry) return 'entry';
      return 'home';
    }

    window.addEventListener('popstate', (event) => {
      applyingBrowserHistoryState = true;
      try {
        applyBrowserHistoryView(event.state && event.state.viewState ? event.state.viewState : getFallbackHistoryView());
      } finally {
        applyingBrowserHistoryState = false;
      }
    });

    function showLetterPanel(target, options = {}) {
      hideOpenAfterYSiButton();
      hideAfterYSiNextButton();
      clearFallbackAdvanceTimer();
      letterButtons.forEach((button) => {
        const isActive = button.dataset.target === target;
        button.classList.toggle('active', isActive);
        button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      letterPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.dataset.panel === target);
      });

      const changedTarget = target !== currentSongTarget;
      if (target !== 'y-si') {
        hidePostYSiSequence();
      }
      resetSpeechScroll(target);
      wireDragScrollSurfaces();
      if (changedTarget || isVoiceSpeaking) {
        stopLetterSpeech(false);
      }
      setSongForTarget(target, false);
      enforceStageAudioIsolation({ resetPosition: false });

      const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || unlockSong;
      if (countdownFinished && (changedTarget || !activePlayer || activePlayer.paused || activePlayer.ended)) {
        tryPlayUnlockSong(changedTarget ? 'switch' : 'manual');
      }
      if (countdownFinished && isUnlocked && mainContent.classList.contains('show')) {
        if (target === 'y-si' && (!speechSupported || !speechEnabled)) {
          revealOpenAfterYSiButton();
        }
        scheduleLetterSpeech(target, changedTarget ? 'auto' : 'manual');
      } else {
        if (target === 'y-si' && (!speechSupported || !speechEnabled)) {
          revealOpenAfterYSiButton();
        }
        updateVoiceUi();
      }

      updateReadButtonLabel();
      if (!options.skipHistory) {
        syncBrowserHistory(`letter:${target}`);
      }
    }

    letterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        showLetterPanel(button.dataset.target);
      });
    });

    let lastOpenAfterYSiRescueAt = 0;
    function handleOpenAfterYSiRescue(event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      const now = Date.now();
      if (now - lastOpenAfterYSiRescueAt < 420) return;
      lastOpenAfterYSiRescueAt = now;
      clearFallbackAdvanceTimer();
      hideOpenAfterYSiButton();
      openAfterYSiBtn.disabled = true;
      setTimeout(() => { openAfterYSiBtn.disabled = false; }, 700);
      showPostYSiSequence();
    }

    openAfterYSiBtn.addEventListener('click', handleOpenAfterYSiRescue);

    if (afterYSiBackBtn) {
      afterYSiBackBtn.addEventListener('click', () => {
        if (window.history && window.history.state && window.history.state.viewState === 'after-y-si') {
          window.history.back();
          return;
        }
        hidePostYSiSequence();
        showLetterPanel('y-si');
      });
    }

        let lastAfterYSiNextRescueAt = 0;
    function handleAfterYSiNextRescue(event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      const now = Date.now();
      if (now - lastAfterYSiNextRescueAt < 420) return;
      lastAfterYSiNextRescueAt = now;
      clearFallbackAdvanceTimer();
      hideAfterYSiNextButton();
      showBirthdayFinalMessage();
    }

    afterYSiNextBtn.addEventListener('click', handleAfterYSiNextRescue);

    if (birthdayFinalBackBtn) {
      birthdayFinalBackBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        if (window.history && window.history.state && window.history.state.viewState === 'birthday-final') {
          window.history.back();
          return;
        }
        showAfterYSiOverlayOnly();
      });
    }

    birthdayFinalOverlay.addEventListener('click', (event) => {
      if (event.target === birthdayFinalOverlay) {
        if (window.history && window.history.state && window.history.state.viewState === 'birthday-final') {
          window.history.back();
          return;
        }
        hidePostYSiSequence();
      }
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        const stateView = window.history && window.history.state ? window.history.state.viewState : '';
        if (stateView === 'birthday-final' || stateView === 'after-y-si') {
          window.history.back();
          return;
        }
        hidePostYSiSequence();
      }
    });

    showLetterPanel('feliz-cumple', { skipHistory: true });
    syncBrowserHistory('rose-intro', 'replace');
    updateVoiceUi();

    handlePageAudioVisibility();
    syncAudioRescueButton();
    updateCountdown();
    setInterval(updateCountdown, 1000);
  