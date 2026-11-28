/**
 * KidsSound - Playful Web Audio API sound effects (works offline, file://, PC & phones)
 */
(function (global) {
	var ctx = null;
	var memMuted = false;
	var STORAGE_KEY = 'trigBookMuted';

	function ensureCtx() {
		if (!ctx) {
			var AudioCtx = global.AudioContext || global.webkitAudioContext;
			if (AudioCtx) {
				try {
					ctx = new AudioCtx();
				} catch (e) {
					ctx = null;
				}
			}
		}
		return ctx;
	}

	function withReadyCtx(fn) {
		if (isMuted()) return;
		var ac = ensureCtx();
		if (!ac) return;
		if (ac.state === 'suspended') {
			ac.resume().then(function () {
				fn(ac);
			}).catch(function () {});
		} else {
			fn(ac);
		}
	}

	function isMuted() {
		try {
			if (global.localStorage) {
				var v = global.localStorage.getItem(STORAGE_KEY);
				if (v === '1') return true;
				if (v === '0') return false;
			}
		} catch (e) {}
		return memMuted;
	}

	function setMuted(muted) {
		memMuted = !!muted;
		try {
			if (global.localStorage) {
				global.localStorage.setItem(STORAGE_KEY, memMuted ? '1' : '0');
			}
		} catch (e) {}
	}

	function playToneOn(ac, freq, duration, type, volume, delay, endFreq) {
		var now = ac.currentTime + (delay || 0);
		var osc = ac.createOscillator();
		var gain = ac.createGain();
		osc.type = type || 'sine';
		osc.frequency.setValueAtTime(freq, now);
		if (endFreq) {
			osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
		}
		var vol = volume || 0.28;
		gain.gain.setValueAtTime(0.001, now);
		gain.gain.linearRampToValueAtTime(vol, now + 0.012);
		gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
		osc.connect(gain);
		gain.connect(ac.destination);
		osc.start(now);
		osc.stop(now + duration + 0.025);
	}

	function tone(freq, duration, type, volume, delay, endFreq) {
		withReadyCtx(function (ac) {
			playToneOn(ac, freq, duration, type, volume, delay, endFreq);
		});
	}

	function unlock() {
		var ac = ensureCtx();
		if (ac && ac.state === 'suspended') {
			ac.resume().catch(function () {});
		}
	}
	if (typeof document !== 'undefined') {
		document.addEventListener('pointerdown', unlock, { passive: true });
		document.addEventListener('touchstart', unlock, { passive: true });
		document.addEventListener('mousedown', unlock, { passive: true });
	}

	var DRAW_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

	var KidsSound = {
		isMuted: isMuted,
		setMuted: setMuted,
		toggleMute: function () {
			var next = !isMuted();
			setMuted(next);
			if (!next) this.click();
			return next;
		},
		click: function () {
			tone(560, 0.09, 'sine', 0.28, 0, 820);
		},
		pop: function () {
			tone(440, 0.1, 'triangle', 0.30, 0, 720);
		},
		draw: function (stepIndex) {
			var idx = Math.abs(stepIndex || 0) % DRAW_NOTES.length;
			var f = DRAW_NOTES[idx];
			withReadyCtx(function (ac) {
				playToneOn(ac, f, 0.15, 'triangle', 0.30, 0, f * 1.05);
				playToneOn(ac, f * 2, 0.09, 'sine', 0.12, 0.01);
			});
		},
		flip: function () {
			withReadyCtx(function (ac) {
				var dur = 0.18;
				var bufferSize = Math.floor(ac.sampleRate * dur);
				var buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
				var data = buffer.getChannelData(0);
				for (var i = 0; i < bufferSize; i++) {
					data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
				}
				var noise = ac.createBufferSource();
				noise.buffer = buffer;
				var filter = ac.createBiquadFilter();
				filter.type = 'bandpass';
				filter.frequency.setValueAtTime(900, ac.currentTime);
				filter.frequency.exponentialRampToValueAtTime(2200, ac.currentTime + dur);
				var gain = ac.createGain();
				gain.gain.setValueAtTime(0.24, ac.currentTime);
				gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
				noise.connect(filter);
				filter.connect(gain);
				gain.connect(ac.destination);
				noise.start();
				playToneOn(ac, 460, 0.09, 'sine', 0.14, 0.02, 620);
			});
		},
		correct: function () {
			withReadyCtx(function (ac) {
				playToneOn(ac, 523.25, 0.13, 'triangle', 0.30, 0);
				playToneOn(ac, 659.25, 0.13, 'triangle', 0.30, 0.09);
				playToneOn(ac, 783.99, 0.24, 'sine', 0.32, 0.18);
			});
		},
		wrong: function () {
			withReadyCtx(function (ac) {
				playToneOn(ac, 300, 0.16, 'triangle', 0.28, 0, 220);
				playToneOn(ac, 220, 0.22, 'triangle', 0.26, 0.13, 165);
			});
		},
		win: function () {
			var melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
			var times = [0, 0.09, 0.18, 0.27, 0.40, 0.50];
			withReadyCtx(function (ac) {
				for (var i = 0; i < melody.length; i++) {
					playToneOn(ac, melody[i], i === melody.length - 1 ? 0.35 : 0.14, 'triangle', 0.32, times[i]);
				}
			});
		}
	};

	global.KidsSound = KidsSound;
})(window);
