// Gestion du toggle de style visuel : neumorphique (par défaut) ou Liquid Glass.
// Indépendant du mode clair/sombre : les deux préférences se combinent.
(function () {
    const STORAGE_KEY = 'style';
    const LIQUID = 'liquid';
    const NEUMORPHIC = 'neumorphic';
    const LIQUID_CLASS = 'liquid-style';

    const styleToggle = document.getElementById('styleToggle');
    if (!styleToggle) return;

    // L'icône vit dans un conteneur dédié : le bouton peut être enveloppé par le moteur Liquid Glass
    const icon = styleToggle.querySelector('.toggle-icon');

    // L'icône annonce le style vers lequel on bascule (comme le toggle clair/sombre)
    function renderToggle(isLiquid) {
        icon.innerHTML = '<i class="fa-solid ' + (isLiquid ? 'fa-cube' : 'fa-droplet') + '" aria-hidden="true"></i>';
        styleToggle.setAttribute('aria-pressed', String(isLiquid));
    }

    function applyStyle(isLiquid) {
        document.body.classList.toggle(LIQUID_CLASS, isLiquid);
        renderToggle(isLiquid);
    }

    applyStyle(localStorage.getItem(STORAGE_KEY) === LIQUID);

    styleToggle.addEventListener('click', function () {
        const isLiquid = !document.body.classList.contains(LIQUID_CLASS);
        applyStyle(isLiquid);
        localStorage.setItem(STORAGE_KEY, isLiquid ? LIQUID : NEUMORPHIC);
    });
})();
