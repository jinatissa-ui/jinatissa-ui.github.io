/* ============================================================
   kid.js — ක්‍රියාකාරකම්වල ප්‍රතිඵලවලට කුඩා සතුටු සංඥා එකතු කරයි.
   පවතින ක්‍රියාකාරකම්, පිළිතුරු හෝ ඒවායේ තර්කනය වෙනස් නොකරයි.
   ============================================================ */
(function () {
	"use strict";

	function whenReady(fn) {
		if (document.readyState === "loading") {
			document.addEventListener("DOMContentLoaded", fn);
		} else {
			fn();
		}
	}

	whenReady(function () {
		var body = document.body;
		body.classList.add("kid-page");

		var params = new URLSearchParams(window.location.search);
		if (params.get("sec") === "p") body.classList.add("kid-prob");

		/* වෙන් රූප වැනි SVG සටහන් මත ක්ලික් කළ විට අකුරු/ඉලක්කම්
		   තේරී ගොස් වර්ණ කොටුවක් මතුවීම වළක්වයි (පැරණි බ්‍රවුසර සඳහා) */
		document.addEventListener("selectstart", function (e) {
			var t = e.target;
			if (t && t.closest && t.closest("svg")) e.preventDefault();
		}, true);

		/* අභ්‍යාස පිටු හඳුනා ගෙන ශීර්ෂයට වෙනස් වර්ණයක් */
		var headings = document.querySelectorAll("h2");
		for (var h = 0; h < headings.length; h++) {
			var txt = (headings[h].textContent || "").replace(/\s+/g, "");
			if (txt.indexOf("අභ") === 0) {
				body.classList.add("kid-ex-page");
			}
		}

		var cells = Array.prototype.slice.call(
			document.querySelectorAll('[id^="cw"]')
		);
		if (!cells.length) return;

		var observer = new MutationObserver(function () {
			classifyAll();
		});

		cells.forEach(function (cell) {
			observer.observe(cell, {
				childList: true,
				characterData: true,
				subtree: true
			});
			classify(cell);
		});

		var lastSignature = "";

		function classify(cell) {
			var t = cell.textContent || "";
			var isRight = t.indexOf("\u2713") > -1;
			var isWrong = t.indexOf("\u2717") > -1 || t.indexOf("\u00d7") > -1;
			cell.classList.toggle("kid-correct", isRight);
			cell.classList.toggle("kid-wrong", !isRight && isWrong);
		}

		function classifyAll() {
			var answered = 0;
			var correct = 0;

			cells.forEach(function (cell) {
				classify(cell);
				if (cell.classList.contains("kid-correct")) {
					answered++;
					correct++;
				} else if (cell.classList.contains("kid-wrong")) {
					answered++;
				}
			});

			if (answered < cells.length) return;

			var signature = correct + "/" + cells.length;
			if (signature === lastSignature) return;
			lastSignature = signature;

			if (correct === cells.length) {
				showToast("සියල්ලම නිවැරදියි! ඔබ දක්ෂයි.", "good");
				celebrate();
			} else if (correct === 0) {
				showToast("නැවත උත්සාහ කරන්න. ඔබට පුළුවන්!", "bad");
			} else {
				showToast(
					"හරි පිළිතුරු " + correct + "කි. ඉතිරි ඒවා නැවත බලන්න.",
					"bad"
				);
			}
		}

		function showToast(message, kind) {
			var toast = document.getElementById("kid-toast");
			if (!toast) {
				toast = document.createElement("div");
				toast.id = "kid-toast";
				document.body.appendChild(toast);
			}
			toast.className = "";
			toast.textContent = message;
			// reflow so the animation can replay
			void toast.offsetWidth;
			toast.className = "kid-show " + (kind === "good" ? "kid-good" : "kid-bad");
			clearTimeout(showToast.timer);
			showToast.timer = setTimeout(function () {
				toast.className = "";
			}, 3200);
		}

		function celebrate() {
			var old = document.getElementById("kid-stars");
			if (old) old.remove();

			var layer = document.createElement("div");
			layer.id = "kid-stars";
			var marks = ["\u2605", "\u2605", "\u2726", "\u2665", "\u2605"];
			for (var i = 0; i < 14; i++) {
				var star = document.createElement("span");
				star.textContent = marks[i % marks.length];
				star.style.left = 50 + (Math.random() * 16 - 8) + "%";
				star.style.fontSize = 14 + Math.random() * 16 + "px";
				star.style.setProperty("--dx", Math.random() * 240 - 120 + "px");
				star.style.setProperty("--rot", Math.random() * 200 - 100 + "deg");
				star.style.animationDelay = Math.random() * 0.25 + "s";
				layer.appendChild(star);
			}
			document.body.appendChild(layer);
			setTimeout(function () {
				layer.remove();
			}, 1800);
		}
	});
})();
