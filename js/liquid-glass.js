// Réfraction Liquid Glass (librairie quick-liquid) sur les contrôles et les panneaux.
// Actif uniquement quand body porte la classe "liquid-style" ; suit le mode clair/sombre.
// Amélioration progressive : si ce module ne charge pas, le rendu CSS de css/liquid-glass.css reste en place.
import { LiquidGlassEngine } from 'https://cdn.jsdelivr.net/npm/quick-liquid@0.2.0/dist/index.mjs';

const LIQUID_CLASS = 'liquid-style';
const DARK_CLASS = 'dark-mode';
const ENHANCED_CLASS = 'is-liquid-glass';

// Verre clair à forte lentille : les rayons de fond se tordent et se diffractent sur les bords
const TARGETS = [
    {
        // Contrôles de 50px de haut : un rayon de 25px donne une pilule (ou un cercle pour les toggles)
        selector: '.theme-toggle-btn, .button-tab, #download-cv-btn',
        config: { material: 'clear', quality: 'high', borderRadius: 25, refractionStrength: 30, chromaticAberration: 0.4 },
        liquidPress: true,
    },
    {
        // Panneaux de contenu : verre transparent (ni dépoli ni teinte), forte lentille sur les bords
        selector: '.tl-neu, .project-card, #tab-cv .cv-left, #tab-cv .col-lg-9 > section',
        config: { material: 'clear', quality: 'medium', borderRadius: 14, blur: 0.5, tintOpacity: 0.01, refractionStrength: 44, bezelWidth: 36, thickness: 30, chromaticAberration: 0.5 },
        liquidPress: false,
    },
];

const engines = new Map();

function currentAppearance() {
    return document.body.classList.contains(DARK_CLASS) ? 'dark' : 'light';
}

function mountEngines() {
    const appearance = currentAppearance();
    TARGETS.forEach(function (target) {
        document.querySelectorAll(target.selector).forEach(function (element) {
            if (engines.has(element)) return;
            const engine = new LiquidGlassEngine(element, Object.assign({}, target.config, { appearance: appearance }));
            if (target.liquidPress) engine.enableLiquidPress();
            element.classList.add(ENHANCED_CLASS);
            engines.set(element, engine);
        });
    });
}

function unmountEngines() {
    engines.forEach(function (engine, element) {
        engine.destroy();
        element.classList.remove(ENHANCED_CLASS);
    });
    engines.clear();
}

function syncAppearance() {
    const appearance = currentAppearance();
    engines.forEach(function (engine) {
        engine.updateConfig({ appearance: appearance });
    });
}

function syncWithBodyClasses() {
    if (document.body.classList.contains(LIQUID_CLASS)) {
        mountEngines();
        syncAppearance();
    } else {
        unmountEngines();
    }
}

// Les toggles ne font que changer les classes de body : on s'y abonne sans couplage direct
new MutationObserver(syncWithBodyClasses).observe(document.body, { attributes: true, attributeFilter: ['class'] });
syncWithBodyClasses();
