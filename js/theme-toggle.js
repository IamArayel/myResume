// Gestion du toggle mode clair/sombre
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// Reconstruit l'icône : fonctionne aussi si le kit Font Awesome a remplacé le <i> par un <svg>
// (on cible .toggle-icon pour ne pas écraser les calques ajoutés par le moteur Liquid Glass)
function setThemeIcon(isDark) {
    themeToggle.querySelector('.toggle-icon').innerHTML = '<i class="fa-solid ' + (isDark ? 'fa-sun' : 'fa-moon') + '" aria-hidden="true"></i>';
    themeToggle.setAttribute('aria-pressed', String(isDark));
}

// Fonction utilitaire pour adapter le thème des particules
function updateParticlesTheme(isDark) {
    const particlesContainer = document.getElementById('particles-js');

    // Couleur de fond du canvas
    if (particlesContainer) {
        particlesContainer.style.backgroundColor = isDark ? '#1a1a1a' : '#f8f9fa';
    }

    // Sécurisation si particles.js n'est pas encore initialisé
    if (!window.pJSDom || !window.pJSDom.length || !window.pJSDom[0].pJS) {
        return;
    }

    const pJS = window.pJSDom[0].pJS;
    const color = isDark ? '#f5f5f5' : '#000000';

    // Couleur des particules et des lignes de liaison
    pJS.particles.color.value = color;
    pJS.particles.line_linked.color = color;

    // Recalcul complet de la config pour prise en compte immédiate
    if (pJS.fn && typeof pJS.fn.particlesRefresh === 'function') {
        pJS.fn.particlesRefresh();
    }
}

// Vérifier si un thème est déjà enregistré
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    body.classList.add('dark-mode');
}
setThemeIcon(body.classList.contains('dark-mode'));

// Appliquer la bonne palette de particules après chargement complet
window.addEventListener('load', function () {
    updateParticlesTheme(body.classList.contains('dark-mode'));
});

// Toggle au clic
themeToggle.addEventListener('click', function() {
    body.classList.toggle('dark-mode');

    const isDark = body.classList.contains('dark-mode');

    setThemeIcon(isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');

    // Adapter les particules au thème courant
    updateParticlesTheme(isDark);
});
