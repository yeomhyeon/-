/* ==========================================================================
   AEDbot — shared interactions & page renderers. Vanilla JS, no deps.
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Mobile nav toggle ---------- */
  function initNav() {
    var toggle = document.querySelector(".nav__toggle");
    var links = document.querySelector(".nav__links");
    if (toggle && links) {
      toggle.addEventListener("click", function () {
        links.classList.toggle("open");
      });
    }
  }

  /* ---------- Reveal on scroll ---------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || !els.length) {
      els.forEach(function (e) { e.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- Count-up figures ---------- */
  function initCounters() {
    var nums = document.querySelectorAll("[data-count]");
    if (!nums.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var target = parseFloat(el.getAttribute("data-count"));
        var suffix = el.getAttribute("data-suffix") || "";
        var decimals = (target % 1 !== 0) ? 1 : 0;
        var start = 0, dur = 1200, t0 = null;
        function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (start + (target - start) * eased).toFixed(decimals) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---------- Shared robot glyph ---------- */
  function robotGlyph(size, color) {
    color = color || "#202020";
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none">' +
      '<rect x="5" y="7" width="14" height="11" rx="3.5" fill="' + color + '"/>' +
      '<circle cx="9.3" cy="12" r="1.5" fill="#fff"/><circle cx="14.7" cy="12" r="1.5" fill="#fff"/>' +
      '<rect x="10.6" y="2.5" width="2.8" height="3.4" rx="1.4" fill="' + color + '"/>' +
      '<circle cx="12" cy="2.6" r="1.2" fill="#ff4628"/>' +
      '<rect x="8.5" y="20" width="7" height="1.8" rx="0.9" fill="' + color + '" opacity="0.35"/></svg>';
  }

  /* =========================================================================
     HERO BANNER CAROUSEL
     ========================================================================= */
  function initHeroBanner() {
    var banner = document.getElementById("heroBanner");
    if (!banner) return;
    var slides = Array.prototype.slice.call(banner.querySelectorAll(".hbslide"));
    var dotsHost = document.getElementById("hbDots");
    if (slides.length < 2) return;

    var cur = 0, timer = null;

    // build dots
    slides.forEach(function (_, i) {
      var b = document.createElement("button");
      b.setAttribute("aria-label", (i + 1) + "번 슬라이드");
      if (i === 0) b.className = "active";
      b.addEventListener("click", function () { go(i); });
      dotsHost.appendChild(b);
    });
    var dots = Array.prototype.slice.call(dotsHost.children);

    function show(i) {
      slides[cur].classList.remove("active");
      dots[cur].classList.remove("active");
      cur = (i + slides.length) % slides.length;
      slides[cur].classList.add("active");
      dots[cur].classList.add("active");
    }
    function go(i) { show(i); restart(); }
    function next() { show(cur + 1); }
    function prev() { show(cur - 1); }
    function restart() { if (timer) clearInterval(timer); timer = setInterval(next, 5500); }

    banner.querySelector(".hb__arrow.next").addEventListener("click", function () { next(); restart(); });
    banner.querySelector(".hb__arrow.prev").addEventListener("click", function () { prev(); restart(); });
    banner.addEventListener("mouseenter", function () { if (timer) clearInterval(timer); });
    banner.addEventListener("mouseleave", restart);

    restart();
  }

  /* =========================================================================
     DASHBOARD
     ========================================================================= */
  function initDashboard() {
    var listEl = document.getElementById("robotList");
    if (!listEl) return;

    function render(filter) {
      var items = ROBOTS.filter(function (r) { return filter === "all" || r.status === filter; });
      listEl.innerHTML = items.map(function (r) {
        var s = STATUS[r.status];
        var low = r.battery <= 35;
        var pulse = r.status === "dispatch" ? " pulse" : "";
        return (
          '<div class="robot">' +
            '<div class="robot__top">' +
              '<div><div class="robot__id">' + r.id + '</div>' +
              '<div class="robot__loc">' + r.place + '</div></div>' +
              '<div class="robot__avatar">' + robotGlyph(24, "#202020") + '</div>' +
            '</div>' +
            '<span class="badge ' + s.cls + pulse + '">' + s.label + '</span>' +
            '<div class="robot__meta"><span>배터리 ' + r.battery + '%</span><span>' + r.temp + '°C</span></div>' +
            '<div class="bat' + (low ? " low" : "") + '"><span style="width:' + r.battery + '%"></span></div>' +
          '</div>'
        );
      }).join("");
      if (!items.length) listEl.innerHTML = '<p class="muted" style="padding:20px">해당 상태의 로봇이 없습니다.</p>';
    }

    render("all");

    var chips = document.querySelectorAll("[data-filter]");
    chips.forEach(function (c) {
      c.addEventListener("click", function () {
        chips.forEach(function (x) { x.classList.remove("active"); });
        c.classList.add("active");
        render(c.getAttribute("data-filter"));
      });
    });

    // Live feed
    var feedEl = document.getElementById("feed");
    if (feedEl) {
      feedEl.innerHTML = FEED.map(function (f) {
        return '<div class="feed__item">' +
          '<span class="feed__time">' + f.t + '</span>' +
          '<span class="feed__dot" style="background:' + f.c + '"></span>' +
          '<span class="feed__txt">[' + f.h + '] ' + f.txt + '</span></div>';
      }).join("");
    }

    // KPI values from data
    var active = ROBOTS.filter(function (r) { return r.status !== "charge"; }).length;
    var onMission = ROBOTS.filter(function (r) { return r.status === "dispatch" || r.status === "guide"; }).length;
    setText("kpiTotal", ROBOTS.length);
    setText("kpiActive", active);
    setText("kpiMission", onMission);
  }

  /* =========================================================================
     NATIONAL MAP + INDOOR
     ========================================================================= */
  function initMap() {
    var svg = document.getElementById("koreaMap");
    if (!svg) return;

    // place robot markers per region
    var markerLayer = document.getElementById("markerLayer");
    var markup = "";
    Object.keys(REGIONS).forEach(function (key) {
      var reg = REGIONS[key];
      var count = ROBOTS.filter(function (r) { return r.region === key; }).length;
      markup +=
        '<g class="mk" data-region="' + key + '" transform="translate(' + reg.cx + ',' + reg.cy + ')">' +
          '<circle class="mk__ring" r="14"/>' +
          '<circle class="mk__core robot" r="7"/>' +
          '<text x="0" y="-18" text-anchor="middle" font-size="11" font-weight="700" fill="#202020">' + reg.name + '</text>' +
          '<text x="0" y="4" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">' + count + '</text>' +
        '</g>';
    });
    // emergency markers
    EMERGENCIES.forEach(function (e) {
      markup +=
        '<g class="mk" data-region="' + e.region + '" transform="translate(' + e.x + ',' + e.y + ')">' +
          '<circle class="mk__ring emergency" r="12"/>' +
          '<circle class="mk__core" r="6"/>' +
        '</g>';
    });
    markerLayer.innerHTML = markup;

    var regionEls = svg.querySelectorAll(".region");
    var markerEls = svg.querySelectorAll(".mk");

    function select(key) {
      regionEls.forEach(function (r) { r.classList.toggle("active", r.getAttribute("data-region") === key); });
      renderIndoor(key);
      // update tabs
      document.querySelectorAll("[data-indoor]").forEach(function (t) {
        t.classList.toggle("active", t.getAttribute("data-indoor") === key);
      });
    }

    regionEls.forEach(function (r) {
      r.addEventListener("click", function () { select(r.getAttribute("data-region")); });
    });
    markerEls.forEach(function (m) {
      m.addEventListener("click", function () {
        var k = m.getAttribute("data-region");
        if (INDOOR[k]) select(k);
      });
    });
    document.querySelectorAll("[data-indoor]").forEach(function (t) {
      t.addEventListener("click", function () { select(t.getAttribute("data-indoor")); });
    });

    select("seoul");
  }

  function renderIndoor(key) {
    var host = document.getElementById("indoorBody");
    var titleEl = document.getElementById("indoorTitle");
    if (!host) return;
    var d = INDOOR[key];
    if (!d) {
      titleEl.textContent = "실내 지도 준비 중";
      host.innerHTML = '<p class="muted">해당 지역의 실내 배치 도면은 준비 중입니다.</p>';
      return;
    }
    titleEl.textContent = d.title;

    // Floor plan is a schematic viewBox 0 0 420 300; robot pos differs per facility.
    var em = d.emergency
      ? '<g transform="translate(' + d.emergency.x + ',' + d.emergency.y + ')">' +
          '<circle class="mk__ring emergency" r="12" fill="#ff4628" opacity="0.3"/>' +
          '<circle r="6" fill="#ff4628" stroke="#fff" stroke-width="2"/>' +
          '<text x="0" y="-14" text-anchor="middle" font-size="9" font-weight="700" fill="#ff4628">응급</text>' +
        '</g>'
      : "";

    var floor =
      '<svg viewBox="0 0 420 300">' +
        // outer walls
        '<rect x="8" y="8" width="404" height="284" rx="10" fill="#fff" stroke="#d2d2d7" stroke-width="2"/>' +
        // rooms / zones
        '<rect class="roomshape" x="24" y="24" width="120" height="90" rx="6"/><text class="rlabel" x="40" y="72">게이트 A</text>' +
        '<rect class="roomshape" x="24" y="132" width="120" height="80" rx="6"/><text class="rlabel" x="40" y="176">라운지</text>' +
        '<rect class="roomshape" x="286" y="24" width="110" height="88" rx="6"/><text class="rlabel" x="302" y="72">면세 구역</text>' +
        '<rect class="roomshape" x="286" y="180" width="110" height="92" rx="6"/><text class="rlabel" x="302" y="230">보안 검색</text>' +
        '<rect class="roomshape" x="170" y="220" width="90" height="52" rx="6"/><text class="rlabel" x="184" y="250">안내데스크</text>' +
        // central corridor
        '<rect class="corridor" x="160" y="24" width="112" height="248" rx="6"/>' +
        // path from robot to emergency (dashed) when present
        (d.emergency
          ? '<line x1="' + d.robot.x + '" y1="' + d.robot.y + '" x2="' + d.emergency.x + '" y2="' + d.emergency.y +
            '" stroke="#ff4628" stroke-width="2" stroke-dasharray="5 5" opacity="0.6"/>'
          : "") +
        // robot marker
        '<g transform="translate(' + d.robot.x + ',' + d.robot.y + ')">' +
          '<circle r="12" fill="#202020" opacity="0.12"/>' +
          '<circle r="7" fill="#202020" stroke="#fff" stroke-width="2"/>' +
          '<text x="0" y="-14" text-anchor="middle" font-size="9" font-weight="700" fill="#202020">로봇</text>' +
        '</g>' +
        em +
      '</svg>';

    host.innerHTML =
      '<div class="floorplan">' + floor + '</div>' +
      '<div class="indoor__stats">' +
        '<div><span class="n">' + d.stat.units + '대</span><span class="l">배치 로봇</span></div>' +
        '<div><span class="n">' + d.stat.rescue + '</span><span class="l">평균 현장 감지</span></div>' +
        '<div><span class="n">' + d.stat.coverage + '</span><span class="l">실내 커버리지</span></div>' +
      '</div>';
  }

  /* =========================================================================
     STATS PAGE
     ========================================================================= */
  function initStats() {
    // bar chart
    var barsEl = document.getElementById("barChart");
    if (barsEl) {
      var max = Math.max.apply(null, DISPATCH_MONTHLY.map(function (d) { return d.v; }));
      barsEl.innerHTML = DISPATCH_MONTHLY.map(function (d) {
        return '<div class="col"><div class="bar" data-v="' + d.v + '" style="height:0"></div>' +
               '<div class="lbl">' + d.m + '</div></div>';
      }).join("");
      requestAnimationFrame(function () {
        barsEl.querySelectorAll(".bar").forEach(function (b, i) {
          var v = DISPATCH_MONTHLY[i].v;
          setTimeout(function () { b.style.height = (v / max * 100) + "%"; }, i * 70);
        });
      });
    }

    // line chart (avg arrival)
    var lineEl = document.getElementById("lineChart");
    if (lineEl) {
      var w = 640, h = 220, pad = 30;
      var data = ARRIVAL_TREND;
      var mx = Math.max.apply(null, data), mn = Math.min.apply(null, data);
      var range = (mx - mn) || 1;
      var pts = data.map(function (v, i) {
        var x = pad + i * (w - pad * 2) / (data.length - 1);
        var y = pad + (1 - (v - mn) / range) * (h - pad * 2);
        return [x, y];
      });
      var line = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
      var area = line + " L" + pts[pts.length - 1][0].toFixed(1) + " " + (h - pad) + " L" + pad + " " + (h - pad) + " Z";
      var dots = pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4" fill="#ff4628" stroke="#fff" stroke-width="2"/>'; }).join("");
      var labels = DISPATCH_MONTHLY.map(function (d, i) {
        var x = pad + i * (w - pad * 2) / (data.length - 1);
        return '<text x="' + x.toFixed(1) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="11" fill="#86868b">' + d.m + '</text>';
      }).join("");
      var vlabels = pts.map(function (p, i) {
        return '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] - 12).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#202020">' + data[i] + 's</text>';
      }).join("");
      lineEl.innerHTML =
        '<svg viewBox="0 0 ' + w + ' ' + h + '">' +
        '<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="#ff4628" stop-opacity="0.18"/>' +
        '<stop offset="1" stop-color="#ff4628" stop-opacity="0"/></linearGradient></defs>' +
        '<path d="' + area + '" fill="url(#ag)"/>' +
        '<path d="' + line + '" fill="none" stroke="#ff4628" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
        dots + labels + vlabels +
        '</svg>';
    }

    // donut
    var donutEl = document.getElementById("donut");
    if (donutEl) {
      var total = OUTCOMES.reduce(function (a, b) { return a + b.v; }, 0);
      var R = 70, C = 2 * Math.PI * R, off = 0;
      var segs = OUTCOMES.map(function (o) {
        var frac = o.v / total, len = frac * C;
        var seg = '<circle r="' + R + '" cx="90" cy="90" fill="none" stroke="' + o.c + '" stroke-width="26" ' +
          'stroke-dasharray="' + len.toFixed(2) + " " + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 90 90)"/>';
        off += len;
        return seg;
      }).join("");
      donutEl.innerHTML =
        '<svg width="180" height="180" viewBox="0 0 180 180">' + segs +
        '<text x="90" y="84" text-anchor="middle" font-size="30" font-weight="700" fill="#202020">' + total + '</text>' +
        '<text x="90" y="104" text-anchor="middle" font-size="11" fill="#86868b">최근 30일 출동</text>' +
        '</svg>';
      var legendEl = document.getElementById("donutLegend");
      if (legendEl) {
        legendEl.innerHTML = OUTCOMES.map(function (o) {
          return '<div><i style="background:' + o.c + '"></i>' + o.k + '<b>' + o.v + '건</b></div>';
        }).join("");
      }
    }

    // log table
    var tbody = document.getElementById("logBody");
    if (tbody) {
      tbody.innerHTML = LOGS.map(function (l) {
        var tagCls = l.result === "성공" ? "ok" : (l.result === "지연" ? "warn" : "warn");
        var arr = l.result === "진행중" ? "—" : l.arrival + "초";
        var typeTag = l.type === "자동 감지" ? "ok" : "warn";
        return "<tr>" +
          "<td class='num'>" + l.time + "</td>" +
          "<td><b>" + l.robot + "</b></td>" +
          "<td class='hide-sm'>" + l.place + "</td>" +
          "<td class='hide-sm'><span class='tag " + typeTag + "'>" + l.type + "</span></td>" +
          "<td class='num'>" + arr + "</td>" +
          "<td><span class='tag " + tagCls + "'>" + l.result + "</span></td>" +
        "</tr>";
      }).join("");
    }
  }

  /* ---------- helpers ---------- */
  function setText(id, v) { var el = document.getElementById(id); if (el) el.textContent = v; }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initReveal();
    initCounters();
    initHeroBanner();
    initDashboard();
    initMap();
    initStats();
  });
})();
