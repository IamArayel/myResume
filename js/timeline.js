/*
 * Timeline du parcours de formation.
 * 1. Calculs purs (aucun accès au DOM) : étapes, statuts, indicateurs.
 * 2. Rendu : construit la section #formation-timeline à partir de ces calculs.
 */
(function () {
    const root = document.getElementById('formation-timeline');
    if (!root || !Array.isArray(window.FORMATION_STEPS)) return;

    /* ---------- 1. Calculs ---------- */
    const DAY = 864e5;
    const toDate = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d, 12); };

    const steps = window.FORMATION_STEPS.map(([start, end, title, kind], i) => {
        const s = toDate(start), e = toDate(end), days = Math.round((e - s) / DAY) + 1;
        return { i, title, isModule: kind === 'module', start: s, end: e, days, weeks: Math.ceil(days / 7) };
    });
    const T0 = steps[0].start, T1 = steps[steps.length - 1].end, SPAN = T1 - T0;

    const percentOf = (date) => (date - T0) / SPAN * 100;
    const statusOf = (step, now) => (now > step.end ? 'done' : now >= step.start ? 'current' : 'future');
    const durationOf = (step) => (step.days < 5 ? step.days + ' jours' : step.weeks + (step.weeks > 1 ? ' semaines' : ' semaine'));
    const daysUntil = (date, now) => Math.ceil((date - now) / DAY);

    function focusIndex(now) {
        const current = steps.findIndex((s) => now >= s.start && now <= s.end);
        if (current >= 0) return current;
        const next = steps.findIndex((s) => s.start > now);
        return next >= 0 ? next : steps.length - 1;
    }

    function indicators(now) {
        const modules = steps.filter((s) => s.isModule);
        const companyWeeks = steps
            .filter((s) => !s.isModule && now >= s.start)
            .reduce((n, s) => n + Math.min(s.weeks, Math.ceil((Math.min(now, s.end) - s.start) / DAY / 7)), 0);
        return {
            percent: Math.round(Math.min(100, Math.max(0, percentOf(now)))),
            modulesDone: modules.filter((s) => now > s.end).length,
            modulesTotal: modules.length,
            companyWeeks,
            currentModule: modules.find((s) => statusOf(s, now) === 'current'),
            nextModule: modules.find((s) => s.start > now)
        };
    }

    /* ---------- 2. Rendu ---------- */
    const now = new Date();
    const fmt = (d, opts) => d.toLocaleDateString('fr-FR', opts || { day: '2-digit', month: '2-digit', year: 'numeric' });
    const $ = (sel) => root.querySelector(sel);
    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text != null) n.textContent = text;
        return n;
    };
    let selected = focusIndex(now);

    function renderIndicators() {
        const k = indicators(now);
        $('[data-tl="percent"]').textContent = k.percent + ' %';
        $('[data-tl="period"]').textContent = 'du parcours CDA (' + fmt(T0, { month: 'long', year: 'numeric' }) + ' → ' + fmt(T1, { month: 'long', year: 'numeric' }) + ')';
        $('[data-tl="bar"]').setAttribute('aria-valuenow', k.percent);
        $('[data-tl="bar-fill"]').style.width = k.percent + '%';
        $('[data-tl="modules"]').textContent = k.modulesDone + ' / ' + k.modulesTotal;
        $('[data-tl="weeks"]').textContent = k.companyWeeks;
        const [value, label] = k.currentModule ? ['En cours', 'module au campus']
            : k.nextModule ? [daysUntil(k.nextModule.start, now) + ' j', 'avant : ' + k.nextModule.title]
            : ['Terminé', 'tous les modules sont passés'];
        $('[data-tl="next"]').textContent = value;
        $('[data-tl="next-label"]').textContent = label;
    }

    function renderMonths() {
        const box = $('[data-tl="months"]');
        const labels = [];
        for (let d = new Date(T0.getFullYear(), T0.getMonth() + 1, 1), k = 0; d < T1; d.setMonth(d.getMonth() + 3), k++) {
            const span = el('span', k % 2 ? 'is-alt' : '', fmt(d, { month: 'short', year: '2-digit' }));
            span.style.left = percentOf(d) + '%';
            labels.push(span);
        }
        box.replaceChildren(...labels);
    }

    function renderRail() {
        const segments = steps.map((s) => {
            const b = el('button', 'tl-seg ' + (s.isModule ? 'is-module ' : 'is-entreprise ') + 'is-' + statusOf(s, now));
            b.type = 'button';
            b.dataset.i = s.i;
            b.style.left = percentOf(s.start) + '%';
            b.style.width = (percentOf(+s.end + DAY) - percentOf(s.start)) + '%';
            b.setAttribute('aria-label', s.title + ', du ' + fmt(s.start) + ' au ' + fmt(s.end));
            b.setAttribute('aria-pressed', String(s.i === selected));
            b.addEventListener('click', () => select(s.i));
            return b;
        });
        if (now >= T0 && now <= T1) {
            const marker = el('div', 'tl-now');
            marker.style.left = percentOf(now) + '%';
            segments.push(marker);
        }
        $('[data-tl="rail"]').replaceChildren(...segments);
    }

    function stepItem(s, withSubtitle) {
        const status = statusOf(s, now);
        const li = el('li');
        const b = el('button', 'tl-step is-' + status + (s.isModule ? ' is-module' : ''));
        b.type = 'button';
        b.dataset.i = s.i;
        b.setAttribute('aria-current', String(s.i === selected));
        b.append(el('span', 'tl-dot'), el('span', 'tl-step-title', s.title), el('span', 'tl-step-date', fmt(s.start, { day: '2-digit', month: 'short' })));
        if (withSubtitle) b.append(el('span', 'tl-step-sub', durationOf(s) + (status === 'current' ? ' · en cours' : '')));
        b.addEventListener('click', () => select(s.i));
        li.append(b);
        return li;
    }

    function renderLists() {
        const from = focusIndex(now);
        $('[data-tl="upcoming"]').replaceChildren(...steps.slice(from, from + 4).map((s) => stepItem(s, true)));

        const quarters = new Map();
        steps.forEach((s) => {
            const key = 'T' + (Math.floor(s.start.getMonth() / 3) + 1) + ' ' + s.start.getFullYear();
            if (!quarters.has(key)) quarters.set(key, []);
            quarters.get(key).push(s);
        });
        $('[data-tl="quarters"]').replaceChildren(...[...quarters].map(([key, list]) => {
            const block = el('div');
            const ol = el('ol', 'tl-steps');
            ol.append(...list.map((s) => stepItem(s, false)));
            block.append(el('h4', 'tl-quarter-title', key), ol);
            return block;
        }));
    }

    function renderDetail() {
        const s = steps[selected], status = statusOf(s, now), left = daysUntil(s.start, now);
        const statusText = status === 'done' ? 'Terminé'
            : status === 'current' ? 'En cours'
            : 'À venir, dans ' + left + (left > 1 ? ' jours' : ' jour');
        $('[data-tl="detail"]').replaceChildren(
            el('span', 'tl-kind ' + (s.isModule ? 'is-module' : 'is-entreprise'), s.isModule ? 'Module au campus' : 'Entreprise'),
            el('h3', '', s.title),
            el('p', '', 'Du ' + fmt(s.start, { weekday: 'long', day: 'numeric', month: 'long' }) + ' au ' + fmt(s.end, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })),
            el('p', '', durationOf(s)),
            el('p', 'tl-status', statusText)
        );
    }

    function select(i) {
        selected = i;
        root.querySelectorAll('.tl-seg').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.i) === i)));
        root.querySelectorAll('.tl-step').forEach((b) => b.setAttribute('aria-current', String(Number(b.dataset.i) === i)));
        renderDetail();
    }

    renderIndicators();
    renderMonths();
    renderRail();
    renderLists();
    select(selected);
})();
