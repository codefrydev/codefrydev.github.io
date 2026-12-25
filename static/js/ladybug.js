/**
 * The ladybug on the home page: what she does, and where she goes. How she looks and moves her legs and wings is
 * in ladybug-rig.js.
 *
 * She comes out when Beta is clicked, and goes when it is clicked again. The seven from the picture come and go with
 * her: they are in js/crew/, a file of their own that is not fetched before that click.
 *
 * She strolls, stops to look about, cleans her feelers and flies off. She
 * gets hungry and eats the title, sits on the logo and on tool cards, and sleeps in the header when the page is
 * dark. A cursor that comes close makes her play dead or run. One that keeps on makes her angry, and she eats it.
 *
 * Times are in ticks, sixty to a second on every screen. Speeds are in pixels for each tick.
 */
import { createRig, MOUTH, SIZE } from './ladybug-rig.js';

(function () {
    'use strict';

    var bug = document.getElementById('ladybug-container');
    if (!bug) return; // Only run on pages that include the ladybug partial

    var pill = document.getElementById('ladybug-message');
    var particlesHost = document.getElementById('ladybug-particles-host');
    var rig = createRig(bug);

    var TICK_MS = 1000 / 60;
    var MARGIN = 34; // how near the edge of the window she turns
    var NOBODY = -1000; // where the mouse is when it is not on the page

    // The middle of her body. An angle of 0 faces up, and grows clockwise.
    var x = window.innerWidth / 2;
    var y = window.innerHeight / 2;
    var angle = 0;

    var pace = 0; // on foot
    var turn = 0; // on foot, radians a tick
    var stroll = 1.3; // the pace she likes on this walk
    var vx = 0; // in the air
    var vy = 0;
    var spot = { x: 0, y: 0 }; // where this flight ends
    var perch = null; // where the thing she stands on was on the last tick
    var want = {}; // what her body should do on this tick: see tick() in ladybug-rig.js

    var state = 'moving'; // 'moving' | 'stopped' | 'playdead' | 'flying' | 'angry' | 'logo' | 'h1feast' | 'tooltile' | 'hibernate'
    var stateTimer = 0;
    var ambientTime = 0;
    var grooming = false;
    var startled = false; // this flight is an escape
    var playDeadCooldown = 0;
    var angryTicks = 0;

    var logoSub = 'approach'; // 'approach' | 'sit' | 'scratch'
    var logoCooldown = 1200; // ticks before the next visit

    var hibernateSub = 'approach'; // 'approach' | 'sleep'
    var hibernateSleepPillUntil = 0;
    var hibernateSleepSlot = 0;
    var hibernateRelocateCooldown = 0;
    var awake = 0; // ticks she still has on a dark page before bed

    var h1Sub = 'approach'; // 'approach' | 'biting'
    var h1Letter = null; // the letter she is eating
    var h1Bites = 0; // taken out of that letter
    var h1Holes = []; // the masks that show them
    var h1ChewTicks = 0;
    var h1BitesTotal = 0; // letters eaten in this feast
    var h1FeastFrames = 0;
    var h1FeastCooldown = 0;
    var fasting = false;
    var hunger = 0; // grows as she wanders. At 68 she heads for the title.
    var h1RestoreGeneration = 0; // a new feast cancels the last one's pending repair of the title

    var toolSub = 'approach'; // 'approach' | 'sit' | 'play'
    var toolTileEl = null;
    var toolTileCooldown = 1000;
    var toolPlayMotesDone = false;
    var toolJokeIndex = 0;

    var annoyance = 0;
    var isCursorDestroyed = false;
    var mouseX = NOBODY;
    var mouseY = NOBODY;

    var lastScrollX = 0;
    var lastScrollY = 0;

    var toolJokeLines = [
        'Certified click inspector: “{{n}}” gets a gold star. ⭐',
        'Bug-tested: {{n}}. Shipping confidence +7%.',
        'She’s naming her band “{{n}} & The Spots.”',
        'Hot take: {{n}} pairs well with this exact ladybug.',
        'Quality assurance is just a wing-flap for “{{n}}.”',
        'Throwing some hype at “{{n}}” — *yeet!*',
        'She read the label. {{n}} still scares the cursor. OK.',
        'Micro-endorsement: “{{n}} & chill.”'
    ];

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function normalizeAngle(rad) {
        var out = rad;
        while (out > Math.PI) out -= Math.PI * 2;
        while (out < -Math.PI) out += Math.PI * 2;
        return out;
    }

    function isDarkTheme() {
        return document.documentElement.getAttribute('data-theme') === 'dark';
    }

    function isLadybugGateHidden() {
        return bug.classList.contains('ladybug-gate-hidden');
    }

    /** She is about her own business, on her feet. */
    function isIdle() {
        return state === 'moving' || state === 'stopped';
    }

    function onScreen(r) {
        return r.width > 1 && r.height > 0.5 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
    }

    // ---------- Getting about ----------

    /** One step on foot. With a heading she turns to it, slowing down for it; without one she goes as she was going. */
    function walk(goalPace, heading, sharpest) {
        if (typeof heading === 'number') {
            var off = normalizeAngle(heading - angle);
            var most = sharpest || 0.07;
            turn += (clamp(off * 0.14, -most, most) - turn) * 0.3;
            goalPace *= Math.max(0.2, 1 - Math.abs(off) * 0.55);
        }
        pace += (goalPace - pace) * 0.12;
        angle += turn;
        x += Math.sin(angle) * pace;
        y -= Math.cos(angle) * pace;
    }

    function standStill(heading) {
        if (typeof heading !== 'number') turn *= 0.8;
        walk(0, heading);
    }

    /** The heading bent to run along the edge of the window when it would lead out of it, or null if it does not. */
    function alongEdge(heading) {
        var dx = Math.sin(heading);
        var dy = -Math.cos(heading);
        var inX = x < MARGIN ? 1 : x > window.innerWidth - MARGIN ? -1 : 0;
        var inY = y < MARGIN ? 1 : y > window.innerHeight - MARGIN ? -1 : 0;
        var outX = inX && dx * inX < 0.05;
        var outY = inY && dy * inY < 0.05;
        if (!outX && !outY) return null;
        if (outX) dx = inX * (outY ? 1 : 0.15);
        if (outY) dy = inY * (outX ? 1 : 0.15);
        return Math.atan2(dx, -dy);
    }

    /**
     * One step of a flight. Nothing moves until her wings are out. With land, she slows down, comes down, and the
     * answer is true once she stands there.
     */
    function fly(tx, ty, top, land) {
        perch = null;
        want.wings = true;
        want.hurry = startled || state === 'angry';
        if (!rig.ready) {
            standStill();
            vx = vy = 0;
            return false;
        }
        var dx = tx - x;
        var dy = ty - y;
        var d = Math.sqrt(dx * dx + dy * dy) || 0.001;
        want.height = land ? clamp(d / 90, 0, 1) : 1;
        if (land && d < 2.5 && rig.now.height < 0.07) {
            vx = vy = pace = turn = 0;
            startled = false;
            want.wings = false;
            return true;
        }

        var speed = land ? Math.min(top, 0.7 + d * 0.065) : Math.min(top, 5 + d * 0.08);
        speed *= clamp(0.15 + rig.now.height * 2, 0, 1);
        // Beetles do not fly straight: she swings a little to each side of the way
        var weave = Math.sin(ambientTime * 0.085) * 0.32 * clamp(d / 160, 0, 1);
        var gx = (dx * Math.cos(weave) - dy * Math.sin(weave)) / d * speed - vx;
        var gy = (dx * Math.sin(weave) + dy * Math.cos(weave)) / d * speed - vy;
        var push = Math.sqrt(gx * gx + gy * gy);
        var most = state === 'angry' ? 1.5 : startled ? 0.7 : 0.4;
        var share = push > most ? most / push : 1;
        vx += gx * share;
        vy += gy * share;
        x += vx;
        y += vy;
        if (vx * vx + vy * vy > 0.5) {
            angle += clamp(normalizeAngle(Math.atan2(vx, -vy) - angle) * 0.18, -0.16, 0.16);
        }
        pace = turn = 0;
        return false;
    }

    /** Somewhere a fair flight away, not in the direction of what startled her and not under the mouse. */
    function pickFlightSpot(fromX, fromY) {
        var w = window.innerWidth;
        var h = window.innerHeight;
        var ideal = Math.min(460, Math.max(w, h) * 0.45);
        var best = null;
        var bestScore = -Infinity;
        for (var i = 0; i < 16; i++) {
            var px = 60 + Math.random() * Math.max(1, w - 120);
            var py = 110 + Math.random() * Math.max(1, h - 170);
            var dx = px - x;
            var dy = py - y;
            var d = Math.sqrt(dx * dx + dy * dy) || 1;
            var score = -Math.abs(d - ideal);
            if (typeof fromX === 'number') {
                var ax = x - fromX;
                var ay = y - fromY;
                score += 260 * ((dx * ax + dy * ay) / (d * (Math.sqrt(ax * ax + ay * ay) || 1)));
            }
            if (Math.abs(px - mouseX) < 200 && Math.abs(py - mouseY) < 200) score -= 500;
            if (score > bestScore) {
                bestScore = score;
                best = { x: px, y: py };
            }
        }
        return best;
    }

    function takeOff(fromX, fromY) {
        state = 'flying';
        startled = typeof fromX === 'number';
        spot = pickFlightSpot(fromX, fromY);
        bug.classList.remove('ladybug-angry');
    }

    function carryBy(dx, dy) {
        x += dx;
        y += dy;
        rig.carry(dx, dy);
    }

    /** She stands on something that can move. It was at this point a tick ago, and she goes where it goes. */
    function holdOn(px, py) {
        if (perch) carryBy(px - perch.x, py - perch.y);
        perch = { x: px, y: py };
    }

    /** Settles her on a point, facing one way, with her feet where they are. */
    function settle(px, py, heading) {
        standStill(heading);
        x += (px - x) * 0.18;
        y += (py - y) * 0.18;
    }

    // ---------- Header: logo and sleep ----------

    function getLogoAnchor() {
        return document.getElementById('ladybug-logo-anchor');
    }

    function getThemeToggle() {
        return document.getElementById('theme-toggle');
    }

    /** Where she can sleep: the logo, a link in the menu, or the theme button. */
    function getHibernateSleepTargetBySlot(slot) {
        var places = Array.prototype.filter.call(
            document.querySelectorAll('#ladybug-logo-anchor, header.nav-shell nav > ul > li > a, #theme-toggle'),
            function (el) { return onScreen(el.getBoundingClientRect()); }
        );
        // Not the next one along, or she would only shuffle
        return places.length ? places[(slot * 4) % places.length] : null;
    }

    /** The top right corner, so that the words on it can still be read. */
    function hibernatePerchForElement(el) {
        var r = el.getBoundingClientRect();
        return { px: r.right - 5, py: r.top + 5 };
    }

    function setHibernateThemeSnoozeClass(on) {
        var t = getThemeToggle();
        if (!t) return;
        if (on) {
            t.classList.add('ladybug-theme-snoozing');
        } else {
            t.classList.remove('ladybug-theme-snoozing');
        }
    }

    function endHibernateVisit() {
        if (state !== 'hibernate') return;
        hibernateSleepPillUntil = 0;
        hibernateRelocateCooldown = 0;
        state = 'moving';
        hibernateSub = 'approach';
        stateTimer = 100;
        setHibernateThemeSnoozeClass(false);
    }

    function beginHibernateFromTheme() {
        if (state === 'hibernate') return;
        if (!getHibernateSleepTargetBySlot(0)) return;
        if (isCursorDestroyed) return;

        if (state === 'tooltile') endToolTileVisit();
        if (state === 'h1feast') endH1Feast(true);
        if (state === 'logo') endLogoVisit();
        if (state === 'angry') annoyance = 0;
        clearLogoAnchorClasses();

        hibernateSleepPillUntil = 0;
        hibernateSleepSlot = 0;
        hibernateRelocateCooldown = 0;
        awake = 0;

        state = 'hibernate';
        hibernateSub = 'approach';
        stateTimer = 0;
    }

    function clearLogoAnchorClasses() {
        var a = getLogoAnchor();
        if (a) {
            a.classList.remove('ladybug-logo-perched', 'ladybug-logo-imbalance');
        }
    }

    function endLogoVisit() {
        if (state !== 'logo') return;
        state = 'moving';
        logoSub = 'approach';
        stateTimer = 100;
        logoCooldown = 2000 + Math.floor(Math.random() * 900);
        clearLogoAnchorClasses();
    }

    function visitLogo() {
        var a = getLogoAnchor();
        if (!a || !onScreen(a.getBoundingClientRect())) return;
        state = 'logo';
        logoSub = 'approach';
    }

    // ---------- The title ----------

    function getH1BiteTarget() {
        return document.getElementById('ladybug-h1-bite-target');
    }

    function initH1BiteTarget() {
        var h1 = getH1BiteTarget();
        if (!h1 || h1.getAttribute('data-ladybug-wrapped')) return;
        h1.setAttribute('data-ladybug-title-backup', h1.innerHTML);
        var out = document.createDocumentFragment();
        var i;
        for (i = 0; i < h1.childNodes.length; i++) {
            var n = h1.childNodes[i];
            if (n.nodeType === 3) {
                var t = n.textContent;
                for (var j = 0; j < t.length; j++) {
                    var c = t[j];
                    if (c === '\n') continue;
                    if (c === ' ') {
                        out.appendChild(document.createTextNode(' '));
                        continue;
                    }
                    var sp = document.createElement('span');
                    sp.className = 'ladybug-h1-char';
                    sp.textContent = c;
                    out.appendChild(sp);
                }
            } else if (n.nodeType === 1 && (n.id === 'hero-title' || (n.tagName === 'SPAN' && n.classList.contains('hero-slide-title')))) {
                var slideEl = n.cloneNode(false);
                if (n.id) slideEl.id = n.id;
                if (n.className) slideEl.className = n.className;
                // From hero-carousel.js
                if (window.cfdTitleLetters) window.cfdTitleLetters(slideEl, n.textContent); else slideEl.textContent = n.textContent;
                out.appendChild(slideEl);
            } else if (n.nodeType === 1 && n.tagName === 'SUP') {
                var hasReveal = n.querySelector && n.querySelector('#ladybug-reveal-alpha, #ladybug-reveal-beta');
                if (hasReveal) {
                    var spEl2 = n.cloneNode(false);
                    if (n.getAttribute('style')) spEl2.setAttribute('style', n.getAttribute('style'));
                    if (n.className) spEl2.className = n.className;
                    for (var ci = 0; ci < n.childNodes.length; ci++) {
                        spEl2.appendChild(n.childNodes[ci].cloneNode(true));
                    }
                    out.appendChild(spEl2);
                } else {
                    var spEl = n.cloneNode(false);
                    if (n.getAttribute('style')) spEl.setAttribute('style', n.getAttribute('style'));
                    var st = n.textContent;
                    for (var k = 0; k < st.length; k++) {
                        var c2 = st[k];
                        if (c2 === ' ') {
                            spEl.appendChild(document.createTextNode(' '));
                            continue;
                        }
                        var s2 = document.createElement('span');
                        s2.className = 'ladybug-h1-char ladybug-h1-char-sup';
                        s2.textContent = c2;
                        spEl.appendChild(s2);
                    }
                    out.appendChild(spEl);
                }
            }
        }
        h1.innerHTML = '';
        h1.appendChild(out);
        h1.setAttribute('data-ladybug-wrapped', '1');
        document.dispatchEvent(new CustomEvent('cfd:hero-title-dom-replaced'));
    }

    function restoreH1AndRewrap() {
        var h1 = getH1BiteTarget();
        if (!h1) return;
        var backup = h1.getAttribute('data-ladybug-title-backup');
        if (backup) {
            h1.innerHTML = backup;
        }
        h1.removeAttribute('data-ladybug-wrapped');
        h1.removeAttribute('data-ladybug-title-restore-pending');
        initH1BiteTarget();
    }

    function endH1Feast(immediateRestore) {
        if (state !== 'h1feast') return;
        h1BitesTotal = 0;
        h1FeastFrames = 0;
        h1Letter = null;
        h1Sub = 'approach';
        state = 'stopped';
        grooming = !immediateRestore; // she cleans up after a meal
        stateTimer = 120;
        h1FeastCooldown = 3200;
        hunger = 0;
        h1RestoreGeneration += 1;
        var gen = h1RestoreGeneration;
        if (immediateRestore) {
            restoreH1AndRewrap();
        } else {
            setTimeout(function () {
                if (gen === h1RestoreGeneration) {
                    restoreH1AndRewrap();
                }
            }, 4000);
        }
    }

    function getUneatenH1Chars() {
        var h1 = getH1BiteTarget();
        if (!h1) return [];
        return h1.querySelectorAll('.ladybug-h1-char:not(.ladybug-h1-char-eaten)');
    }

    /** The letter that takes the least walking and turning from where she stands. */
    function pickLetter() {
        var letters = getUneatenH1Chars();
        var best = null;
        var least = Infinity;
        for (var i = 0; i < letters.length; i++) {
            var r = letters[i].getBoundingClientRect();
            if (!onScreen(r)) continue;
            var dx = r.left + r.width / 2 - x;
            var dy = r.top + r.height / 2 - y;
            var d = Math.sqrt(dx * dx + dy * dy);
            var cost = Math.abs(d - MOUTH) + 16 * Math.abs(normalizeAngle(Math.atan2(dx, -dy) - angle));
            if (cost < least) {
                least = cost;
                best = letters[i];
            }
        }
        return best;
    }

    /** Takes a piece out of the letter where her mouth is. */
    function biteLetter(letter, r, mx, my) {
        var size = clamp(r.height * 0.19, 4, 13);
        for (var i = 0; i < 2; i++) {
            var hx = mx - r.left + (Math.random() - 0.5) * size;
            var hy = my - r.top + (Math.random() - 0.5) * size;
            h1Holes.push('radial-gradient(circle ' + (size * (1 - i * 0.3)).toFixed(1) + 'px at ' + hx.toFixed(1) + 'px ' + hy.toFixed(1) + 'px, transparent 94%, #000)');
        }
        letter.style.webkitMaskImage = letter.style.maskImage = h1Holes.join(',');
        letter.style.webkitMaskComposite = 'source-in';
        letter.style.maskComposite = 'intersect';
        spawnLeafBiteCrumbs(mx, my);
    }

    var BITE_PLACES = [[0.5, 0.36], [0.36, 0.6], [0.66, 0.68]];

    function feast() {
        h1FeastFrames++;
        var h1El = getH1BiteTarget();
        var rH1 = h1El ? h1El.getBoundingClientRect() : null;
        if (!rH1 || rH1.width < 4 || !onScreen(rH1)) {
            endH1Feast(false);
            takeOff();
            return;
        }

        if (!h1Letter || !h1Letter.isConnected || h1Letter.classList.contains('ladybug-h1-char-eaten')) {
            h1Letter = pickLetter();
            h1Bites = 0;
            h1Holes = [];
            h1ChewTicks = 0;
            if (!h1Letter) {
                standStill();
                if (!getUneatenH1Chars().length) endH1Feast(false);
                return;
            }
        }

        var r = h1Letter.getBoundingClientRect();
        var ax = r.left + r.width * BITE_PLACES[h1Bites][0];
        var ay = r.top + r.height * BITE_PLACES[h1Bites][1];
        var dx = ax - x;
        var dy = ay - y;
        var d = Math.sqrt(dx * dx + dy * dy);

        if (h1Sub === 'approach') {
            if (d < 170 && !want.wings && rig.now.height === 0 && !rig.ready) {
                h1Sub = 'biting';
            } else if (fly(ax, ay + MOUTH, 5.4, true)) {
                h1Sub = 'biting';
            } else {
                return;
            }
        }

        holdOn(rH1.left, rH1.top);
        var heading = Math.atan2(dx, -dy);
        var gap = d - MOUTH;
        if (Math.abs(gap) > 3 || Math.abs(normalizeAngle(heading - angle)) > 0.14) {
            walk(clamp(gap * 0.12, -0.8, 1.7), heading, 0.085);
            return;
        }

        standStill(heading);
        want.chew = true;
        h1ChewTicks++;
        if (h1ChewTicks < 12) return;
        h1ChewTicks = 0;
        biteLetter(h1Letter, r, x + Math.sin(angle) * MOUTH, y - Math.cos(angle) * MOUTH);
        h1Bites++;
        if (h1Bites < BITE_PLACES.length) return;

        h1Letter.classList.add('ladybug-h1-char-eaten');
        h1Letter = null;
        h1BitesTotal++;
        hunger = Math.max(0, hunger - 5);
        if (hunger < 5 || h1FeastFrames > 900 || h1BitesTotal > 48) {
            endH1Feast(false);
        }
    }

    function spawnLeafBiteCrumbs(cx, cy) {
        if (!particlesHost) return;
        var m = 8;
        for (var i = 0; i < m; i++) {
            var a = Math.random() * Math.PI * 2;
            var d = 12 + Math.random() * 32;
            var p = document.createElement('span');
            p.className = 'ladybug-chomp-particle';
            p.style.width = (2 + Math.random() * 3) + 'px';
            p.style.height = p.style.width;
            p.style.left = cx + 'px';
            p.style.top = cy + 'px';
            p.style.setProperty('--lb-tx', (Math.cos(a) * d) + 'px');
            p.style.setProperty('--lb-ty', (Math.sin(a) * d) + 'px');
            p.style.background = chompColors[i % chompColors.length];
            p.style.animationDuration = (0.4 + Math.random() * 0.15) + 's';
            particlesHost.appendChild(p);
            (function (el) {
                setTimeout(function () { if (el.parentNode) el.remove(); }, 700);
            })(p);
        }
    }

    // ---------- Tool cards ----------

    function getToolName(el) {
        return (el && el.getAttribute('data-cfd-tool')) || 'this tool';
    }

    function pickRandomToolButton() {
        var nodes = document.querySelectorAll('main.home-sections [data-cfd-tool]');
        var list = [];
        var i;
        for (i = 0; i < nodes.length; i++) {
            var r = nodes[i].getBoundingClientRect();
            if (r.width > 24 && r.height > 24 && r.top > 90 && r.bottom < window.innerHeight) {
                list.push(nodes[i]);
            }
        }
        if (list.length === 0) return null;
        return list[Math.floor(Math.random() * list.length)];
    }

    function spawnToolTextMotes(cx, cy) {
        if (!particlesHost) return;
        var words = ['nice!', 'haha', 'click!', '+1', 'ok??', 'yeet', 'hehe', 'wow', 'A+', 'beep', 'lfg'];
        var k;
        for (k = 0; k < 6; k++) {
            var w = document.createElement('div');
            w.className = 'ladybug-tool-mote';
            w.textContent = words[Math.floor(Math.random() * words.length)];
            w.style.left = (cx + (Math.random() - 0.5) * 36) + 'px';
            w.style.top = (cy + (Math.random() - 0.5) * 18) + 'px';
            w.style.setProperty('--lb-tmx', (Math.random() * 44 - 22) + 'px');
            w.style.setProperty('--lb-tmy', (-45 - Math.random() * 35) + 'px');
            w.style.animationDelay = (k * 0.06) + 's';
            particlesHost.appendChild(w);
            (function (el) {
                setTimeout(function () { if (el.parentNode) el.remove(); }, 1200);
            })(w);
        }
    }

    function visitTool() {
        var tile = pickRandomToolButton();
        if (!tile) return;
        toolTileEl = tile;
        state = 'tooltile';
        toolSub = 'approach';
    }

    function endToolTileVisit() {
        if (toolTileEl) {
            toolTileEl.classList.remove('ladybug-sat-tile', 'ladybug-tile-boogie');
        }
        toolTileEl = null;
        toolSub = 'approach';
        toolPlayMotesDone = false;
        if (state === 'tooltile') {
            state = 'moving';
            stateTimer = 100;
        }
        toolTileCooldown = 2000 + Math.floor(Math.random() * 1000);
    }

    var chompColors = ['#dc2626', '#991b1b', '#1e293b', '#0f172a', '#f87171', '#cbd5e1'];

    function spawnEatParticles(cx, cy) {
        if (!particlesHost) return;
        var i;
        var angle;
        var dist;
        var tx;
        var ty;
        var p;

        for (i = 0; i < 22; i++) {
            angle = Math.random() * Math.PI * 2;
            dist = 35 + Math.random() * 100;
            tx = Math.cos(angle) * dist;
            ty = Math.sin(angle) * dist;
            p = document.createElement('span');
            p.className = 'ladybug-chomp-particle' + (Math.random() > 0.55 ? ' ladybug-chomp-crumb' : '');
            p.style.left = cx + 'px';
            p.style.top = cy + 'px';
            p.style.setProperty('--lb-tx', tx + 'px');
            p.style.setProperty('--lb-ty', ty + 'px');
            p.style.animationDelay = (i * 0.015) + 's';
            p.style.background = chompColors[i % chompColors.length];
            particlesHost.appendChild(p);
            (function (el) {
                setTimeout(function () {
                    if (el.parentNode) el.parentNode.removeChild(el);
                }, 900);
            })(p);
        }

        for (i = 0; i < 10; i++) {
            angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.35;
            dist = 55 + Math.random() * 45;
            tx = Math.cos(angle) * dist;
            ty = Math.sin(angle) * dist;
            p = document.createElement('span');
            p.className = 'ladybug-chomp-particle';
            p.style.left = cx + 'px';
            p.style.top = cy + 'px';
            p.style.setProperty('--lb-tx', tx + 'px');
            p.style.setProperty('--lb-ty', ty + 'px');
            p.style.width = (3 + Math.random() * 3) + 'px';
            p.style.height = p.style.width;
            p.style.background = '#fef2f2';
            p.style.boxShadow = '0 0 4px rgba(220, 38, 38, 0.6)';
            p.style.animationDuration = (0.55 + Math.random() * 0.2) + 's';
            particlesHost.appendChild(p);
            (function (el) {
                setTimeout(function () {
                    if (el.parentNode) el.parentNode.removeChild(el);
                }, 900);
            })(p);
        }

        var ring = document.createElement('div');
        ring.className = 'ladybug-chomp-shock';
        ring.style.left = cx + 'px';
        ring.style.top = cy + 'px';
        particlesHost.appendChild(ring);
        setTimeout(function () {
            if (ring.parentNode) ring.parentNode.removeChild(ring);
        }, 500);
    }

    // ---------- Message pill helpers ----------

    var currentMessage = '';

    function showMessage(msg, type) {
        if (currentMessage === msg) return;
        currentMessage = msg;
        pill.textContent = msg;
        pill.classList.remove('is-warning', 'is-danger');
        if (type === 'danger')  pill.classList.add('is-danger');
        if (type === 'warning') pill.classList.add('is-warning');
        pill.classList.add('is-visible');
    }

    function hideMessage() {
        if (currentMessage === '') return;
        currentMessage = '';
        pill.classList.remove('is-visible', 'is-warning', 'is-danger');
    }


    function updateMessage(isScared) {
        if (fasting) {
            hideMessage(); // nobody talks during the film
        } else if (isCursorDestroyed) {
            showMessage('Cursor eaten! Recovering... 🪲', 'danger');
        } else if (state === 'angry') {
            showMessage("IT'S ANGRY! RUN! 😡", 'danger');
        } else if (state === 'hibernate' && hibernateSub === 'sleep' && ambientTime < hibernateSleepPillUntil) {
            showMessage('Zzz… 🌙', 'normal');
        } else if (state === 'playdead') {
            showMessage('Playing dead... 🤫', 'warning');
        } else if (annoyance > 100) {
            showMessage('It\'s getting very annoyed... 😠', 'warning');
        } else if (annoyance > 40) {
            showMessage('You\'re bothering it...', 'warning');
        } else if (isScared) {
            showMessage('You scared it! 💨', 'warning');
        } else if (state === 'flying') {
            showMessage('Taking flight! 🪽', 'normal');
        } else if (state === 'tooltile' && toolTileEl) {
            var toolName = getToolName(toolTileEl);
            if (toolSub === 'approach') {
                showMessage('Diving toward a tool card... 🛬', 'normal');
            } else if (toolSub === 'play') {
                showMessage('Word confetti @ ' + toolName + ' — *yeet* 🎊', 'normal');
            } else {
                showMessage(toolJokeLines[toolJokeIndex].split('{{n}}').join(toolName), 'normal');
            }
        } else if (state === 'h1feast') {
            if (h1Sub === 'biting') {
                showMessage('Chomp! Hungry for letters... 🌿', 'warning');
            } else {
                showMessage('So hungry... heading for the title! 🥬', 'warning');
            }
        } else if (hunger > 38 && isIdle()) {
            showMessage('Getting hungry...', 'warning');
        } else {
            hideMessage();
        }
    }

    // ---------- Mouse, clicks, scrolling and theme ----------

    window.addEventListener('mousemove', function (e) {
        if (isLadybugGateHidden()) return;
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    document.addEventListener('mouseleave', function () {
        if (isLadybugGateHidden()) return;
        mouseX = NOBODY;
        mouseY = NOBODY;
    });

    window.addEventListener('click', function (e) {
        if (isLadybugGateHidden()) return;
        if (e.target && e.target.closest && e.target.closest('#ladybug-reveal-alpha, #ladybug-reveal-beta, [data-search-open], #search-palette, .search-palette')) return;
        if (state === 'h1feast') endH1Feast(true);
        if (state === 'tooltile') endToolTileVisit();
        if (state === 'logo') endLogoVisit();
        if (state === 'hibernate') {
            if (!isDarkTheme()) {
                var onThemeToggle = e.target && e.target.closest && e.target.closest('#theme-toggle');
                if (!onThemeToggle) {
                    endHibernateVisit();
                }
            }
            return;
        }
        if (state === 'angry') return;
        takeOff(e.clientX || mouseX, e.clientY || mouseY);
    });

    /** On her feet she is part of the page, and moves with it. */
    function onScrollDrag() {
        if (isLadybugGateHidden()) return;
        var cx = window.scrollX || window.pageXOffset || 0;
        var cy = window.scrollY || window.pageYOffset || 0;
        var deltaX = cx - lastScrollX;
        var deltaY = cy - lastScrollY;
        lastScrollX = cx;
        lastScrollY = cy;
        if (deltaX === 0 && deltaY === 0) return;

        // Where she sits on something, holdOn() takes her along. In the air the page moves without her.
        if (isIdle() || state === 'playdead') {
            carryBy(-deltaX, -deltaY);
            var half = SIZE / 2;
            if (x > half && x < window.innerWidth - half && y > half && y < window.innerHeight - half) return;
            // Carried off the screen: she flies back
            takeOff(x, y + deltaY);
        } else if (state !== 'flying') {
            return;
        }

        if (!isCursorDestroyed) {
            annoyance += (Math.abs(deltaX) + Math.abs(deltaY)) * 0.04;
            if (annoyance > 150) getAngry();
        }
    }

    window.addEventListener('scroll', onScrollDrag, { passive: true });

    window.addEventListener('resize', function () {
        spot.x = clamp(spot.x, 30, window.innerWidth - 30);
        spot.y = clamp(spot.y, 30, window.innerHeight - 30);
    });

    if (typeof MutationObserver !== 'undefined') {
        (new MutationObserver(function () {
            if (isLadybugGateHidden()) return;
            var t = document.documentElement.getAttribute('data-theme');
            if (t === 'dark') {
                beginHibernateFromTheme();
            } else {
                if (state === 'hibernate') {
                    endHibernateVisit();
                }
            }
        })).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    // ---------- The seven from the picture ----------

    /** What they know of her: where she is, while she is up, and how to make her fly off. */
    window.cfdLadybug = {
        at: function () {
            return isLadybugGateHidden() || state === 'hibernate' ? null : { x: x, y: y };
        },
        startle: function (fromX, fromY, far) {
            var dx = x - fromX;
            var dy = y - fromY;
            if (!isLadybugGateHidden() && isIdle() && Math.sqrt(dx * dx + dy * dy) < far) takeOff(fromX, fromY);
        },
        /** The film needs the letters of the title: she does not eat them while it is on. */
        fast: function (on) {
            fasting = on;
            var h1 = getH1BiteTarget();
            if (!on || !h1) return;
            if (state === 'h1feast') endH1Feast(true);
            else if (h1.querySelector('.ladybug-h1-char-eaten')) {
                h1RestoreGeneration += 1;
                restoreH1AndRewrap();
            }
        }
    };

    var crewAsked = false;

    function callCrew() {
        if (window.cfdCrew) {
            window.cfdCrew.come();
            return;
        }
        var src = bug.getAttribute('data-crew');
        if (!src || crewAsked) return;
        crewAsked = true;
        var s = document.createElement('script');
        s.src = src;
        s.onload = function () {
            // She may have been sent home in the meantime
            if (window.cfdCrew && !isLadybugGateHidden()) window.cfdCrew.come();
        };
        s.onerror = function () {
            crewAsked = false; // the next click tries again
            s.remove();
        };
        document.body.appendChild(s);
    }

    // ---------- One tick ----------

    function getAngry() {
        state = 'angry';
        angryTicks = 0;
        bug.classList.add('ladybug-angry');
    }

    function calmDown() {
        annoyance = 0;
        takeOff();
    }

    function attack(distanceToMouse) {
        angryTicks++;
        if (mouseX === NOBODY) {
            // Nobody to chase, as on a phone: she storms about, and gets over it
            if (angryTicks > 170) return calmDown();
            fly(
                window.innerWidth * (0.5 + Math.cos(ambientTime * 0.07) * 0.32),
                window.innerHeight * (0.5 + Math.sin(ambientTime * 0.11) * 0.26),
                11, false
            );
            return;
        }
        if (angryTicks > 720) return calmDown();
        fly(mouseX, mouseY, 12, false);
        if (distanceToMouse > 25 || isCursorDestroyed) return;

        spawnEatParticles(mouseX, mouseY);
        isCursorDestroyed = true;
        document.body.classList.add('ladybug-no-cursor');
        calmDown();
        setTimeout(function () {
            isCursorDestroyed = false;
            document.body.classList.remove('ladybug-no-cursor');
            mouseX = NOBODY;
            mouseY = NOBODY;
        }, 5000);
    }

    /** Away from the mouse, along the edges, and into the air from a corner. */
    function flee(dxMouse, dyMouse) {
        state = 'moving';
        stateTimer = 50;
        want.hurry = true;
        var away = Math.atan2(dxMouse, -dyMouse);
        var edge = alongEdge(away);
        if (edge !== null && Math.cos(edge - away) < 0.1) {
            takeOff(mouseX, mouseY);
            return;
        }
        walk(4, edge === null ? away : edge, 0.15);
    }

    function wander() {
        stateTimer--;
        if (state === 'stopped') {
            standStill();
            want.groom = grooming && rig.now.length < 0.1 && stateTimer > 18;
            if (stateTimer > 0) return;
            grooming = false;
            state = 'moving';
            stateTimer = 90 + Math.floor(Math.random() * 230);
            stroll = 0.8 + Math.random() * 0.9;
            if (logoCooldown <= 0 && Math.random() < 0.07) visitLogo();
            else if (toolTileCooldown <= 0 && hunger < 50 && Math.random() < 0.055) visitTool();
            return;
        }

        var edge = alongEdge(angle);
        if (edge !== null) {
            walk(stroll, edge, 0.055);
        } else {
            // Long, loose curves, and a liking for the way up
            turn += (Math.random() - 0.5) * 0.008 - turn * 0.025 - Math.sin(angle) * 0.0003;
            walk(stroll * (0.85 + Math.sin(ambientTime * 0.031) * 0.25));
        }

        if (stateTimer <= 0) {
            // From a high point a ladybird would sooner fly than walk back down
            if (Math.random() < (y < 120 ? 0.6 : 0.15)) {
                takeOff();
            } else {
                state = 'stopped';
                grooming = Math.random() < 0.4;
                stateTimer = (grooming ? 130 : 35) + Math.floor(Math.random() * 70);
            }
        } else if (logoCooldown <= 0 && Math.random() < 0.00022) {
            visitLogo();
        } else if (toolTileCooldown <= 0 && hunger < 52 && Math.random() < 0.00028) {
            visitTool();
        }
    }

    function sitOnLogo() {
        var anchor = getLogoAnchor();
        var r = anchor ? anchor.getBoundingClientRect() : null;
        if (!r || r.width < 8) {
            endLogoVisit();
            return;
        }
        var px = r.left + r.width * 0.5;
        var py = r.top + SIZE * 0.3;

        if (logoSub === 'approach') {
            if (!fly(px, py, 5.4, true)) return;
            logoSub = 'sit';
            stateTimer = 130 + Math.floor(Math.random() * 90);
            anchor.classList.add('ladybug-logo-perched');
            return;
        }

        holdOn(px, py);
        stateTimer--;
        if (logoSub === 'sit') {
            settle(px, py, Math.PI);
            if (stateTimer > 0) return;
            if (Math.random() < 0.5) {
                logoSub = 'scratch';
                stateTimer = 110 + Math.floor(Math.random() * 100);
                anchor.classList.remove('ladybug-logo-perched');
                anchor.classList.add('ladybug-logo-imbalance');
            } else {
                endLogoVisit();
            }
        } else {
            // Beating her wings while she holds on
            want.wings = true;
            settle(px + Math.sin(ambientTime * 0.3) * 3, py, Math.PI + Math.sin(ambientTime * 0.21) * 0.35);
            if (stateTimer <= 0) endLogoVisit();
        }
    }

    function sitOnTool() {
        var r = toolTileEl && toolTileEl.isConnected ? toolTileEl.getBoundingClientRect() : null;
        if (!r || r.width < 6 || !onScreen(r)) {
            endToolTileVisit();
            if (r) takeOff();
            return;
        }
        var px = r.left + r.width * 0.5;
        var py = r.top + SIZE * 0.39;

        if (toolSub === 'approach') {
            if (!fly(px, py, 5.2, true)) return;
            toolSub = 'sit';
            stateTimer = 110 + Math.floor(Math.random() * 55);
            toolPlayMotesDone = false;
            toolJokeIndex = Math.floor(Math.random() * toolJokeLines.length);
            toolTileEl.classList.add('ladybug-sat-tile');
            return;
        }

        holdOn(px, py);
        stateTimer--;
        if (toolSub === 'sit') {
            settle(px, py, Math.PI);
            if (stateTimer <= 0) {
                toolSub = 'play';
                stateTimer = 78 + Math.floor(Math.random() * 50);
            }
        } else {
            if (!toolPlayMotesDone) {
                toolPlayMotesDone = true;
                spawnToolTextMotes(x, y - SIZE * 0.15);
            }
            want.wings = true;
            toolTileEl.classList.add('ladybug-tile-boogie');
            settle(px + Math.sin(ambientTime * 0.4) * 2.4, py, Math.PI + Math.sin(ambientTime * 0.27) * 0.24);
            if (stateTimer <= 0) endToolTileVisit();
        }
    }

    function hibernate(distanceToMouse) {
        if (hibernateRelocateCooldown > 0) hibernateRelocateCooldown--;
        if (!isDarkTheme()) {
            endHibernateVisit();
            return;
        }
        if (hibernateSub === 'sleep' && distanceToMouse < 76 && hibernateRelocateCooldown <= 0) {
            hibernateSleepSlot++;
            hibernateSub = 'approach';
            hibernateRelocateCooldown = 52;
            setHibernateThemeSnoozeClass(false);
        }
        var bed = getHibernateSleepTargetBySlot(hibernateSleepSlot);
        if (!bed) {
            endHibernateVisit();
            return;
        }
        var at = hibernatePerchForElement(bed);

        if (hibernateSub === 'approach') {
            if (!fly(at.px, at.py, 5.4, true)) return;
            hibernateSub = 'sleep';
            hibernateSleepPillUntil = ambientTime + 150;
            setHibernateThemeSnoozeClass(bed === getThemeToggle());
            return;
        }
        if (perch && Math.abs(at.px - perch.x) + Math.abs(at.py - perch.y) > 60) {
            // The header has changed under her
            hibernateSub = 'approach';
            return;
        }
        holdOn(at.px, at.py);
        settle(at.px, at.py, -0.6);
        // First the wings are packed away, then the legs and feelers
        want.tuck = rig.now.length < 0.05 ? 0.85 : 0;
    }

    function tick() {
        ambientTime++;
        want = {};
        if (logoCooldown > 0) logoCooldown--;
        if (toolTileCooldown > 0) toolTileCooldown--;
        if (h1FeastCooldown > 0) h1FeastCooldown--;
        if (playDeadCooldown > 0) playDeadCooldown--;

        var dxMouse = x - mouseX;
        var dyMouse = y - mouseY;
        var distanceToMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        var busy = state === 'logo' || state === 'h1feast' || state === 'tooltile' || state === 'hibernate';

        if (!isCursorDestroyed && state !== 'angry' && !busy) {
            if (distanceToMouse < 150) {
                annoyance += state === 'playdead' ? 0.4 : 1.5;
            } else if (annoyance > 0) {
                annoyance -= 0.5;
            }
            if (annoyance > 150) getAngry();
        }

        if (state === 'h1feast' && distanceToMouse < 75) endH1Feast(true);
        if (state === 'logo' && distanceToMouse < 80) endLogoVisit();
        if (state === 'tooltile' && distanceToMouse < 72) endToolTileVisit();

        var isScared = isIdle() && distanceToMouse < 120 && !isCursorDestroyed;

        if (isIdle() || state === 'flying') {
            hunger = Math.min(100, hunger + 0.014);
        }
        if (isIdle() && !isScared && !fasting && hunger >= 68 && h1FeastCooldown <= 0) {
            var h1 = getH1BiteTarget();
            if (h1 && onScreen(h1.getBoundingClientRect())) {
                initH1BiteTarget();
                if (getUneatenH1Chars().length > 0) {
                    state = 'h1feast';
                    h1Sub = 'approach';
                    h1Letter = null;
                    h1FeastFrames = 0;
                    perch = null;
                } else {
                    restoreH1AndRewrap();
                    hunger = 0;
                }
            }
        }
        if (isDarkTheme() && isIdle() && !isScared) {
            if (awake > 0) awake--;
            else beginHibernateFromTheme();
        }

        updateMessage(isScared);

        if (isIdle()) perch = null;
        if (state === 'h1feast') {
            feast();
        } else if (state === 'tooltile') {
            sitOnTool();
        } else if (state === 'logo') {
            sitOnLogo();
        } else if (state === 'hibernate') {
            hibernate(distanceToMouse);
        } else if (state === 'angry') {
            attack(distanceToMouse);
        } else if (state === 'playdead') {
            standStill();
            want.tuck = 1;
            want.hurry = true;
            stateTimer--;
            if (stateTimer <= 0) {
                state = 'moving';
                stateTimer = 60;
            }
        } else if (state === 'flying') {
            if (fly(spot.x, spot.y, startled ? 9 : 6.5, true)) {
                state = 'stopped';
                stateTimer = 90 + Math.floor(Math.random() * 60);
            }
        } else if (isScared && distanceToMouse < 48 && playDeadCooldown <= 0 && rig.now.cases < 0.05) {
            state = 'playdead';
            stateTimer = 75;
            playDeadCooldown = 1200;
        } else if (isScared) {
            flee(dxMouse, dyMouse);
        } else {
            wander();
        }

        if (isIdle()) {
            x = clamp(x, SIZE * 0.4, window.innerWidth - SIZE * 0.4);
            y = clamp(y, SIZE * 0.4, window.innerHeight - SIZE * 0.4);
        }

        bug.classList.toggle('ladybug-angry', state === 'angry');
        bug.classList.toggle('ladybug-sleeping', state === 'hibernate' && hibernateSub === 'sleep');
        rig.tick(x, y, angle, want);
    }

    // ---------- The clock ----------

    var running = false;
    var lastFrame = 0;
    var owed = 0; // ticks not yet played

    function frame(at) {
        if (isLadybugGateHidden() && !teasing) {
            running = false;
            return;
        }
        // After a pause, such as a hidden tab, she goes on from where she was
        owed = Math.min(owed + (at - lastFrame) / TICK_MS, 5);
        lastFrame = at;
        while (owed >= 1) {
            if (teasing) teaserTick();
            else tick();
            owed--;
        }
        rig.draw(owed);
        requestAnimationFrame(frame);
    }

    function run() {
        if (running) return;
        running = true;
        requestAnimationFrame(function (at) {
            lastFrame = at;
            frame(at);
        });
    }

    // ---------- Reveal gate (home: hidden until “Beta” is clicked) ----------

    var BETA_TEASER_INTERVAL_MS = 120000; /* 2 minutes between peeks */
    var BETA_TEASER_VISIBLE_MS = 1500;
    var betaTeaserIntervalTimer = null;
    var betaTeaserHideTimer = null;
    var teasing = false;

    function getBetaRevealButton() {
        return document.getElementById('ladybug-reveal-beta');
    }

    /** Beside the Beta tag, where she peeks out and where she starts. */
    function goToBetaTag() {
        var betaBtn = getBetaRevealButton();
        var r = betaBtn ? betaBtn.getBoundingClientRect() : null;
        if (!r || r.width < 2 || r.height < 2) return false;
        x = clamp(r.right + SIZE * 0.1, SIZE / 2, window.innerWidth - SIZE / 2);
        y = clamp(r.top + SIZE * 0.4, SIZE / 2, window.innerHeight - SIZE / 2);
        angle = Math.PI * 0.75;
        rig.place(x, y, angle);
        return true;
    }

    /** A look round, and a flutter of the wings. */
    function teaserTick() {
        ambientTime++;
        rig.tick(x, y, angle + Math.sin(ambientTime * 0.12) * 0.12, { wings: true, hurry: true });
    }

    function stopBetaTeaserLoop() {
        if (betaTeaserIntervalTimer) {
            clearInterval(betaTeaserIntervalTimer);
            betaTeaserIntervalTimer = null;
        }
    }

    function endBetaTeaser() {
        if (betaTeaserHideTimer) clearTimeout(betaTeaserHideTimer);
        betaTeaserHideTimer = null;
        teasing = false;
        bug.classList.remove('ladybug-gate-teaser');
        var betaBtn = getBetaRevealButton();
        if (betaBtn) {
            betaBtn.classList.remove('site-beta-tag--teaser-hint');
        }
    }

    function runBetaTeaser() {
        if (!isLadybugGateHidden() || teasing) return;
        if (!goToBetaTag()) return;
        teasing = true;
        bug.classList.add('ladybug-gate-teaser');
        getBetaRevealButton().classList.add('site-beta-tag--teaser-hint');
        run();
        betaTeaserHideTimer = setTimeout(endBetaTeaser, BETA_TEASER_VISIBLE_MS);
    }

    function startBetaTeaserLoop() {
        if (!getBetaRevealButton()) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        stopBetaTeaserLoop();

        betaTeaserIntervalTimer = setInterval(function () {
            if (!isLadybugGateHidden()) {
                stopBetaTeaserLoop();
                return;
            }
            runBetaTeaser();
        }, BETA_TEASER_INTERVAL_MS);
    }

    function revealLadybugEasterEgg() {
        if (!isLadybugGateHidden()) return;
        stopBetaTeaserLoop();
        endBetaTeaser();
        [bug, particlesHost, pill].forEach(function (el) {
            if (el) el.classList.remove('ladybug-gate-hidden');
        });
        document.querySelectorAll('#ladybug-reveal-alpha, #ladybug-reveal-beta').forEach(function (btn) {
            btn.setAttribute('aria-pressed', 'true');
        });

        // She comes out of the tag, and flies off to have a look at the page
        if (!goToBetaTag()) rig.place(x, y, angle);
        lastScrollX = window.scrollX || window.pageXOffset || 0;
        lastScrollY = window.scrollY || window.pageYOffset || 0;
        takeOff();
        awake = 1500; // on a dark page she is up for a while before she sleeps
        run();
        callCrew();
    }

    function sendLadybugHome() {
        if (state === 'h1feast') endH1Feast(true);
        if (state === 'tooltile') endToolTileVisit();
        if (state === 'logo') endLogoVisit();
        if (state === 'hibernate') endHibernateVisit();
        annoyance = 0;
        hideMessage();
        [bug, particlesHost, pill].forEach(function (el) {
            if (el) el.classList.add('ladybug-gate-hidden');
        });
        document.querySelectorAll('#ladybug-reveal-alpha, #ladybug-reveal-beta').forEach(function (btn) {
            btn.setAttribute('aria-pressed', 'false');
        });
        if (window.cfdCrew) window.cfdCrew.go();
    }

    function bindLadybugRevealControl() {
        document.querySelectorAll('#ladybug-reveal-alpha, #ladybug-reveal-beta').forEach(function (revealBtn) {
            revealBtn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (isLadybugGateHidden()) revealLadybugEasterEgg();
                else sendLadybugHome();
            });
        });
    }

    // ---------- Boot ----------

    [bug, particlesHost, pill].forEach(function (el) {
        if (el) el.hidden = false;
    });
    initH1BiteTarget();
    bindLadybugRevealControl();
    startBetaTeaserLoop();
    // The click that loaded this file may have been on Beta itself (layouts/index.html)
    if (window.cfdLadybugAsked) revealLadybugEasterEgg();
}());
