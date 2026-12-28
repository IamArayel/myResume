// 1. Ciblage de l'élément HTML
const motConfetti = document.getElementById('confettis');

// 2. Initialisation des variables pour les confettis
let animationFrameId = null;
const duration = 0.75 * 1000; // 2 secondes de confettis
const defaults = {
    startVelocity: 10,
    spread: 360, // Angle maximal de dispersion des confettis
    ticks: 60,
    zIndex: 99999,
    shapes: ['star']
};

// 3. Fonction pour lancer les confettis en continu
function launchConfetti() {
    // Si l'animation est déjà lancée, ne rien faire
    if (animationFrameId) return;

    // Fonction qui tire les confettis jusqu'à ce que la durée soit écoulée
    const animationEnd = Date.now() + duration;

    function frame() {
        const timeLeft = animationEnd - Date.now();
        // Le scalar est utilisé pour diminuer progressivement la quantité
        const currentScalar = Math.max(0.3, timeLeft / duration);

        // Calcul de la position de l'élément
        const rect = motConfetti.getBoundingClientRect();

        // Position de l'origine (Normalisée entre 0 et 1)
        const leftOriginX = rect.left / window.innerWidth;
        const rightOriginX = rect.right / window.innerWidth;
        // Place l'origine au centre vertical de l'élément
        const originY = (rect.top + rect.height / 2) / window.innerHeight;

        // Tir 1 (Gauche)
        confetti(Object.assign({}, defaults, {
            particleCount: 1,
            origin: { x: leftOriginX, y: originY },
            colors: ['#F3B603'],
            scalar: currentScalar, // Utilisation du scalar dynamique
        }));

        // Tir 2 (Droite)
        confetti(Object.assign({}, defaults, {
            particleCount: 1,
            origin: { x: rightOriginX, y: originY },
            colors: ['#32E0A8'],
            scalar: currentScalar, // Utilisation du scalar dynamique
        }));

        // Tir 3 (Droite)
        confetti(Object.assign({}, defaults, {
            particleCount: 1,
            origin: { x: rightOriginX, y: originY },
            colors: ['#2E2E4D'],
            scalar: currentScalar, // Utilisation du scalar dynamique
        }));

        // Continuer l'animation si le temps n'est pas écoulé
        if (timeLeft > 0) {
            animationFrameId = requestAnimationFrame(frame);
        } else {
            animationFrameId = null;
        }
    }

    animationFrameId = requestAnimationFrame(frame);
}

// 4. Fonction pour arrêter/réinitialiser l'animation (bad case)
function stopConfetti() {
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

// 5. Ajoute les écouteurs d'événements
motConfetti.addEventListener('mouseover', launchConfetti);
motConfetti.addEventListener('focus', launchConfetti);
motConfetti.addEventListener('mouseout', stopConfetti);
motConfetti.addEventListener('blur', stopConfetti);
