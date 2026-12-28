document.addEventListener('DOMContentLoaded', function() {
    // Proxy nginx du VPS vers api.counterapi.dev (les appels directs depuis anthonydegeilh.dev reçoivent un 503)
    const visitsUrl = '/counter/visiteursuniques';
    const downloadsUrl = '/counter/cvdownloads';

    const visitorCountEl = document.getElementById('visitor-count');
    const downloadCountEl = document.getElementById('cv-download-count');
    const downloadBtn = document.getElementById('download-cv-btn');
    const visitedFlag = 'anthonydegeilh-cv-visited-flag';

    function safeNumberFromResponse(data) {
        if (!data) return 0;
        // Plusieurs formes possibles renvoyées par l'API V2 :
        // 1) {"code":"200","data":{...,"up_count":N,...}}
        // 2) {"up_count":N} ou {"value":N} (selon endpoint/shape)
        // On recherche les champs plausibles dans l'ordre.
        const candidates = [
            data.value,
            data.count,
            data.up_count,
            data.data && data.data.value,
            data.data && data.data.count,
            data.data && data.data.up_count,
            // parfois la réponse peut être encore plus imbriquée
            data.data && data.data.data && data.data.data.up_count,
            data.data && data.data.data && data.data.data.value
        ];
        for (const c of candidates) {
            if (typeof c === 'number' && !Number.isNaN(c)) return c;
            if (typeof c === 'string' && /^\d+$/.test(c)) return Number(c);
        }
        return 0;
    }

    function updateVisitorDisplayFromData(data) {
        if (!visitorCountEl) return;
        visitorCountEl.textContent = safeNumberFromResponse(data);
    }
    function updateDownloadDisplayFromData(data) {
        if (!downloadCountEl) return;
        downloadCountEl.textContent = safeNumberFromResponse(data);
    }

    // --- Compteur visiteurs ---
    (function handleVisitorCounter() {
        if (!visitorCountEl) return;

        if (localStorage.getItem(visitedFlag) !== 'true') {
            fetch(`${visitsUrl}/up`)
                .then(response => response.json())
                .then(data => {
                    updateVisitorDisplayFromData(data);
                    localStorage.setItem(visitedFlag, 'true');
                })
                .catch(err => {
                    console.error('Erreur incrémentation visiteurs:', err);
                    visitorCountEl.textContent = '0';
                });
        } else {
            fetch(visitsUrl)
                .then(response => response.json())
                .then(data => updateVisitorDisplayFromData(data))
                .catch(err => {
                    console.error('Erreur récupération visiteurs:', err);
                    visitorCountEl.textContent = '0';
                });
        }
    })();

    // --- Compteur téléchargements ---
    (function handleDownloadCounter() {
        if (downloadCountEl) {
            fetch(downloadsUrl)
                .then(response => response.json())
                .then(data => updateDownloadDisplayFromData(data))
                .catch(err => {
                    console.error('Erreur récupération téléchargements:', err);
                    downloadCountEl.textContent = '0';
                });
        }

        if (downloadBtn) {
            downloadBtn.addEventListener('click', () => {
                // Le navigateur télécharge le PDF (attribut download) : ici on incrémente seulement le compteur
                fetch(`${downloadsUrl}/up`, { method: 'GET', keepalive: true })
                    .then(response => response.json())
                    .then(data => {
                        // la réponse contient généralement data.data.up_count
                        updateDownloadDisplayFromData(data);
                    })
                    .catch(err => {
                        console.error('Erreur incrémentation téléchargements:', err);
                    });
            });
        }
    })();
});
