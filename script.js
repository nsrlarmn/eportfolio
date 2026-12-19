/* =========================================================
   e-Portfolio scripts
   Each part is small and has its own comment, so you can read
   (or remove) one feature at a time.

   1. Intro screen
   2. Mobile menu
   3. Active link in the nav and the A to H rail
   4. Nav colour on light sections
   5. Reveal-on-scroll animations
   6. Counting numbers in the stats cards
   7. Tabs (careers and portfolio)
   8. Gallery lightbox
   9. Placeholder box for missing images
   10. Table labels for phone layout
   11. Animated topographic background
   ========================================================= */

// true when the visitor turned off animations in their device settings
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


/* ---------- 1. INTRO SCREEN ---------- */
const intro = document.getElementById("intro");
let introClosed = false;

function closeIntro() {
    if (introClosed) return;
    introClosed = true;
    intro.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
    document.body.classList.add("is-ready");     // starts the hero animations
}

// "Enter Portfolio" and "Skip intro" both close it
document.querySelectorAll("[data-close-intro]").forEach(function (button) {
    button.addEventListener("click", closeIntro);
});

// Escape key also skips
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeIntro();
});

// Close by itself after 4.5 seconds (or almost at once if animations are off)
setTimeout(closeIntro, reduceMotion ? 300 : 4500);


/* ---------- 2. MOBILE MENU ---------- */
const menuBtn = document.getElementById("menuBtn");
const mobileMenu = document.getElementById("mobileMenu");

menuBtn.addEventListener("click", function () {
    const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", String(!isOpen));
    mobileMenu.hidden = isOpen;
});

// Close the menu after a link is tapped
mobileMenu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
        menuBtn.setAttribute("aria-expanded", "false");
        mobileMenu.hidden = true;
    });
});


/* ---------- 3. ACTIVE LINK IN THE NAV AND THE A TO H RAIL ---------- */
// Which top-menu link belongs to each section
const navGroup = {
    home: "home", stats: "about", about: "about",
    careers: "careers", selected: "careers",
    future: "future",
    skills: "skills", plan: "skills",
    reflection: "reflection",
    portfolio: "portfolio",
    evidence: "evidence",
    contact: "contact"
};

const navLinks = document.querySelectorAll(".nav-link");
const railLinks = document.querySelectorAll(".section-rail a");
const rail = document.querySelector(".section-rail");
const sections = document.querySelectorAll("main section[id]");

function setActive(id) {
    const group = navGroup[id] || id;
    navLinks.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + group);
    });
    railLinks.forEach(function (link) {
        link.classList.toggle("is-active", link.dataset.rail === id);
    });
    // hide the rail on the hero, portfolio and contact (not A to H)
    rail.classList.toggle("is-hidden", ["home", "portfolio", "contact"].includes(id));
}

// A section counts as "current" when it crosses the middle of the screen
const sectionWatcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
    });
}, { rootMargin: "-45% 0px -50% 0px" });

sections.forEach(function (section) { sectionWatcher.observe(section); });


/* ---------- 4. NAV COLOUR ON LIGHT SECTIONS ---------- */
const pillNav = document.querySelector(".pill-nav");
const lightSections = document.querySelectorAll(".section.light, .section.white");

function updateNavColour() {
    const navMiddle = 40;  // roughly where the nav sits, in pixels from the top
    let onLight = false;
    lightSections.forEach(function (section) {
        const box = section.getBoundingClientRect();
        if (box.top <= navMiddle && box.bottom >= navMiddle) onLight = true;
    });
    pillNav.classList.toggle("on-light", onLight);
}
window.addEventListener("scroll", updateNavColour, { passive: true });
updateNavColour();


/* ---------- 5. REVEAL-ON-SCROLL ANIMATIONS ---------- */
const revealWatcher = new IntersectionObserver(function (entries, watcher) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            watcher.unobserve(entry.target);   // animate only once
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(function (element) {
    revealWatcher.observe(element);
});


/* ---------- 6. COUNTING NUMBERS IN THE STATS CARDS ---------- */
function countUp(element) {
    const target = Number(element.dataset.count);
    if (reduceMotion) { element.textContent = target; return; }

    const duration = 1400;  // milliseconds
    const start = performance.now();

    function step(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);   // slows down at the end
        element.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
}

const counterWatcher = new IntersectionObserver(function (entries, watcher) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            countUp(entry.target);
            watcher.unobserve(entry.target);
        }
    });
}, { threshold: 0.6 });

document.querySelectorAll("[data-count]").forEach(function (number) {
    counterWatcher.observe(number);
});


/* ---------- 7. TABS (careers and portfolio) ---------- */
document.querySelectorAll("[data-tabs]").forEach(function (tabBox) {
    const tabs = Array.from(tabBox.querySelectorAll('[role="tab"]'));

    function openTab(chosen) {
        tabs.forEach(function (tab) {
            const selected = tab === chosen;
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
            document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
        });
    }

    tabs.forEach(function (tab, index) {
        tab.addEventListener("click", function () { openTab(tab); });

        // Left and right arrow keys move between tabs
        tab.addEventListener("keydown", function (event) {
            let next = null;
            if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
            if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
            if (next) { openTab(next); next.focus(); }
        });
    });
});


/* ---------- 8. GALLERY LIGHTBOX ---------- */
const lightbox = document.getElementById("lightbox");
const lightboxImg = lightbox.querySelector("img");
const lightboxCaption = lightbox.querySelector(".lightbox-caption");

document.querySelectorAll("[data-gallery] .shot").forEach(function (shot) {
    shot.addEventListener("click", function () {
        const img = shot.querySelector("img");
        if (!img) return;  // image missing, nothing to enlarge
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        lightboxCaption.textContent = img.alt;
        lightbox.showModal();
    });
});

lightbox.querySelector(".lightbox-close").addEventListener("click", function () { lightbox.close(); });
// clicking the dark area around the picture closes it too
lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) lightbox.close();
});


/* ---------- 9. PLACEHOLDER BOX FOR MISSING IMAGES ---------- */
// If an image file is not found (e.g. karigo.jpg not added yet),
// show a dashed box with a note instead of a broken image icon.
function showFallback(img) {
    const box = document.createElement("div");
    box.className = "img-fallback";
    box.textContent = img.dataset.fallback || ("Missing image: " + img.getAttribute("src"));
    img.replaceWith(box);
}

document.querySelectorAll("main img").forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) {
        showFallback(img);
    } else {
        img.addEventListener("error", function () { showFallback(img); });
    }
});


/* ---------- 10. TABLE LABELS FOR PHONE LAYOUT ---------- */
// Copies each column title (from <thead>) into the cells as data-label,
// so style.css can show the title above each value on small screens.
document.querySelectorAll("table.stack-mobile").forEach(function (table) {
    const titles = Array.from(table.querySelectorAll("thead th")).map(function (th) {
        return th.textContent.trim();
    });
    table.querySelectorAll("tbody tr").forEach(function (row) {
        Array.from(row.children).forEach(function (cell, i) {
            cell.dataset.label = titles[i] || "";
        });
    });
});


/* ---------- 11. ANIMATED TOPOGRAPHIC BACKGROUND ---------- */
// Draws contour lines (like a hiking map) on the <canvas id="topo">.
// How it works: we make a smooth "height map" from a few sine waves,
// then draw a line wherever the height crosses certain levels
// (an algorithm called "marching squares"). The waves move slowly over time.
(function topoBackground() {
    const canvas = document.getElementById("topo");
    const ctx = canvas.getContext("2d");
    const CELL = 16;                 // grid size in pixels (bigger = faster, rougher)
    const LEVELS = [-1.2, -0.7, -0.25, 0.2, 0.65, 1.1];   // which heights get a line
    let cols, rows, width, height, time = 0;

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        cols = Math.ceil(width / CELL) + 1;
        rows = Math.ceil(height / CELL) + 1;
    }

    // the "height" of the landscape at point (x, y) and time t
    function heightAt(x, y, t) {
        return Math.sin(x * 0.006 + t) * 0.9
             + Math.cos(y * 0.008 - t * 0.7) * 0.8
             + Math.sin((x + y) * 0.004 + t * 0.5) * 0.7
             + Math.cos((x - y) * 0.009 - t * 0.3) * 0.4;
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);
        ctx.lineWidth = 1;

        // work out the height at every grid corner once
        const grid = [];
        for (let r = 0; r < rows; r++) {
            grid[r] = [];
            for (let c = 0; c < cols; c++) grid[r][c] = heightAt(c * CELL, r * CELL, time);
        }

        LEVELS.forEach(function (level, i) {
            ctx.strokeStyle = i % 2 ? "rgba(109,151,255,0.10)" : "rgba(140,170,255,0.16)";
            ctx.beginPath();
            for (let r = 0; r < rows - 1; r++) {
                for (let c = 0; c < cols - 1; c++) {
                    const a = grid[r][c], b = grid[r][c + 1], d = grid[r + 1][c], e = grid[r + 1][c + 1];
                    const x = c * CELL, y = r * CELL;
                    // find where the level crosses each edge of this square
                    const pts = [];
                    if ((a < level) !== (b < level)) pts.push([x + CELL * (level - a) / (b - a), y]);
                    if ((b < level) !== (e < level)) pts.push([x + CELL, y + CELL * (level - b) / (e - b)]);
                    if ((d < level) !== (e < level)) pts.push([x + CELL * (level - d) / (e - d), y + CELL]);
                    if ((a < level) !== (d < level)) pts.push([x, y + CELL * (level - a) / (d - a)]);
                    if (pts.length >= 2) {
                        ctx.moveTo(pts[0][0], pts[0][1]);
                        ctx.lineTo(pts[1][0], pts[1][1]);
                        if (pts.length === 4) {
                            ctx.moveTo(pts[2][0], pts[2][1]);
                            ctx.lineTo(pts[3][0], pts[3][1]);
                        }
                    }
                }
            }
            ctx.stroke();
        });
    }

    // Redraw about 20 times a second (smooth enough, light on the laptop)
    let last = 0;
    function loop(now) {
        if (!document.hidden && now - last > 50) {
            time += 0.012;
            draw();
            last = now;
        }
        requestAnimationFrame(loop);
    }

    resize();
    draw();
    window.addEventListener("resize", function () { resize(); draw(); });
    if (!reduceMotion) requestAnimationFrame(loop);   // still picture if animations are off
})();
