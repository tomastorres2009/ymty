
    const TARGET_TIME_UTC = Date.UTC(2026, 3, 7, 20, 33, 15);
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
    const toggleVoiceBtn = document.getElementById('toggleVoiceBtn');
    const readLetterBtn = document.getElementById('readLetterBtn');
    const voicePill = document.getElementById('voicePill');
    const voiceStatus = document.getElementById('voiceStatus');
    const afterYSiOverlay = document.getElementById('afterYSiOverlay');
    const birthdayFinalOverlay = document.getElementById('birthdayFinalOverlay');
    const afterYSiNextBtn = document.getElementById('afterYSiNextBtn');
    const fireworksLayer = document.getElementById('fireworksLayer');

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
    console.assert(Boolean(toggleVoiceBtn && readLetterBtn && voicePill && voiceStatus), 'voice controls should exist');
    console.assert(Boolean(afterYSiOverlay && birthdayFinalOverlay && afterYSiNextBtn && fireworksLayer), 'post-letter overlays should exist');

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

    const postYSiChunks = [
      'Por si no alcanzo a darte este feliz cumpleaños en persona, quise entregártelo por aquí, de una manera que también hablara por mí y te hiciera sentir lo importante que eres para mi corazón.',
      'Esta carta la hice con muchísimo amor para ti, cuidando cada detalle, corrigiendo errores, acomodando voces, música y pequeños momentos, incluso en esos ratos en los que me daba dolor de cabeza seguirla arreglando, porque quería que quedara bonita, especial y hecha de verdad solo para ti.',
      'Este es mi regalo para ti si no logro dártelo con mis propias manos o si por alguna razón no puedo acompañarte en tu día especial: un recuerdo lindo, hecho con el alma, para que siempre puedas volver a mirarlo, sonreír, acordarte de mí y recordar también lo inmenso que es el amor y el cariño que te tengo.',
      'Deseo de todo corazón que este día esté lleno de alegría, de abrazos sinceros, de sonrisas, de bendiciones y de momentos hermosos que te hagan sentir amada. Y si Dios lo permite, nos vemos mañana en tu cumpleaños.',
      'Nunca olvides algo, mi niña: te quiero muchísimo, te llevo conmigo y siempre voy a desear lo mejor para ti.'
    ];

    const SONG_BASE_VOLUME = 0.22;
    const SONG_DUCKED_VOLUME = 0.035;

    const songMap = {
      'feliz-cumple': { src: 'cancion-feliz-cumple.m4a', label: 'Feliz cumpleaños mi niña' },
      'te-amo-porque': { src: 'cancion-te-amo-porque.m4a', label: 'Te amo porque' },
      'y-si': { src: 'cancion-y-si.m4a', label: 'Y si' }
    };

    const songPlayers = Object.fromEntries(Object.entries(songMap).map(([key, song]) => {
      const player = new Audio(song.src);
      player.preload = 'auto';
      player.loop = true;
      player.volume = SONG_BASE_VOLUME;
      player.playsInline = true;
      player.setAttribute('playsinline', '');
      try { player.load(); } catch (error) {}
      return [key, player];
    }));

    let currentSongTarget = 'feliz-cumple';
    let currentSongPlayer = songPlayers[currentSongTarget] || unlockSong;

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
    }

    function showAudioRescue(label, note) {
      if (!audioRescueWrap || !audioRescueBtn || !pageAllowsAudioPlayback()) return;
      audioRescueBtn.textContent = label || '▶ Activar sonido';
      if (audioRescueNote) {
        audioRescueNote.textContent = note || '';
      }
      audioRescueWrap.classList.add('show');
      audioRescueWrap.setAttribute('aria-hidden', 'false');
    }

    function getExpectedAudioContext() {
      if (!pageAllowsAudioPlayback()) return null;
      if (!introEnded && introSong) {
        return {
          player: introSong,
          label: '▶ Sonido',
          note: 'Si el sonido del inicio no arrancó, toca aquí para activarlo.'
        };
      }
      if (introEnded && !countdownFinished && countdownAmbience) {
        return {
          player: countdownAmbience,
          label: '▶ Sonido',
          note: 'Si el sonido de espera se detuvo, toca aquí para volver a activarlo.'
        };
      }
      if (isUnlocked && !pendingFinalEntry) {
        const labelName = (songMap[currentSongTarget] || songMap['feliz-cumple']).label;
        const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || unlockSong;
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
        try { countdownAmbience.currentTime = 0; } catch (error) {}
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
      resumeIntroOnReturn = Boolean(introSong && !introEnded && !introSong.paused && !introSong.ended);
      resumeCountdownOnReturn = Boolean(countdownAmbience && introEnded && !countdownFinished && !countdownAmbience.paused && !countdownAmbience.ended);
      const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || unlockSong;
      resumeUnlockSongOnReturn = Boolean(isUnlocked && activePlayer && !activePlayer.paused && !activePlayer.ended);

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

      if (resumeIntroOnReturn && !introEnded) {
        resumeIntroOnReturn = false;
        tryPlayIntroSong();
        return;
      }

      if (resumeCountdownOnReturn && introEnded && !countdownFinished) {
        resumeCountdownOnReturn = false;
        tryPlayCountdownAmbience();
        return;
      }

      if (resumeUnlockSongOnReturn && isUnlocked) {
        resumeUnlockSongOnReturn = false;
        tryPlayUnlockSong('auto');
      }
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
      if (introSong) {
        introSong.pause();
        try { introSong.currentTime = 0; } catch (error) {}
      }
      introOverlay.classList.add('hide');
      document.body.classList.remove('intro-lock');
      document.body.classList.add('ready');
      tryPlayCountdownAmbience();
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
        currentSongPlayer.volume = SONG_BASE_VOLUME;
      }

      if (countdownFinished) {
        updateMusicStatus(`Canción seleccionada: ${song.label}.`);
      }
    }

    function updateMusicStatus(message) {
      musicStatus.textContent = message;
    }

    function clearPostYSiSequenceTimer() {
      if (postYSiSequenceTimer) {
        clearTimeout(postYSiSequenceTimer);
        postYSiSequenceTimer = null;
      }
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
      if (!afterYSiNextBtn) return;
      afterYSiNextBtn.classList.add('show');
      afterYSiNextBtn.disabled = false;
    }

    function hideAfterYSiNextButton() {
      if (!afterYSiNextBtn) return;
      afterYSiNextBtn.classList.remove('show');
      afterYSiNextBtn.disabled = true;
    }

    function createFireworkBurst() {
      if (!fireworksLayer) return;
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
      const particles = 24 + Math.floor(Math.random() * 8);
      for (let i = 0; i < particles; i += 1) {
        const particle = document.createElement('span');
        particle.className = 'firework-particle';
        const angle = (Math.PI * 2 * i) / particles + (Math.random() * 0.22);
        const distance = 52 + Math.random() * 150;
        const size = 3 + Math.random() * 4.5;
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
      }, 1750);
    }

    function startFireworks() {
      stopFireworks();
      if (!fireworksLayer) return;
      for (let i = 0; i < 5; i += 1) {
        setTimeout(createFireworkBurst, i * 180);
      }
      fireworksInterval = setInterval(() => {
        createFireworkBurst();
        if (Math.random() > 0.45) {
          setTimeout(createFireworkBurst, 150 + Math.random() * 180);
        }
      }, 520);
    }

    function hidePostYSiSequence() {
      clearPostYSiSequenceTimer();
      stopFireworks();
      hideAfterYSiNextButton();
      postYSiSequenceRunning = false;
      afterYSiOverlay.classList.remove('show');
      afterYSiOverlay.setAttribute('aria-hidden', 'true');
      birthdayFinalOverlay.classList.remove('show');
      birthdayFinalOverlay.setAttribute('aria-hidden', 'true');
      if (speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch (error) {}
      }
      isVoiceSpeaking = false;
      document.body.classList.remove('voice-speaking');
      updateVoiceUi();
    }

    function showBirthdayFinalMessage() {
      clearPostYSiSequenceTimer();
      afterYSiOverlay.classList.remove('show');
      afterYSiOverlay.setAttribute('aria-hidden', 'true');
      birthdayFinalOverlay.classList.add('show');
      birthdayFinalOverlay.setAttribute('aria-hidden', 'false');
      postYSiSequenceRunning = true;
      startFireworks();
      if (speechSupported && speechEnabled) {
        try {
          const finalUtterance = buildUtterance('Feliz cumpleaños mi niña', 0);
          finalUtterance.rate = 1.0;
          finalUtterance.pitch = 0.9;
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(finalUtterance);
        } catch (error) {}
      }
    }

    function showPostYSiSequence() {
      hidePostYSiSequence();
      postYSiSequenceRunning = true;
      hideAfterYSiNextButton();
      const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || unlockSong;
      if (activePlayer && !activePlayer.paused) {
        activePlayer.pause();
      }
      syncMusicState();
      afterYSiOverlay.classList.add('show');
      afterYSiOverlay.setAttribute('aria-hidden', 'false');

      if (speechSupported && speechEnabled) {
        stopLetterSpeech(false);
        speechSessionId += 1;
        const sessionId = speechSessionId;
        isVoiceSpeaking = true;
        document.body.classList.add('voice-speaking');
        updateVoiceUi();

        const speakStandalone = (index = 0) => {
          if (sessionId !== speechSessionId || !speechEnabled) return;
          if (index >= postYSiChunks.length) {
            isVoiceSpeaking = false;
            document.body.classList.remove('voice-speaking');
            updateVoiceUi();
            revealAfterYSiNextButton();
            return;
          }

          const utterance = buildUtterance(postYSiChunks[index], index);
          utterance.onstart = () => {
            if (sessionId !== speechSessionId) return;
            isVoiceSpeaking = true;
            document.body.classList.add('voice-speaking');
            updateVoiceUi();
          };
          utterance.onend = () => {
            if (sessionId !== speechSessionId) return;
            setTimeout(() => speakStandalone(index + 1), 130);
          };
          utterance.onerror = () => {
            if (sessionId !== speechSessionId) return;
            isVoiceSpeaking = false;
            document.body.classList.remove('voice-speaking');
            updateVoiceUi();
            revealAfterYSiNextButton();
          };
          window.speechSynthesis.speak(utterance);
        };

        setTimeout(() => {
          if (sessionId !== speechSessionId || !speechEnabled) return;
          speakStandalone(0);
        }, 120);
        return;
      }

      revealAfterYSiNextButton();
    }

    function updateVoiceUi() {
      if (!toggleVoiceBtn || !voicePill || !voiceStatus) return;
      toggleVoiceBtn.classList.toggle('active', speechEnabled);
      toggleVoiceBtn.setAttribute('aria-pressed', speechEnabled ? 'true' : 'false');
      toggleVoiceBtn.textContent = speechEnabled ? '🎙️ Voz activada' : '🎙️ Voz desactivada';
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
        return;
      }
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
      const panel = document.querySelector(`.letter-panel[data-panel="${target}"] .real-letter`);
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
      duckedPlayerPreviousVolume = typeof activePlayer.volume === 'number' ? activePlayer.volume : SONG_BASE_VOLUME;
      activePlayer.volume = Math.min(duckedPlayerPreviousVolume, SONG_DUCKED_VOLUME);
    }

    function restoreSongAfterSpeech() {
      if (!duckedPlayer) return;
      try {
        duckedPlayer.volume = typeof duckedPlayerPreviousVolume === 'number' ? duckedPlayerPreviousVolume : SONG_BASE_VOLUME;
      } catch (error) {}
      duckedPlayer = null;
      duckedPlayerPreviousVolume = null;
    }

    function stopLetterSpeech(updateUi = true) {
      speechSessionId += 1;
      activeSpeechTarget = '';
      if (speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch (error) {}
      }
      isVoiceSpeaking = false;
      document.body.classList.remove('voice-speaking');
      restoreSongAfterSpeech();
      if (updateUi) updateVoiceUi();
    }

    function buildUtterance(text, index) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = (preferredSpeechVoice && preferredSpeechVoice.lang) || 'es-CO';
      if (preferredSpeechVoice) {
        utterance.voice = preferredSpeechVoice;
      }
      utterance.rate = index === 0 ? 1.0 : 1.05;
      utterance.pitch = index === 0 ? 0.9 : 0.88;
      utterance.volume = 1;
      return utterance;
    }

    function speakLetterChunks(chunks, target, sessionId, index = 0) {
      if (!speechSupported || !speechEnabled || sessionId !== speechSessionId) return;
      if (index >= chunks.length) {
        isVoiceSpeaking = false;
        activeSpeechTarget = '';
        document.body.classList.remove('voice-speaking');
        restoreSongAfterSpeech();
        updateVoiceUi();
        if (target === 'y-si') {
          showPostYSiSequence();
        }
        return;
      }
      const utterance = buildUtterance(chunks[index], index);
      utterance.onstart = () => {
        if (sessionId !== speechSessionId) return;
        isVoiceSpeaking = true;
        activeSpeechTarget = target;
        document.body.classList.add('voice-speaking');
        duckActiveSongForSpeech();
        updateVoiceUi();
      };
      utterance.onend = () => {
        if (sessionId !== speechSessionId) return;
        setTimeout(() => speakLetterChunks(chunks, target, sessionId, index + 1), index === 0 ? 180 : 110);
      };
      utterance.onerror = () => {
        if (sessionId !== speechSessionId) return;
        isVoiceSpeaking = false;
        activeSpeechTarget = '';
        document.body.classList.remove('voice-speaking');
        restoreSongAfterSpeech();
        if (voiceStatus) {
          voiceStatus.textContent = '';
        }
        if (voicePill) {
          voicePill.textContent = 'Lectura detenida';
        }
      };
      window.speechSynthesis.speak(utterance);
    }

    function startLetterSpeech(target = currentSongTarget, reason = 'auto') {
      if (!speechSupported || !speechEnabled || !countdownFinished || !isUnlocked) {
        updateVoiceUi();
        return false;
      }
      selectPreferredSpeechVoice();
      const chunks = getLetterSpeechChunks(target);
      if (!chunks.length) {
        updateVoiceUi();
        return false;
      }
      stopLetterSpeech(false);
      speechSessionId += 1;
      const sessionId = speechSessionId;
      activeSpeechTarget = target;
      document.body.classList.add('voice-speaking');
      duckActiveSongForSpeech();
      isVoiceSpeaking = true;
      if (voiceStatus) {
        voiceStatus.textContent = reason === 'manual'
          ? ''
          : '';
      }
      updateVoiceUi();
      setTimeout(() => {
        if (sessionId !== speechSessionId || !speechEnabled) return;
        speakLetterChunks(chunks, target, sessionId, 0);
      }, 90);
      return true;
    }

    function scheduleLetterSpeech(target = currentSongTarget, reason = 'auto') {
      if (!speechSupported || !speechEnabled || !countdownFinished || !isUnlocked) {
        updateVoiceUi();
        return;
      }
      setTimeout(() => {
        if (!speechEnabled || !countdownFinished || !isUnlocked) return;
        startLetterSpeech(target, reason);
      }, 260);
    }

    function syncMusicState() {
      const activePlayer = currentSongPlayer || unlockSong;
      document.body.classList.toggle('music-playing', Boolean(activePlayer) && !activePlayer.paused && !activePlayer.ended);
      syncAudioRescueButton();
    }

    async function tryPlayUnlockSong(reason = 'manual') {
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
      activePlayer.volume = SONG_BASE_VOLUME;
      try {
        const playResult = activePlayer.play();
        if (playResult && typeof playResult.then === 'function') {
          await playResult;
        }
        if (isVoiceSpeaking) {
          activePlayer.volume = SONG_DUCKED_VOLUME;
          duckedPlayer = activePlayer;
          duckedPlayerPreviousVolume = SONG_BASE_VOLUME;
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

    toggleVoiceBtn.addEventListener('click', () => {
      speechEnabled = !speechEnabled;
      if (!speechEnabled) {
        speechResumeOnReturn = false;
        stopLetterSpeech(false);
      }
      updateVoiceUi();
      if (speechEnabled && countdownFinished && isUnlocked && mainContent.classList.contains('show')) {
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
      startLetterSpeech(currentSongTarget, 'manual');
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

    Object.values(songPlayers).forEach((player) => {
      player.addEventListener('play', syncMusicState);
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
      passwordWrap.style.display = 'none';
      forcePassword.value = '';
      setSongForTarget('feliz-cumple', false);
    showLetterPanel('feliz-cumple');
    }

    function showFinalEntryStep() {
      pendingFinalEntry = true;
      finalEntryOverlay.classList.add('show');
      finalEntryOverlay.setAttribute('aria-hidden', 'false');
      unlockSpace.classList.remove('show');
      unlockMusicWrap.classList.remove('show');
      mainContent.classList.remove('show');
      notice.textContent = '✨ Ya puedes entrar.';
      notice.classList.add('show');
      syncAudioRescueButton();
    }

    function completeUnlockFlow(fromButton = false) {
      pendingFinalEntry = false;
      finalEntryOverlay.classList.remove('show');
      finalEntryOverlay.setAttribute('aria-hidden', 'true');
      unlockSpace.classList.add('show');
      unlockMusicWrap.classList.add('show');
      mainContent.classList.add('show');
      showLetterPanel(currentSongTarget || 'feliz-cumple');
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

    const startIntro = () => {
      scheduleIntroWaitPanel();
      tryPlayIntroSong();
      setTimeout(endIntro, INTRO_DURATION_MS);
    };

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
    }, { once: true });

    if (roseReference.complete && roseReference.naturalWidth > 0) {
      console.assert(roseReference.naturalWidth > 0, 'embedded rose image should have width');
      startIntro();
    } else {
      roseReference.addEventListener('load', () => {
        console.assert(roseReference.naturalWidth > 0, 'embedded rose image should load correctly');
        startIntro();
      }, { once: true });

      roseReference.addEventListener('error', () => {
        console.error('La imagen embebida no se pudo cargar. Se cerrará la intro para no bloquear la página.');
        endIntro();
      }, { once: true });

      setTimeout(() => {
        if (!introEnded && (!roseReference.complete || roseReference.naturalWidth === 0)) {
          console.warn('La imagen tardó demasiado en cargar. Se cerrará la intro.');
          endIntro();
        }
      }, 1800);
    }

    const letterButtons = Array.from(document.querySelectorAll('.letter-nav-btn'));
    const letterPanels = Array.from(document.querySelectorAll('.letter-panel'));

    console.assert(letterButtons.length === 3, 'there should be three letter buttons');
    console.assert(letterPanels.length === 3, 'there should be three letter panels');

    function showLetterPanel(target) {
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
      if (changedTarget || isVoiceSpeaking) {
        stopLetterSpeech(false);
      }
      setSongForTarget(target, false);

      const activePlayer = currentSongPlayer || songPlayers[currentSongTarget] || unlockSong;
      if (countdownFinished && (changedTarget || !activePlayer || activePlayer.paused || activePlayer.ended)) {
        tryPlayUnlockSong(changedTarget ? 'switch' : 'manual');
      }
      if (countdownFinished && isUnlocked && mainContent.classList.contains('show')) {
        scheduleLetterSpeech(target, changedTarget ? 'auto' : 'manual');
      } else {
        updateVoiceUi();
      }
    }

    letterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        showLetterPanel(button.dataset.target);
      });
    });

    afterYSiNextBtn.addEventListener('click', showBirthdayFinalMessage);
    birthdayFinalOverlay.addEventListener('click', hidePostYSiSequence);
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        hidePostYSiSequence();
      }
    });

    showLetterPanel('feliz-cumple');
    updateVoiceUi();

    handlePageAudioVisibility();
    syncAudioRescueButton();
    updateCountdown();
    setInterval(updateCountdown, 1000);
  