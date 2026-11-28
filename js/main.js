var gui = null;
var win = null;
if (typeof require === 'function') {
	try {
		gui = require('nw.gui');
		win = gui.Window.get();
	} catch (e) {
		gui = null;
		win = null;
	}
}

// Fallback Web Audio sound for main book page even when opened directly
(function () {
	var ac = null;
	function getAC() {
		if (!ac) {
			var C = window.AudioContext || window.webkitAudioContext;
			if (C) ac = new C();
		}
		return ac;
	}
	function beep(f1, f2, dur) {
		if (window.KidsSound) { window.KidsSound.flip(); return; }
		var a = getAC();
		if (!a) return;
		var run = function () {
			var t = a.currentTime;
			var o = a.createOscillator();
			var g = a.createGain();
			o.type = 'triangle';
			o.frequency.setValueAtTime(f1, t);
			o.frequency.exponentialRampToValueAtTime(f2, t + dur);
			g.gain.setValueAtTime(0.24, t);
			g.gain.exponentialRampToValueAtTime(0.001, t + dur);
			o.connect(g); g.connect(a.destination);
			o.start(t); o.stop(t + dur + 0.02);
		};
		if (a.state === 'suspended') a.resume().then(run).catch(function () {});
		else run();
	}
	document.addEventListener('click', function (e) {
		var t = e.target;
		if (!t || !t.closest) return;
		if (t.closest('.imgbtn') || t.closest('#cont li')) {
			beep(480, 720, 0.11);
		}
	}, true);
})();



//win.on( 'close', function() {
 //if(confirm("ඉවත් වෙනවාද?"))
			//{gui.App.quit();}
	
		
//} );


//---------------
