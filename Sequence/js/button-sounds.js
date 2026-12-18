(function () {
  var context = null;

  function isMuted() {
    try {
      return localStorage.getItem('sequence-book-sound') === 'off';
    } catch (error) {
      return false;
    }
  }

  function playTap() {
    if (isMuted()) return;

    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    try {
      if (!context) context = new AudioContextClass();
      if (context.state === 'suspended') context.resume();

      var start = context.currentTime;
      var oscillator = context.createOscillator();
      var gain = context.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(520, start);
      oscillator.frequency.exponentialRampToValueAtTime(720, start + 0.055);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.025, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.075);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.08);
    } catch (error) {}
  }

  document.addEventListener('pointerdown', function (event) {
    if (event.target && event.target.closest && event.target.closest('button, input[type="button"], input[type="submit"]')) {
      playTap();
    }
  }, true);
})();
