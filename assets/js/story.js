/* ==========================================================================
   OPERATION: WIN REDDIT — INTERACTIVE STORY & DATA VISUALIZATION ENGINE
   Lightweight vanilla JavaScript · Zero external runtime dependencies
   ========================================================================== */

(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  const CAMP_COLORS = {
    "Pro Trump": "#C9272C",
    "Pro Clinton": "#244B91",
    "Pro Sanders": "#2E7D5B",
    "Political Discussion (Left Leaning)": "#2A7B88",
    "Third Party": "#C76D27",
    "Anti-Establishment": "#6D4C8C",
    "States": "#7A6A53",
  };

  const CAMP_SHORT = {
    "Pro Trump": "Pro Trump",
    "Pro Clinton": "Pro Clinton",
    "Pro Sanders": "Pro Sanders",
    "Political Discussion (Left Leaning)": "Left Discussion",
    "Third Party": "Third Party",
    "Anti-Establishment": "Anti-Estab.",
    "States": "States",
  };

  const PHASE_COLORS = {
    "Early Campaign": "#244B91",
    "Election Approach": "#C76D27",
    "Immediate Post": "#C9272C",
    "Later Post": "#6D4C8C",
  };

  const SVG_NS = "http://www.w3.org/2000/svg";

  function svgEl(tag, attrs, text) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, String(attrs[k]));
      });
    }
    if (text !== undefined && text !== null) {
      el.textContent = String(text);
    }
    return el;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     1. HEADER DROPDOWNS & READING PROGRESS
     ------------------------------------------------------------------------ */
  function initHeader() {
    const dropdowns = document.querySelectorAll(".dropdown");
    dropdowns.forEach(function (dd) {
      const btn = dd.querySelector(".dropdown-toggle");
      if (!btn) return;
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const willOpen = !dd.classList.contains("is-open");
        dropdowns.forEach(function (other) {
          other.classList.remove("is-open");
          const ob = other.querySelector(".dropdown-toggle");
          if (ob) ob.setAttribute("aria-expanded", "false");
        });
        if (willOpen) {
          dd.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });

    document.addEventListener("click", function () {
      dropdowns.forEach(function (dd) {
        dd.classList.remove("is-open");
        const b = dd.querySelector(".dropdown-toggle");
        if (b) b.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        dropdowns.forEach(function (dd) {
          dd.classList.remove("is-open");
          const b = dd.querySelector(".dropdown-toggle");
          if (b) b.setAttribute("aria-expanded", "false");
        });
      }
    });

    const bar = document.getElementById("reading-progress-bar");
    if (bar) {
      const updateBar = function () {
        const doc = document.documentElement;
        const scrollable = doc.scrollHeight - window.innerHeight;
        const pct = scrollable > 0 ? Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)) : 0;
        bar.style.width = pct.toFixed(1) + "%";
      };
      window.addEventListener("scroll", updateBar, { passive: true });
      window.addEventListener("resize", updateBar, { passive: true });
      updateBar();
    }

    // Ouvre les menus au survol (souris uniquement), avec un court délai de fermeture
    if (window.matchMedia("(hover: hover)").matches) {
      document.querySelectorAll(".dropdown").forEach(function (dd) {
        const toggle = dd.querySelector(".dropdown-toggle");
        let closeTimer = null;

        function isOpen() {
          return toggle.getAttribute("aria-expanded") === "true";
        }

        dd.addEventListener("mouseenter", function () {
          clearTimeout(closeTimer);
          if (!isOpen()) toggle.click();
        });

        dd.addEventListener("mouseleave", function () {
          closeTimer = setTimeout(function () {
            if (isOpen()) toggle.click();
          }, 200);
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. SCROLL-REVEAL OBSERVER
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const nodes = document.querySelectorAll(".reveal-on-scroll");
    if (!nodes.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      nodes.forEach(function (n) {
        n.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );

    nodes.forEach(function (n) {
      observer.observe(n);
    });
  }

  /* ------------------------------------------------------------------------
     3. CASE FILE FOLDER OPEN / CLOSE TRANSITION (SCENES 02 & 03)
     ------------------------------------------------------------------------ */
  function initCaseFile() {
    const stage = document.getElementById("dossier-stage");
    const openBtn = document.getElementById("folder-open-btn");
    const closeBtn = document.getElementById("folder-close-btn");
    const spread = document.getElementById("mission-briefing-spread");
    if (!stage || !openBtn || !closeBtn || !spread) return;

    function openFolder(focusSpread) {
      stage.classList.add("is-open");
      openBtn.setAttribute("aria-expanded", "true");
      if (focusSpread) {
        spread.setAttribute("tabindex", "-1");
        spread.focus({ preventScroll: true });
        spread.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }

    function closeFolder() {
      stage.classList.remove("is-open");
      openBtn.setAttribute("aria-expanded", "false");
      openBtn.focus();
    }

    openBtn.addEventListener("click", function () {
      openFolder(true);
    });

    closeBtn.addEventListener("click", function () {
      closeFolder();
    });

    // If visitor arrives via direct hash link to the briefing
    if (window.location.hash === "#mission-briefing-spread") {
      openFolder(false);
    }
  }

  /* ------------------------------------------------------------------------
     4. SCENE 05 — VISITOR PREDICTION POLL (PRESERVES APPS SCRIPT & LOCALSTORAGE)
     ------------------------------------------------------------------------ */
  function updateFinalVerdict(guess) {
    const verdict = document.getElementById("verdict-text");
    if (!verdict || !guess) return;

    const map = {
      ruder:
        "Earlier you predicted political Reddit got <strong>ruder</strong> after the 2016 election. The archive partly vindicates that instinct: toxicity and tone dispersion spiked right after Election Day and positive tone collapsed in spring 2017. But the full story is subtler. Inside established subreddits, baseline rudeness stayed surprisingly flat across 2016 and the lasting shift was a one-sided loss of positive posts rather than a runaway surge in insults.",
      same:
        "Earlier you predicted political Reddit stayed <strong>about the same</strong>. Inside the 56 established subreddits, mean rudeness really did stay close to its 2014–2015 baseline across 2016 and early 2017! Yet underneath that stability, two real shifts occurred: a sharp post-election spike in dispersion and extreme tone, followed by a lasting drop in strongly positive posts (from 20.4% to 15.2%).",
      politer:
        "Earlier you predicted political Reddit got <strong>more polite</strong>. Looking only at unadjusted 2016 averages, that would actually appear true! Yet Chapter 04 revealed the catch: the 2016 rudeness dip was Simpson’s paradox driven by calmer campaign subreddits diluting older meta-mockery hubs and by spring 2017 overall sentiment had dropped into negative territory (−0.029).",
    };

    if (map[guess]) {
      verdict.innerHTML = map[guess];
    }
  }

  function initPoll() {
    const poll = document.getElementById("poll");
    if (!poll) return;

    // Preserved original Google Apps Script endpoint & localStorage key
    const API =
      "https://script.google.com/macros/s/AKfycbzObCn6MD6PM95nocj_YnIz1W6EP4Nq-NBOuL82DS4d2tX7sGRS6LRUcrGjUCYuSIXALg/exec";
    const MIN_VOTES = 1;
    const MESSAGE = "Prediction logged in your dossier. Scroll down to see what the data actually recorded.";

    const result = poll.querySelector(".poll-result");
    const labels = { ruder: "Ruder", same: "About the same", politer: "More polite" };

    function getVote() {
      try {
        return localStorage.getItem("pollVote");
      } catch (e) {
        return null;
      }
    }

    function saveVote(v) {
      try {
        localStorage.setItem("pollVote", v);
      } catch (e) {}
    }

    function lockButtons(selectedGuess) {
      poll.querySelectorAll("button[data-guess]").forEach(function (btn) {
        btn.disabled = true;
        if (btn.dataset.guess === selectedGuess) {
          btn.classList.add("is-selected");
          btn.setAttribute("aria-pressed", "true");
        }
      });
    }

    function showResults(container, totals, mine) {
      const ruder = Number(totals.ruder) || 0;
      const same = Number(totals.same) || 0;
      const politer = Number(totals.politer) || 0;
      const total = ruder + same + politer;

      container.innerHTML = "";
      if (total < MIN_VOTES) {
        container.textContent = "Your prediction is recorded (" + (labels[mine] || mine) + ").";
        return;
      }

      const title = document.createElement("p");
      title.className = "results-title";
      title.textContent = "Collective predictions across " + total + " investigators:";
      container.appendChild(title);

      const vals = { ruder: ruder, same: same, politer: politer };
      ["ruder", "same", "politer"].forEach(function (k) {
        const pct = Math.round((vals[k] / total) * 100);
        const row = document.createElement("div");
        row.className = "bar-row" + (k === mine ? " mine" : "");
        row.innerHTML =
          '<span class="bar-label"></span>' +
          '<span class="bar-track"><span class="bar-fill ' + k + '"></span></span>' +
          '<span class="bar-pct"></span>';
        row.querySelector(".bar-label").textContent = labels[k] + (k === mine ? " ★" : "");
        row.querySelector(".bar-pct").textContent = pct + "%";
        container.appendChild(row);
        const fill = row.querySelector(".bar-fill");
        setTimeout(function () {
          fill.style.width = pct + "%";
        }, 40);
      });
    }

    function display(guessForUrl, mine) {
      result.innerHTML =
        '<div class="results">Recording prediction &amp; checking archive tally…</div>' +
        '<p class="poll-followup">' + MESSAGE + "</p>";
      result.hidden = false;
      updateFinalVerdict(mine);

      const box = result.querySelector(".results");
      if (API.indexOf("COLLE_ICI") === 0) {
        box.textContent = "Recorded locally: " + (labels[mine] || mine) + ".";
        return;
      }

      const url = guessForUrl ? API + "?guess=" + encodeURIComponent(guessForUrl) : API;
      fetch(url)
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function (totals) {
          showResults(box, totals, mine);
        })
        .catch(function () {
          box.innerHTML =
            '<p class="results-title">Logged locally: ' +
            escapeHtml(labels[mine] || mine) +
            "</p><p style='margin:0;font-size:13.5px;color:#756D60;'>Collective tally is temporarily unavailable offline, but your prediction has been saved for the Final Briefing.</p>";
        });
    }

    const previous = getVote();
    if (previous) {
      lockButtons(previous);
      display(null, previous);
    }

    poll.querySelectorAll("button[data-guess]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (getVote()) return;
        const guess = btn.dataset.guess;
        saveVote(guess);
        lockButtons(guess);
        display(guess, guess);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. REUSABLE REVEAL PLOT COMPONENT (_includes/reveal_plot.html)
     ------------------------------------------------------------------------ */
  function initRevealPlots() {
    document.querySelectorAll("[data-reveal-plot]").forEach(function (root) {
      const btn = root.querySelector(".reveal-btn");
      const note = root.querySelector(".reveal-answer-note");
      const status = root.querySelector(".reveal-status");
      if (!btn) return;

      const labelShow = btn.dataset.labelShow || "Show the answer";
      const labelHide = btn.dataset.labelHide || "Hide the answer";
      const defaultStatus = status ? status.textContent : "";

      btn.addEventListener("click", function () {
        const revealed = root.classList.toggle("revealed");
        btn.setAttribute("aria-pressed", revealed ? "true" : "false");
        btn.textContent = revealed ? labelHide : labelShow;
        if (note) note.hidden = !revealed;
        if (status) {
          status.textContent = revealed
            ? "Showing labeled themes: POLITICAL is highlighted in dark crimson on the left."
            : defaultStatus;
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. INTERACTIVE MINI-QUIZZES & SEALED EXHIBITS
     ------------------------------------------------------------------------ */
  function unsealEvidenceCard(card) {
    if (!card || card.classList.contains("is-unsealed")) return;
    card.classList.add("is-unsealed");
    const gate = card.querySelector("[data-sealed-gate]");
    const body = card.querySelector("[data-sealed-body]");
    if (gate) gate.setAttribute("aria-hidden", "true");
    if (body) body.setAttribute("aria-hidden", "false");
  }

  function initMiniQuizzes() {
    document.querySelectorAll("[data-sealed-evidence]").forEach(function (card) {
      const body = card.querySelector("[data-sealed-body]");
      if (body && !card.classList.contains("is-unsealed")) {
        body.setAttribute("aria-hidden", "true");
      }
      const unsealBtn = card.querySelector("[data-unseal-btn]");
      if (unsealBtn) {
        unsealBtn.addEventListener("click", function () {
          unsealEvidenceCard(card);
        });
      }
    });

    document.querySelectorAll("[data-quiz]").forEach(function (quiz) {
      const options = quiz.querySelectorAll(".quiz-opt");
      const feedback = quiz.querySelector(".mini-quiz-feedback");
      if (!options.length || !feedback) return;

      options.forEach(function (btn) {
        btn.addEventListener("click", function () {
          const isCorrect = btn.dataset.correct === "true";
          options.forEach(function (o) {
            o.classList.remove("is-correct", "is-wrong");
            o.setAttribute("aria-pressed", "false");
            if (o.dataset.correct === "true") {
              o.classList.add("is-correct");
            }
          });
          if (!isCorrect) {
            btn.classList.add("is-wrong");
          }
          btn.setAttribute("aria-pressed", "true");
          feedback.hidden = false;

          // Unseal any exhibit linked to this Field Check
          if (quiz.dataset.revealTarget) {
            unsealEvidenceCard(document.getElementById(quiz.dataset.revealTarget));
          }

          // On the Simpson's Paradox quiz, highlight the reality button subtly
          if (quiz.dataset.quiz === "ch4-simpson") {
            const withinTab = document.querySelector('#simpson-mode-tabs [data-mode="within"]');
            if (withinTab && !withinTab.classList.contains("is-active")) {
              withinTab.click();
            }
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. INTERACTIVE DATA VISUALIZATIONS (FED FROM VERIFIED JSON)
     ------------------------------------------------------------------------ */
  function positionTooltip(stage, tooltip, clientX, clientY) {
    const rect = stage.getBoundingClientRect();
    let left = clientX - rect.left + 14;
    let top = clientY - rect.top - 12;
    const tw = tooltip.offsetWidth || 220;
    const th = tooltip.offsetHeight || 70;
    if (left + tw > rect.width - 8) {
      left = clientX - rect.left - tw - 14;
    }
    if (left < 8) left = 8;
    if (top < 8) top = 8;
    if (top + th > rect.height - 8) {
      top = Math.max(8, rect.height - th - 8);
    }
    tooltip.style.left = left + "px";
    tooltip.style.top = top + "px";
  }

  function initInvestigationData() {
    const baseurl = document.body.dataset.baseurl || "";
    const dataUrl = baseurl + "/assets/data/investigation_data.json";
    if (!document.getElementById("viz-camp-activity")) return;

    fetch(dataUrl)
      .then(function (r) {
        if (!r.ok) throw new Error("Failed to load investigation_data.json");
        return r.json();
      })
      .then(function (DATA) {
        const state = {
          selectedCamp: "ALL",
          activityMetric: "src",
          lingView: "hostility",
          simpsonMode: "did",
          srcTarMetric: "rude_rate",
        };

        const campOrder = DATA.camps.map(function (c) {
          return c.camp;
        });

        /* --- Global synchronized camp selector --- */
        function renderCampSelectors() {
          document.querySelectorAll("[data-camp-selector]").forEach(function (panel) {
            const pillsBox = panel.querySelector(".camp-pills");
            if (!pillsBox) return;
            pillsBox.innerHTML = "";

            const allBtn = document.createElement("button");
            allBtn.type = "button";
            allBtn.className = "camp-pill" + (state.selectedCamp === "ALL" ? " is-active" : "");
            allBtn.innerHTML = '<span class="camp-dot" style="background:#243E55;"></span>All 7 Camps';
            allBtn.addEventListener("click", function () {
              setSelectedCamp("ALL");
            });
            pillsBox.appendChild(allBtn);

            DATA.camps.forEach(function (c) {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "camp-pill" + (state.selectedCamp === c.camp ? " is-active" : "");
              btn.innerHTML =
                '<span class="camp-dot" style="background:' +
                (CAMP_COLORS[c.camp] || "#243E55") +
                ';"></span>' +
                escapeHtml(c.camp);
              btn.addEventListener("click", function () {
                setSelectedCamp(state.selectedCamp === c.camp ? "ALL" : c.camp);
              });
              pillsBox.appendChild(btn);
            });
          });

          // Live camp dossier strip in Chapter 02
          const summaryBox = document.querySelector("[data-camp-live-summary]");
          if (summaryBox) {
            if (state.selectedCamp === "ALL") {
              summaryBox.style.borderLeftColor = "#243E55";
              summaryBox.innerHTML =
                '<div><span class="meta-k">Active Filter</span><span class="meta-v">All 7 Political Camps</span></div>' +
                '<div><span class="meta-k">Subreddits</span><span class="meta-v">375 political communities</span></div>' +
                '<div><span class="meta-k">Outgoing / Incoming</span><span class="meta-v">18,063 sent · 10,050 received</span></div>' +
                '<div><span class="meta-k">Tip</span><span class="meta-v">Click any camp to spotlight it</span></div>';
            } else {
              const c = DATA.camps.find(function (x) {
                return x.camp === state.selectedCamp;
              });
              const l = DATA.camp_linguistics[state.selectedCamp];
              const topNames = c.top_subs
                .slice(0, 3)
                .map(function (s) {
                  return "r/" + s.name;
                })
                .join(", ");
              summaryBox.style.borderLeftColor = CAMP_COLORS[c.camp] || "#A83232";
              summaryBox.innerHTML =
                '<div><span class="meta-k">Selected Camp</span><span class="meta-v">' +
                escapeHtml(c.camp) +
                " (" +
                c.n_subs +
                ' subs)</span></div>' +
                '<div><span class="meta-k">Total Volume</span><span class="meta-v">' +
                c.links_sent.toLocaleString() +
                " sent · " +
                c.links_received.toLocaleString() +
                ' received</span></div>' +
                '<div><span class="meta-k">Outgoing Tone</span><span class="meta-v">' +
                l.rude_rate.toFixed(1) +
                "% rude · " +
                (l.comp_mean >= 0 ? "+" : "") +
                l.comp_mean.toFixed(3) +
                ' sent.</span></div>' +
                '<div><span class="meta-k">Most Active Hubs</span><span class="meta-v">' +
                escapeHtml(topNames) +
                "</span></div>";
            }
          }
        }

        /* --- VIZ 1: CHAPTER 02 MONTHLY RELATIVE ACTIVITY --- */
        function renderCampActivity() {
          const stage = document.getElementById("viz-camp-activity");
          const tooltip = document.getElementById("tooltip-camp-activity");
          const readout = document.getElementById("readout-camp-activity");
          if (!stage) return;

          const existingSvg = stage.querySelector("svg");
          if (existingSvg) existingSvg.remove();

          const metric = state.activityMetric;
          const W = 860;
          const H = 370;
          const pad = { top: 34, right: 26, bottom: 48, left: 56 };
          const plotW = W - pad.left - pad.right;
          const plotH = H - pad.top - pad.bottom;

          const sampleSeries = DATA.monthly_activity[campOrder[0]][metric];
          const months = sampleSeries.map(function (d) {
            return d.month;
          });
          const nMonths = months.length;

          // Compute sensible Y max: if a camp is selected, scale cleanly to spotlight it
          let maxY = 3.5;
          if (state.selectedCamp !== "ALL") {
            const selMax = Math.max.apply(
              null,
              DATA.monthly_activity[state.selectedCamp][metric].map(function (d) {
                return d.rel;
              })
            );
            maxY = Math.max(3.5, Math.ceil(selMax * 1.15));
          } else {
            let allMax = 0;
            campOrder.forEach(function (camp) {
              DATA.monthly_activity[camp][metric].forEach(function (d) {
                if (d.rel > allMax) allMax = d.rel;
              });
            });
            maxY = Math.max(4, Math.ceil(allMax * 1.08));
          }

          const xScale = function (idx) {
            return pad.left + (idx / (nMonths - 1)) * plotW;
          };
          const yScale = function (v) {
            const clamped = Math.min(maxY, Math.max(0, v));
            return pad.top + plotH - (clamped / maxY) * plotH;
          };

          const svg = svgEl("svg", {
            viewBox: "0 0 " + W + " " + H,
            role: "img",
            "aria-label": "Monthly hyperlink activity relative to 2014-2015 baseline across political camps",
          });

          // Election phase background shading
          const idxOf = function (ym) {
            const i = months.indexOf(ym);
            return i >= 0 ? i : 0;
          };
          const phaseSpans = [
            { label: "Early Campaign", start: "2015-11", end: "2016-07", fill: "#D6EAF8" },
            { label: "Approach", start: "2016-07", end: "2016-11", fill: "#FDEBD0" },
            { label: "Post", start: "2016-11", end: "2017-04", fill: "#FADBD8" },
          ];
          phaseSpans.forEach(function (ps) {
            const x1 = xScale(idxOf(ps.start));
            const x2 = xScale(idxOf(ps.end));
            svg.appendChild(
              svgEl("rect", {
                x: x1,
                y: pad.top,
                width: Math.max(0, x2 - x1),
                height: plotH,
                fill: ps.fill,
                opacity: 0.48,
              })
            );
            svg.appendChild(
              svgEl(
                "text",
                {
                  x: (x1 + x2) / 2,
                  y: pad.top - 10,
                  "text-anchor": "middle",
                  fill: "#756D60",
                  "font-family": "Courier Prime, monospace",
                  "font-size": 10.5,
                  "font-weight": 700,
                },
                ps.label
              )
            );
          });

          // Horizontal gridlines & Y labels
          const yTicks = 5;
          for (let i = 0; i <= yTicks; i++) {
            const val = (maxY / yTicks) * i;
            const y = yScale(val);
            svg.appendChild(
              svgEl("line", {
                x1: pad.left,
                x2: W - pad.right,
                y1: y,
                y2: y,
                stroke: "#E6DDD0",
                "stroke-width": 1,
              })
            );
            svg.appendChild(
              svgEl(
                "text",
                {
                  x: pad.left - 10,
                  y: y + 4,
                  "text-anchor": "end",
                  fill: "#756D60",
                  "font-family": "Courier Prime, monospace",
                  "font-size": 11,
                },
                val.toFixed(val >= 10 ? 0 : 1) + "×"
              )
            );
          }

          // Baseline y = 1.0 dashed line
          const y1 = yScale(1.0);
          svg.appendChild(
            svgEl("line", {
              x1: pad.left,
              x2: W - pad.right,
              y1: y1,
              y2: y1,
              stroke: "#756D60",
              "stroke-width": 1.4,
              "stroke-dasharray": "5 4",
            })
          );
          svg.appendChild(
            svgEl(
              "text",
              {
                x: pad.left + 6,
                y: y1 - 5,
                fill: "#756D60",
                "font-family": "Courier Prime, monospace",
                "font-size": 10,
                "font-weight": 700,
              },
              "2014–15 baseline (1.0×)"
            )
          );

          // Election Day vertical line (2016-11)
          const elecX = xScale(idxOf("2016-11"));
          svg.appendChild(
            svgEl("line", {
              x1: elecX,
              x2: elecX,
              y1: pad.top,
              y2: pad.top + plotH,
              stroke: "#A83232",
              "stroke-width": 1.6,
              "stroke-dasharray": "4 3",
            })
          );

          // X axis ticks (every 4 months)
          months.forEach(function (m, idx) {
            if (idx % 4 === 0 || idx === nMonths - 1) {
              const x = xScale(idx);
              svg.appendChild(
                svgEl(
                  "text",
                  {
                    x: x,
                    y: pad.top + plotH + 22,
                    "text-anchor": "middle",
                    fill: "#756D60",
                    "font-family": "Courier Prime, monospace",
                    "font-size": 10.5,
                  },
                  m
                )
              );
            }
          });

          // Draw background camps first, selected camp on top
          const drawOrder = campOrder.slice().sort(function (a, b) {
            if (a === state.selectedCamp) return 1;
            if (b === state.selectedCamp) return -1;
            return 0;
          });

          drawOrder.forEach(function (camp) {
            const series = DATA.monthly_activity[camp][metric];
            const isSelected = state.selectedCamp === "ALL" || state.selectedCamp === camp;
            const color = CAMP_COLORS[camp] || "#243E55";

            const pathD = series
              .map(function (pt, idx) {
                return (idx === 0 ? "M" : "L") + xScale(idx).toFixed(1) + "," + yScale(pt.rel).toFixed(1);
              })
              .join(" ");

            const path = svgEl("path", {
              d: pathD,
              fill: "none",
              stroke: isSelected ? color : "#BEB3A1",
              "stroke-width": state.selectedCamp === camp ? 3.2 : isSelected ? 2 : 1.25,
              opacity: isSelected ? 0.95 : 0.42,
              style: "cursor:pointer;",
            });
            path.addEventListener("click", function () {
              setSelectedCamp(state.selectedCamp === camp ? "ALL" : camp);
            });
            svg.appendChild(path);

            // Highlight peak marker for selected camp or top peaks
            if (state.selectedCamp === camp) {
              let peakPt = series[0];
              let peakIdx = 0;
              series.forEach(function (pt, idx) {
                if (pt.rel > peakPt.rel) {
                  peakPt = pt;
                  peakIdx = idx;
                }
              });

              series.forEach(function (pt, idx) {
                const dot = svgEl("circle", {
                  cx: xScale(idx),
                  cy: yScale(pt.rel),
                  r: idx === peakIdx ? 5.5 : 3.2,
                  fill: idx === peakIdx ? "#A83232" : color,
                  stroke: "#FFFFFF",
                  "stroke-width": 1.2,
                  style: "cursor:pointer;",
                });
                dot.addEventListener("mouseenter", function (ev) {
                  tooltip.innerHTML =
                    "<strong>" +
                    escapeHtml(camp) +
                    "</strong><br>" +
                    pt.month +
                    " · <strong>" +
                    pt.rel.toFixed(2) +
                    "× baseline</strong><br>Raw links: " +
                    pt.count.toLocaleString();
                  tooltip.classList.add("is-visible");
                  positionTooltip(stage, tooltip, ev.clientX, ev.clientY);
                });
                dot.addEventListener("mousemove", function (ev) {
                  positionTooltip(stage, tooltip, ev.clientX, ev.clientY);
                });
                dot.addEventListener("mouseleave", function () {
                  tooltip.classList.remove("is-visible");
                });
                svg.appendChild(dot);
              });

              // Peak callout label
              const px = xScale(peakIdx);
              const py = yScale(peakPt.rel);
              const anchor = px > W - 150 ? "end" : "start";
              const dx = anchor === "end" ? -10 : 10;
              svg.appendChild(
                svgEl(
                  "text",
                  {
                    x: px + dx,
                    y: Math.max(pad.top + 14, py - 6),
                    "text-anchor": anchor,
                    fill: "#A83232",
                    "font-family": "Oswald, sans-serif",
                    "font-size": 12.5,
                    "font-weight": 700,
                  },
                  "PEAK: " + peakPt.rel.toFixed(1) + "× (" + peakPt.month + ")"
                )
              );
            }
          });

          // Interactive hover column strip when in ALL mode so users can hover any month
          if (state.selectedCamp === "ALL") {
            const hoverLine = svgEl("line", {
              x1: 0,
              x2: 0,
              y1: pad.top,
              y2: pad.top + plotH,
              stroke: "#29231F",
              "stroke-width": 1,
              "stroke-dasharray": "3 3",
              opacity: 0,
            });
            svg.appendChild(hoverLine);

            const overlay = svgEl("rect", {
              x: pad.left,
              y: pad.top,
              width: plotW,
              height: plotH,
              fill: "transparent",
              style: "cursor:crosshair;",
            });
            overlay.addEventListener("mousemove", function (ev) {
              const rect = svg.getBoundingClientRect();
              const svgX = ((ev.clientX - rect.left) / rect.width) * W;
              const idx = Math.min(
                nMonths - 1,
                Math.max(0, Math.round(((svgX - pad.left) / plotW) * (nMonths - 1)))
              );
              const mx = xScale(idx);
              hoverLine.setAttribute("x1", mx);
              hoverLine.setAttribute("x2", mx);
              hoverLine.setAttribute("opacity", 0.55);

              const rows = campOrder
                .map(function (c) {
                  const pt = DATA.monthly_activity[c][metric][idx];
                  return { camp: c, rel: pt.rel, count: pt.count };
                })
                .sort(function (a, b) {
                  return b.rel - a.rel;
                });

              tooltip.innerHTML =
                "<strong>" +
                months[idx] +
                "</strong> (" +
                (metric === "src" ? "Links Sent" : metric === "tar" ? "Links Received" : "Total") +
                ")<br>" +
                rows
                  .map(function (r) {
                    return (
                      '<span style="color:' +
                      CAMP_COLORS[r.camp] +
                      ';">●</span> ' +
                      escapeHtml(CAMP_SHORT[r.camp]) +
                      ": <strong>" +
                      r.rel.toFixed(2) +
                      "×</strong> (n=" +
                      r.count +
                      ")"
                    );
                  })
                  .join("<br>");
              tooltip.classList.add("is-visible");
              positionTooltip(stage, tooltip, ev.clientX, ev.clientY);
            });
            overlay.addEventListener("mouseleave", function () {
              hoverLine.setAttribute("opacity", 0);
              tooltip.classList.remove("is-visible");
            });
            svg.appendChild(overlay);
          }

          stage.insertBefore(svg, tooltip);

          // Update readout
          if (readout) {
            const metricLabel =
              metric === "src" ? "links sent" : metric === "tar" ? "links received" : "total hyperlink involvement";
            if (state.selectedCamp === "ALL") {
              readout.innerHTML =
                "<strong>Overview (" +
                metricLabel +
                "):</strong> Hover across any month to compare all 7 camps simultaneously, or click a camp pill above to auto-scale the vertical axis and inspect its exact peak.";
            } else {
              const s = DATA.monthly_activity[state.selectedCamp][metric];
              const peak = s.reduce(function (best, cur) {
                return cur.rel > best.rel ? cur : best;
              }, s[0]);
              readout.innerHTML =
                "<strong>" +
                escapeHtml(state.selectedCamp) +
                " (" +
                metricLabel +
                "):</strong> Reached its highest relative level at <strong>" +
                peak.rel.toFixed(2) +
                "×</strong> its 2014–2015 baseline in <strong>" +
                peak.month +
                "</strong> (" +
                peak.count.toLocaleString() +
                " hyperlinks that month).";
            }
          }
        }

        /* --- VIZ 2: CHAPTER 03 PER-CAMP LINGUISTICS --- */
        function renderCampLinguistics() {
          const stage = document.getElementById("viz-camp-linguistics");
          const tooltip = document.getElementById("tooltip-camp-linguistics");
          const legend = document.getElementById("legend-camp-linguistics");
          const readout = document.getElementById("readout-camp-linguistics");
          if (!stage) return;

          const existingSvg = stage.querySelector("svg");
          if (existingSvg) existingSvg.remove();

          const view = state.lingView;
          let metricsDef;
          let maxVal;
          if (view === "hostility") {
            metricsDef = [
              { key: "rude_rate", label: "Rude Post Rate (%)", color: "#A83232" },
              { key: "neg_link_rate", label: "Negative Cross-Link Rate (%)", color: "#243E55" },
            ];
            maxVal = 70;
          } else if (view === "pronouns") {
            metricsDef = [
              { key: "LIWC_WE_nz", label: "Collective “We” (% posts)", color: "#2E7D5B" },
              { key: "LIWC_THEY_nz", label: "Out-group “They” (% posts)", color: "#C9272C" },
            ];
            maxVal = 36;
          } else {
            metricsDef = [
              { key: "LIWC_ANGER_nz", label: "Anger words (% posts)", color: "#C9272C" },
              { key: "LIWC_DISSENT_nz", label: "Dissent words (% posts)", color: "#C76D27" },
              { key: "LIWC_SWEAR_nz", label: "Swear words (% posts)", color: "#243E55" },
            ];
            maxVal = 38;
          }

          if (legend) {
            legend.innerHTML = metricsDef
              .map(function (m) {
                return (
                  '<span class="viz-legend-item"><span class="viz-swatch" style="background:' +
                  m.color +
                  ';"></span>' +
                  m.label +
                  "</span>"
                );
              })
              .join("");
          }

          // Sort camps by first metric descending
          const sortedCamps = campOrder.slice().sort(function (a, b) {
            return DATA.camp_linguistics[b][metricsDef[0].key] - DATA.camp_linguistics[a][metricsDef[0].key];
          });

          const W = 860;
          const rowH = view === "emotions" ? 56 : 50;
          const pad = { top: 24, right: 98, bottom: 36, left: 215 };
          const H = pad.top + sortedCamps.length * rowH + pad.bottom;
          const plotW = W - pad.left - pad.right;

          const xScale = function (v) {
            return pad.left + (v / maxVal) * plotW;
          };

          const svg = svgEl("svg", {
            viewBox: "0 0 " + W + " " + H,
            role: "img",
            "aria-label": "Comparative linguistic metrics across the seven political camps",
          });

          // Vertical gridlines
          const step = maxVal >= 60 ? 10 : 5;
          for (let v = 0; v <= maxVal; v += step) {
            const x = xScale(v);
            svg.appendChild(
              svgEl("line", {
                x1: x,
                x2: x,
                y1: pad.top,
                y2: H - pad.bottom,
                stroke: "#EAE1D3",
                "stroke-width": 1,
              })
            );
            svg.appendChild(
              svgEl(
                "text",
                {
                  x: x,
                  y: H - pad.bottom + 18,
                  "text-anchor": "middle",
                  fill: "#756D60",
                  "font-family": "Courier Prime, monospace",
                  "font-size": 11,
                },
                v + "%"
              )
            );
          }

          sortedCamps.forEach(function (camp, rowIdx) {
            const stats = DATA.camp_linguistics[camp];
            const yTop = pad.top + rowIdx * rowH;
            const isActive = state.selectedCamp === "ALL" || state.selectedCamp === camp;
            const isSpotlight = state.selectedCamp === camp;

            if (isSpotlight) {
              svg.appendChild(
                svgEl("rect", {
                  x: 4,
                  y: yTop + 2,
                  width: W - 8,
                  height: rowH - 4,
                  fill: "#F7EFE0",
                  stroke: "#A83232",
                  "stroke-width": 1.2,
                  rx: 2,
                })
              );
            }

            // Camp row label (clickable!)
            const lbl = svgEl(
              "text",
              {
                x: pad.left - 12,
                y: yTop + rowH / 2 + 4,
                "text-anchor": "end",
                fill: isSpotlight ? "#A83232" : isActive ? "#29231F" : "#9E9588",
                "font-family": "Inter, sans-serif",
                "font-size": 12.5,
                "font-weight": isSpotlight ? 700 : 600,
                style: "cursor:pointer;",
              },
              camp
            );
            lbl.addEventListener("click", function () {
              setSelectedCamp(state.selectedCamp === camp ? "ALL" : camp);
            });
            svg.appendChild(lbl);

            const barH = view === "emotions" ? 11 : 14;
            const barGap = 4;
            const totalBarsH = metricsDef.length * barH + (metricsDef.length - 1) * barGap;
            const startY = yTop + (rowH - totalBarsH) / 2;

            metricsDef.forEach(function (m, mIdx) {
              const val = stats[m.key];
              const y = startY + mIdx * (barH + barGap);
              const bw = Math.max(2, xScale(val) - pad.left);

              const rect = svgEl("rect", {
                x: pad.left,
                y: y,
                width: bw,
                height: barH,
                fill: m.color,
                opacity: isActive ? 0.9 : 0.25,
                rx: 1.5,
                style: "cursor:pointer;",
              });

              rect.addEventListener("mouseenter", function (ev) {
                tooltip.innerHTML =
                  "<strong>" +
                  escapeHtml(camp) +
                  "</strong> (n=" +
                  stats.n.toLocaleString() +
                  ")<br>" +
                  m.label +
                  ": <strong>" +
                  val.toFixed(1) +
                  "%</strong><br>Mean compound sentiment: <strong>" +
                  (stats.comp_mean >= 0 ? "+" : "") +
                  stats.comp_mean.toFixed(3) +
                  "</strong>";
                tooltip.classList.add("is-visible");
                positionTooltip(stage, tooltip, ev.clientX, ev.clientY);
              });
              rect.addEventListener("mousemove", function (ev) {
                positionTooltip(stage, tooltip, ev.clientX, ev.clientY);
              });
              rect.addEventListener("mouseleave", function () {
                tooltip.classList.remove("is-visible");
              });
              rect.addEventListener("click", function () {
                setSelectedCamp(state.selectedCamp === camp ? "ALL" : camp);
              });
              svg.appendChild(rect);

              svg.appendChild(
                svgEl(
                  "text",
                  {
                    x: pad.left + bw + 6,
                    y: y + barH - 2,
                    fill: isActive ? "#29231F" : "#A79E92",
                    "font-family": "Courier Prime, monospace",
                    "font-size": 10.5,
                    "font-weight": isSpotlight ? 700 : 400,
                  },
                  val.toFixed(1) + "%"
                )
              );
            });

            // Right-edge mean compound sentiment tag in hostility view
            if (view === "hostility") {
              const cs = stats.comp_mean;
              svg.appendChild(
                svgEl(
                  "text",
                  {
                    x: W - 12,
                    y: yTop + rowH / 2 + 4,
                    "text-anchor": "end",
                    fill: cs < 0 ? "#A83232" : cs > 0.1 ? "#2E7D5B" : "#756D60",
                    "font-family": "Courier Prime, monospace",
                    "font-size": 11.5,
                    "font-weight": 700,
                  },
                  "sent " + (cs >= 0 ? "+" : "") + cs.toFixed(2)
                )
              );
            }
          });

          stage.insertBefore(svg, tooltip);

          if (readout) {
            if (state.selectedCamp === "ALL") {
              if (view === "hostility") {
                readout.innerHTML =
                  "<strong>Hostility contrast:</strong> <em>Pro Trump</em> posts the highest classified rudeness (<strong>57.5%</strong>) and negative mean sentiment (<strong>−0.073</strong>), while <em>States</em> (<strong>36.6%</strong>) and <em>Pro Sanders</em> (<strong>39.2%</strong>, only <strong>3.0%</strong> negative links) sit at the calmest end.";
              } else if (view === "pronouns") {
                readout.innerHTML =
                  "<strong>Group framing:</strong> <em>Pro Sanders</em> leans strongly toward inclusive collective <strong>“we”</strong> language (<strong>28.9%</strong> vs. 18.1% “they”), whereas <em>Pro Trump</em> and <em>Pro Clinton</em> flip the ratio (referencing out-groups (<strong>“they”</strong>) more frequently than “we”).";
              } else {
                readout.innerHTML =
                  "<strong>Emotional intensity:</strong> <em>Pro Trump</em> leads in both anger words (<strong>31.5%</strong> of posts) and swear words (<strong>10.9%</strong>), more than four times the swearing rate of <em>Pro Sanders</em> (<strong>2.6%</strong>) and <em>States</em> (<strong>2.5%</strong>).";
              }
            } else {
              const s = DATA.camp_linguistics[state.selectedCamp];
              const rankRude =
                campOrder
                  .slice()
                  .sort(function (a, b) {
                    return DATA.camp_linguistics[b].rude_rate - DATA.camp_linguistics[a].rude_rate;
                  })
                  .indexOf(state.selectedCamp) + 1;
              readout.innerHTML =
                "<strong>" +
                escapeHtml(state.selectedCamp) +
                " profile (n = " +
                s.n.toLocaleString() +
                " outgoing posts):</strong> Ranks <strong>#" +
                rankRude +
                " of 7</strong> in rude post rate (<strong>" +
                s.rude_rate.toFixed(1) +
                "%</strong>), with <strong>" +
                s.neg_link_rate.toFixed(1) +
                "%</strong> negative links, <strong>" +
                s.LIWC_ANGER_nz.toFixed(1) +
                "%</strong> anger, <strong>" +
                s.LIWC_SWEAR_nz.toFixed(1) +
                "%</strong> swearing, and <strong>" +
                s.LIWC_WE_nz.toFixed(1) +
                "% “we”</strong> vs. <strong>" +
                s.LIWC_THEY_nz.toFixed(1) +
                "% “they”</strong>.";
            }
          }
        }

        /* --- VIZ 3: CHAPTER 04 SIMPSON'S PARADOX FOREST PLOT --- */
        function renderSimpsonPlot() {
          const stage = document.getElementById("viz-simpson");
          const tooltip = document.getElementById("tooltip-simpson");
          const readout = document.getElementById("readout-simpson");
          if (!stage) return;

          const existingSvg = stage.querySelector("svg");
          if (existingSvg) existingSvg.remove();

          const mode = state.simpsonMode; // "did" or "within"
          const rows = DATA.simpsons_paradox[mode];
          const keptMetrics = [
            "RUDENESS_SCORE",
            "IS_RUDE_NUM",
            "IS_NEG_LINK",
            "NEG_SENTIMENT",
            "COMP_SENTIMENT",
            "POS_EXTREME",
            "NEG_EXTREME",
          ];
          const phases = ["Early Campaign", "Election Approach", "Immediate Post", "Later Post"];
          const offsets = [-12, -4, 4, 12];

          const W = 860;
          const rowH = 50;
          const pad = { top: 24, right: 32, bottom: 42, left: 245 };
          const H = pad.top + keptMetrics.length * rowH + pad.bottom;
          const plotW = W - pad.left - pad.right;

          const xMin = mode === "did" ? -0.105 : -0.075;
          const xMax = mode === "did" ? 0.105 : 0.055;
          const xScale = function (v) {
            return pad.left + ((v - xMin) / (xMax - xMin)) * plotW;
          };

          const svg = svgEl("svg", {
            viewBox: "0 0 " + W + " " + H,
            role: "img",
            "aria-label":
              mode === "did"
                ? "Aggregate Difference-in-Differences shifts relative to 2014-2015 baseline"
                : "Within-subreddit balanced cohort shifts across 56 established political subreddits",
          });

          // X grid ticks
          const tickStep = mode === "did" ? 0.025 : 0.02;
          for (let v = Math.ceil(xMin / tickStep) * tickStep; v <= xMax + 0.0001; v += tickStep) {
            const x = xScale(v);
            const isZero = Math.abs(v) < 0.0005;
            svg.appendChild(
              svgEl("line", {
                x1: x,
                x2: x,
                y1: pad.top,
                y2: H - pad.bottom,
                stroke: isZero ? "#29231F" : "#EAE1D3",
                "stroke-width": isZero ? 1.6 : 1,
                "stroke-dasharray": isZero ? "5 3" : "none",
              })
            );
            svg.appendChild(
              svgEl(
                "text",
                {
                  x: x,
                  y: H - pad.bottom + 18,
                  "text-anchor": "middle",
                  fill: isZero ? "#29231F" : "#756D60",
                  "font-family": "Courier Prime, monospace",
                  "font-size": 11,
                  "font-weight": isZero ? 700 : 400,
                },
                (v > 0 ? "+" : "") + v.toFixed(mode === "did" ? 3 : 2)
              )
            );
          }

          svg.appendChild(
            svgEl(
              "text",
              {
                x: pad.left + plotW / 2,
                y: H - 6,
                "text-anchor": "middle",
                fill: "#756D60",
                "font-family": "Courier Prime, monospace",
                "font-size": 11,
              },
              "Estimated shift vs. 2014–2015 Baseline (95% CI) · Left of 0 = decrease · Right of 0 = increase"
            )
          );

          keptMetrics.forEach(function (mKey, mIdx) {
            const yCenter = pad.top + mIdx * rowH + rowH / 2;
            const mRows = rows.filter(function (r) {
              return r.metric === mKey;
            });
            const mName = mRows.length ? mRows[0].metric_name : mKey;

            // Subtle row separator
            if (mIdx > 0) {
              svg.appendChild(
                svgEl("line", {
                  x1: pad.left,
                  x2: W - pad.right,
                  y1: pad.top + mIdx * rowH,
                  y2: pad.top + mIdx * rowH,
                  stroke: "#F2EADF",
                  "stroke-width": 1,
                })
              );
            }

            svg.appendChild(
              svgEl(
                "text",
                {
                  x: pad.left - 12,
                  y: yCenter + 4,
                  "text-anchor": "end",
                  fill: "#29231F",
                  "font-family": "Inter, sans-serif",
                  "font-size": 12.5,
                  "font-weight": 600,
                },
                mName
              )
            );

            phases.forEach(function (ph, pIdx) {
              const rec = mRows.find(function (r) {
                return r.phase === ph;
              });
              if (!rec) return;

              const y = yCenter + offsets[pIdx];
              const xLo = xScale(rec.coef - 1.96 * rec.se);
              const xHi = xScale(rec.coef + 1.96 * rec.se);
              const xMid = xScale(rec.coef);
              const col = PHASE_COLORS[ph] || "#243E55";

              svg.appendChild(
                svgEl("line", {
                  x1: xLo,
                  x2: xHi,
                  y1: y,
                  y2: y,
                  stroke: col,
                  "stroke-width": 2,
                  opacity: 0.9,
                })
              );
              // End caps
              svg.appendChild(svgEl("line", { x1: xLo, x2: xLo, y1: y - 3, y2: y + 3, stroke: col, "stroke-width": 1.5 }));
              svg.appendChild(svgEl("line", { x1: xHi, x2: xHi, y1: y - 3, y2: y + 3, stroke: col, "stroke-width": 1.5 }));

              const dot = svgEl("circle", {
                cx: xMid,
                cy: y,
                r: 4.3,
                fill: col,
                stroke: "#FFFFFF",
                "stroke-width": 1.1,
                style: "cursor:pointer;",
              });

              dot.addEventListener("mouseenter", function (ev) {
                const pText = rec.p < 0.001 ? "p < 0.001" : "p = " + rec.p.toFixed(3);
                tooltip.innerHTML =
                  "<strong>" +
                  escapeHtml(mName) +
                  "</strong><br>" +
                  escapeHtml(ph) +
                  ": <strong>" +
                  (rec.coef >= 0 ? "+" : "") +
                  rec.coef.toFixed(4) +
                  "</strong><br>95% CI: [" +
                  (rec.coef - 1.96 * rec.se).toFixed(4) +
                  ", " +
                  (rec.coef + 1.96 * rec.se).toFixed(4) +
                  "]<br>" +
                  pText;
                tooltip.classList.add("is-visible");
                positionTooltip(stage, tooltip, ev.clientX, ev.clientY);
              });
              dot.addEventListener("mousemove", function (ev) {
                positionTooltip(stage, tooltip, ev.clientX, ev.clientY);
              });
              dot.addEventListener("mouseleave", function () {
                tooltip.classList.remove("is-visible");
              });
              svg.appendChild(dot);
            });
          });

          stage.insertBefore(svg, tooltip);

          if (readout) {
            if (mode === "did") {
              readout.innerHTML =
                "<strong>Aggregate DiD (Misleading Surface Trend):</strong> Rudeness score, rude post rate and negative links sit far to the <em>left of zero</em> throughout 2016, which makes it look as if political Reddit turned markedly nicer during the campaign. Now click <strong>“2. Within 56 Established Subreddits”</strong> above to control for community turnover.";            } else {
              readout.innerHTML =
                "<strong>Aggregate DiD (Misleading Surface Trend):</strong> Rudeness score, rude post rate and negative links sit far to the <em>left of zero</em> throughout 2016, which makes it look as if political Reddit turned markedly nicer during the campaign. Now click <strong>“2. Within 56 Established Subreddits”</strong> above to control for community turnover.";            }
          }
        }

        /* --- VIZ 4: CHAPTER 05 SOURCE VS TARGET DUMBBELL CHART --- */
        function renderSourceVsTarget() {
          const stage = document.getElementById("viz-source-target");
          const tooltip = document.getElementById("tooltip-source-target");
          const readout = document.getElementById("readout-source-target");
          if (!stage) return;

          const existingSvg = stage.querySelector("svg");
          if (existingSvg) existingSvg.remove();

          const metric = state.srcTarMetric; // rude_rate | neg_link_rate | rudeness
          const srcKey = "src_" + metric;
          const tarKey = "tar_" + metric;
          const isPct = metric !== "rudeness";
          const maxVal = metric === "rude_rate" ? 70 : metric === "neg_link_rate" ? 28 : 0.72;
          const minVal = metric === "rudeness" ? 0.35 : 0;

          const rows = DATA.source_vs_target.slice().sort(function (a, b) {
            return b[tarKey] - a[tarKey];
          });

          const W = 860;
          const rowH = 50;
          const pad = { top: 26, right: 145, bottom: 38, left: 220 };
          const H = pad.top + rows.length * rowH + pad.bottom;
          const plotW = W - pad.left - pad.right;

          const xScale = function (v) {
            return pad.left + ((v - minVal) / (maxVal - minVal)) * plotW;
          };

          const svg = svgEl("svg", {
            viewBox: "0 0 " + W + " " + H,
            role: "img",
            "aria-label": "Dumbbell chart comparing outgoing Source hostility versus incoming Target hostility for each political camp",
          });

          // Vertical gridlines
          const ticks = metric === "rude_rate" ? [0, 10, 20, 30, 40, 50, 60, 70] : metric === "neg_link_rate" ? [0, 5, 10, 15, 20, 25] : [0.35, 0.45, 0.55, 0.65];
          ticks.forEach(function (t) {
            const x = xScale(t);
            svg.appendChild(
              svgEl("line", {
                x1: x,
                x2: x,
                y1: pad.top,
                y2: H - pad.bottom,
                stroke: "#EAE1D3",
                "stroke-width": 1,
              })
            );
            svg.appendChild(
              svgEl(
                "text",
                {
                  x: x,
                  y: H - pad.bottom + 18,
                  "text-anchor": "middle",
                  fill: "#756D60",
                  "font-family": "Courier Prime, monospace",
                  "font-size": 11,
                },
                isPct ? t + "%" : t.toFixed(2)
              )
            );
          });

          rows.forEach(function (r, idx) {
            const y = pad.top + idx * rowH + rowH / 2;
            const isSpotlight = state.selectedCamp === r.camp;
            const isActive = state.selectedCamp === "ALL" || isSpotlight;

            if (isSpotlight) {
              svg.appendChild(
                svgEl("rect", {
                  x: 4,
                  y: pad.top + idx * rowH + 3,
                  width: W - 8,
                  height: rowH - 6,
                  fill: "#F7EFE0",
                  stroke: "#A83232",
                  "stroke-width": 1.2,
                  rx: 2,
                })
              );
            }

            const lbl = svgEl(
              "text",
              {
                x: pad.left - 12,
                y: y + 4,
                "text-anchor": "end",
                fill: isSpotlight ? "#A83232" : isActive ? "#29231F" : "#9E9588",
                "font-family": "Inter, sans-serif",
                "font-size": 12.5,
                "font-weight": isSpotlight ? 700 : 600,
                style: "cursor:pointer;",
              },
              r.camp
            );
            lbl.addEventListener("click", function () {
              setSelectedCamp(state.selectedCamp === r.camp ? "ALL" : r.camp);
            });
            svg.appendChild(lbl);

            const xSrc = xScale(r[srcKey]);
            const xTar = xScale(r[tarKey]);
            const diff = r[tarKey] - r[srcKey];

            // Connecting barbell stem
            svg.appendChild(
              svgEl("line", {
                x1: xSrc,
                x2: xTar,
                y1: y,
                y2: y,
                stroke: diff >= 0 ? "#243E55" : "#A83232",
                "stroke-width": isSpotlight ? 4 : 3,
                opacity: isActive ? 0.65 : 0.22,
              })
            );

            // Source dot (Red)
            const dotSrc = svgEl("circle", {
              cx: xSrc,
              cy: y,
              r: isSpotlight ? 7.5 : 6.2,
              fill: "#A83232",
              stroke: "#FFFFFF",
              "stroke-width": 1.6,
              opacity: isActive ? 1 : 0.3,
              style: "cursor:pointer;",
            });

            // Target dot (Blue)
            const dotTar = svgEl("circle", {
              cx: xTar,
              cy: y,
              r: isSpotlight ? 7.5 : 6.2,
              fill: "#243E55",
              stroke: "#FFFFFF",
              "stroke-width": 1.6,
              opacity: isActive ? 1 : 0.3,
              style: "cursor:pointer;",
            });

            const showTip = function (ev) {
              const fmt = function (v) {
                return isPct ? v.toFixed(1) + "%" : v.toFixed(3);
              };
              const deltaStr = (diff >= 0 ? "+" : "") + (isPct ? diff.toFixed(1) + " pp" : diff.toFixed(3));
              tooltip.innerHTML =
                "<strong>" +
                escapeHtml(r.camp) +
                "</strong><br>" +
                '<span style="color:#E87C7C;">●</span> Outgoing (Source, n=' +
                r.src_n.toLocaleString() +
                "): <strong>" +
                fmt(r[srcKey]) +
                "</strong><br>" +
                '<span style="color:#8FB7DB;">●</span> Incoming (Target, n=' +
                r.tar_n.toLocaleString() +
                "): <strong>" +
                fmt(r[tarKey]) +
                "</strong><br>Target − Source gap: <strong>" +
                deltaStr +
                "</strong>";
              tooltip.classList.add("is-visible");
              positionTooltip(stage, tooltip, ev.clientX, ev.clientY);
            };

            [dotSrc, dotTar].forEach(function (dot) {
              dot.addEventListener("mouseenter", showTip);
              dot.addEventListener("mousemove", function (ev) {
                positionTooltip(stage, tooltip, ev.clientX, ev.clientY);
              });
              dot.addEventListener("mouseleave", function () {
                tooltip.classList.remove("is-visible");
              });
              dot.addEventListener("click", function () {
                setSelectedCamp(state.selectedCamp === r.camp ? "ALL" : r.camp);
              });
            });

            svg.appendChild(dotSrc);
            svg.appendChild(dotTar);

            // Right-edge directional gap annotation
            const gapLabel =
              Math.abs(diff) < (isPct ? 1.2 : 0.008)
                ? "≈ Balanced"
                : diff > 0
                ? "+" + (isPct ? diff.toFixed(1) + " pp" : diff.toFixed(3)) + " target"
                : (isPct ? diff.toFixed(1) + " pp" : diff.toFixed(3)) + " source";
            svg.appendChild(
              svgEl(
                "text",
                {
                  x: W - 12,
                  y: y + 4,
                  "text-anchor": "end",
                  fill: diff > (isPct ? 1.2 : 0.008) ? "#243E55" : diff < -(isPct ? 1.2 : 0.008) ? "#A83232" : "#756D60",
                  "font-family": "Courier Prime, monospace",
                  "font-size": 11.5,
                  "font-weight": 700,
                  opacity: isActive ? 1 : 0.4,
                },
                gapLabel
              )
            );
          });

          stage.insertBefore(svg, tooltip);

          if (readout) {
            if (state.selectedCamp === "ALL") {
              readout.innerHTML =
                "<strong>Directional asymmetry:</strong> Notice <em>Political Discussion (Left Leaning)</em> (<strong>+9.1 %</strong> harsher incoming than outgoing) and <em>States</em> (receiving <strong>11.6%</strong> negative links vs. sending <strong>4.7%</strong>), contrasted with <em>Third Party</em> (<strong>−6.5 %</strong>, sending substantially harsher links than it absorbs).";
            } else {
              const r = DATA.source_vs_target.find(function (x) {
                return x.camp === state.selectedCamp;
              });
              const gapRude = r.tar_rude_rate - r.src_rude_rate;
              readout.innerHTML =
                "<strong>" +
                escapeHtml(r.camp) +
                ":</strong> Sends <strong>" +
                r.src_rude_rate.toFixed(1) +
                "%</strong> rude links (" +
                r.src_neg_link_rate.toFixed(1) +
                "% negative; n=" +
                r.src_n.toLocaleString() +
                ") and receives <strong>" +
                r.tar_rude_rate.toFixed(1) +
                "%</strong> rude links (" +
                r.tar_neg_link_rate.toFixed(1) +
                "% negative; n=" +
                r.tar_n.toLocaleString() +
                "). Net incoming gap: <strong>" +
                (gapRude >= 0 ? "+" : "") +
                gapRude.toFixed(1) +
                " pp</strong>.";
            }
          }
        }

        /* --- VIZ 5: CHAPTER 05 CROSS-CAMP HOSTILITY MATRIX --- */
        function renderHostilityMatrix() {
          const box = document.getElementById("viz-hostility-matrix");
          if (!box) return;

          const lookup = {};
          DATA.cross_camp_matrix.forEach(function (cell) {
            lookup[cell.src + "||" + cell.tar] = cell;
          });

          let html =
            '<table class="hostility-matrix"><thead><tr><th scope="col">Source ↓ / Target →</th>';
          campOrder.forEach(function (tc) {
            const hl = state.selectedCamp === tc ? ' class="is-highlighted"' : "";
            html += '<th scope="col"' + hl + ">" + escapeHtml(CAMP_SHORT[tc]) + "</th>";
          });
          html += "</tr></thead><tbody>";

          campOrder.forEach(function (sc) {
            const rowHl = state.selectedCamp === sc ? ' class="is-highlighted"' : "";
            html += "<tr" + rowHl + '><th scope="row">' + escapeHtml(CAMP_SHORT[sc]) + "</th>";
            campOrder.forEach(function (tc) {
              const cell = lookup[sc + "||" + tc] || { n: 0, rude_rate: null };
              const isHl = state.selectedCamp === sc || state.selectedCamp === tc;
              const cls = isHl ? ' class="is-highlighted"' : "";
              if (!cell.n || cell.rude_rate === null) {
                html += "<td" + cls + ' style="background:#FAF6EE;color:#A89F92;">—<small>n=0</small></td>';
              } else {
                const intensity = Math.min(0.76, Math.max(0.05, (cell.rude_rate / 100) * 0.78));
                const bg =
                  cell.n < 10
                    ? "rgba(220, 203, 170, 0.25)"
                    : "rgba(168, 50, 50, " + intensity.toFixed(2) + ")";
                const txtColor = cell.n >= 10 && intensity > 0.54 ? "#FFF9EE" : "#29231F";
                html +=
                  "<td" +
                  cls +
                  ' style="background:' +
                  bg +
                  ";color:" +
                  txtColor +
                  ';" title="' +
                  escapeHtml(sc) +
                  " → " +
                  escapeHtml(tc) +
                  ": " +
                  cell.rude_rate.toFixed(1) +
                  "% rude (n=" +
                  cell.n +
                  ')">' +
                  cell.rude_rate.toFixed(0) +
                  "%<small>n=" +
                  cell.n +
                  "</small></td>";
              }
            });
            html += "</tr>";
          });

          html += "</tbody></table>";
          box.innerHTML = html;
        }

        /* --- FINAL BRIEFING: CAMP ANALYTICAL DOSSIER CARDS --- */
        function renderFinalCampsDossier() {
          const box = document.getElementById("final-camps-dossier");
          if (!box) return;
          box.innerHTML = "";

          const notes = {
            "Pro Trump": {
              peak: "Peaks directly on Election Day (Nov 2016: 3.4× sent, 5.6× received).",
              tone: "Highest outgoing rudeness (57.5%), swearing (10.9%), anger (31.5%), negative mean sentiment (−0.073) and highest incoming negative link rate (21.5%).",
            },
            "Pro Clinton": {
              peak: "Outgoing peaks in primaries (2.4× in May 2016) then drops below baseline; incoming surges post-vote (4.6× in Feb 2017).",
              tone: "High rude rate on both sides (52.5% sent, 53.5% received; 19.6% outgoing negative links), heavily shaped by meta-critique hubs inside the cluster.",
            },
            "Pro Sanders": {
              peak: "Early, sustained breakout starting mid-2015 (6.2× sent in Mar 2016; 27.6× received in Jan 2016), staying above baseline in 2017.",
              tone: "Most positive overall tone (+0.264), strongest collective “we” framing (28.9%) and lowest negative cross-linking (3.0% sent, 4.3% received).",
            },
            "Political Discussion (Left Leaning)": {
              peak: "Stable near its 2014–2015 baseline across the full cycle (max 1.6× sent in Aug 2016).",
              tone: "Sharpest incoming hostility gap (+9.1 pp): moderate as a sender (47.6% rude) yet heavily targeted (56.7% rude incoming).",
            },
            "Third Party": {
              peak: "Flat until summer 2016, then spikes in Oct 2016 (2.3× sent; 32.2× received from a smaller base, led by WikiLeaks and third-party hubs).",
              tone: "Net exporter of hostility: 55.6% rude and 19.6% negative outgoing vs. 49.1% rude and 12.3% negative incoming.",
            },
            "Anti-Establishment": {
              peak: "Low-variance activity staying close to its pre-campaign baseline throughout 2016–2017.",
              tone: "Balanced source/target rudeness (~50% both ways) with the highest out-group “they” rate (20.3%) and elevated anxiety/anger terms.",
            },
            "States": {
              peak: "Steady baseline activity across local civic communities (slight 1.4× lift in Nov 2016).",
              tone: "Calmest outgoing tone (36.6% rude, +0.164 sentiment, 2.5% swearing), yet absorbs more than double its outgoing negative-link share (11.6% vs. 4.7%).",
            },
          };

          DATA.camps.forEach(function (c) {
            const card = document.createElement("article");
            const isHl = state.selectedCamp === c.camp;
            card.className = "camp-brief-card" + (isHl ? " is-highlighted" : "");
            const topList = c.top_subs
              .slice(0, 3)
              .map(function (s) {
                return "r/" + s.name;
              })
              .join(", ");
            const n = notes[c.camp] || { peak: "", tone: "" };

            card.innerHTML =
              '<div class="camp-brief-head">' +
              '<span class="camp-brief-name"><span class="viz-swatch circle" style="background:' +
              (CAMP_COLORS[c.camp] || "#243E55") +
              ';"></span>' +
              escapeHtml(c.camp) +
              "</span>" +
              '<span class="camp-brief-subs">' +
              c.n_subs +
              " subreddits</span></div>" +
              '<div class="camp-brief-rows">' +
              "<div><strong>Where:</strong> " +
              escapeHtml(topList) +
              " (" +
              c.links_sent.toLocaleString() +
              " sent / " +
              c.links_received.toLocaleString() +
              " recv)</div>" +
              "<div><strong>When active:</strong> " +
              escapeHtml(n.peak) +
              "</div>" +
              "<div><strong>Observed tone:</strong> " +
              escapeHtml(n.tone) +
              "</div></div>";
            box.appendChild(card);
          });
        }

        function setSelectedCamp(camp) {
          state.selectedCamp = camp;
          renderCampSelectors();
          renderCampActivity();
          renderCampLinguistics();
          renderSourceVsTarget();
          renderHostilityMatrix();
          renderFinalCampsDossier();
        }

        /* --- Wire up tab switches --- */
        function bindTabs(containerId, attr, onChange) {
          const box = document.getElementById(containerId);
          if (!box) return;
          const tabs = box.querySelectorAll(".viz-tab");
          tabs.forEach(function (tab) {
            tab.addEventListener("click", function () {
              tabs.forEach(function (t) {
                t.classList.remove("is-active");
                t.setAttribute("aria-selected", "false");
              });
              tab.classList.add("is-active");
              tab.setAttribute("aria-selected", "true");
              onChange(tab.getAttribute(attr));
            });
          });
        }

        bindTabs("activity-metric-tabs", "data-metric", function (val) {
          state.activityMetric = val;
          renderCampActivity();
        });
        bindTabs("linguistics-metric-tabs", "data-view", function (val) {
          state.lingView = val;
          renderCampLinguistics();
        });
        bindTabs("simpson-mode-tabs", "data-mode", function (val) {
          state.simpsonMode = val;
          renderSimpsonPlot();
        });
        bindTabs("srctar-metric-tabs", "data-metric", function (val) {
          state.srcTarMetric = val;
          renderSourceVsTarget();
        });

        // Initial render of all interactive data visualizations
        renderCampSelectors();
        renderCampActivity();
        renderCampLinguistics();
        renderSimpsonPlot();
        renderSourceVsTarget();
        renderHostilityMatrix();
        renderFinalCampsDossier();
      })
      .catch(function (err) {
        console.error("Failed to initialize investigation charts:", err);
      });
  }

  /* ------------------------------------------------------------------------
     BOOT
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initScrollReveal();
    initCaseFile();
    initPoll();
    initRevealPlots();
    initMiniQuizzes();
    initInvestigationData();
  });
})();
