/* ==========================================================================
   INTERATTIVITÀ E COMPORTAMENTI DINAMICI - JS VANILLA
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // Inizializza i moduli principali
    initThemeToggle();
    initMobileMenu();
    initScrollHeader();
    initActiveNavLinks();
    initScrollReveal();
    initSubjectFilters();
    initContactForm();
});

/* --------------------------------------------------------------------------
   1. GESTIONE DEL TEMA (DARK / LIGHT TOGGLE)
   -------------------------------------------------------------------------- */
function initThemeToggle() {
    const themeBtn = document.querySelector('.theme-toggle-btn');
    if (!themeBtn) return;

    // Controlla preferenza salvata o impostazioni di sistema
    const savedTheme = localStorage.getItem('theme');
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;

    if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
        document.body.classList.add('light-theme');
    }

    themeBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        
        // Salva la scelta dell'utente
        if (document.body.classList.contains('light-theme')) {
            localStorage.setItem('theme', 'light');
        } else {
            localStorage.setItem('theme', 'dark');
        }
    });
}

/* --------------------------------------------------------------------------
   2. MENU MOBILE RESPONSIVE (HAMBURGER)
   -------------------------------------------------------------------------- */
function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!hamburger || !navMenu) return;

    // Toggle menu
    hamburger.addEventListener('click', (e) => {
        e.stopPropagation();
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Chiudi il menu quando si clicca un link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Chiudi il menu cliccando all'esterno
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !hamburger.contains(e.target)) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
}

/* --------------------------------------------------------------------------
   3. SCROLL HEADER EFFECT
   -------------------------------------------------------------------------- */
function initScrollHeader() {
    const header = document.querySelector('.header-glass');
    if (!header) return;

    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Controllo iniziale al caricamento
}

/* --------------------------------------------------------------------------
   4. EVIDENZIAZIONE LINK ATTIVO NELLA NAVIGAZIONE
   -------------------------------------------------------------------------- */
function initActiveNavLinks() {
    const navLinks = document.querySelectorAll('.nav-link');
    if (navLinks.length === 0) return;

    const currentPath = window.location.pathname;
    const currentFile = currentPath.substring(currentPath.lastIndexOf('/') + 1);

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        
        // Corrispondenza esatta o default su index.html per la home
        if (currentFile === href || (currentFile === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }

        // Se siamo su index.html e clicchiamo un'ancora, gestisci lo scorrimento
        if (href.startsWith('#') && (currentFile === 'index.html' || currentFile === '')) {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = href.substring(1);
                const targetEl = document.getElementById(targetId);
                if (targetEl) {
                    const offset = 90; // Spazio per l'header fisso
                    const bodyRect = document.body.getBoundingClientRect().top;
                    const elementRect = targetEl.getBoundingClientRect().top;
                    const elementPosition = elementRect - bodyRect;
                    const offsetPosition = elementPosition - offset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        }
    });
}

/* --------------------------------------------------------------------------
   5. ANIMAZIONI SCROLL REVEAL (INTERSECTION OBSERVER)
   -------------------------------------------------------------------------- */
function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    if (reveals.length === 0) return;

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15 // Rivela quando il 15% dell'elemento è visibile
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                observer.unobserve(entry.target); // Ferma l'osservazione dopo la prima apparizione
            }
        });
    }, observerOptions);

    reveals.forEach(el => observer.observe(el));
}

/* --------------------------------------------------------------------------
   6. FILTRI INTERATTIVI MATERIE (MATERIE.HTML)
   -------------------------------------------------------------------------- */
function initSubjectFilters() {
    const filterButtons = document.querySelectorAll('.tab-btn');
    const subjectCards = document.querySelectorAll('.subject-card');

    if (filterButtons.length === 0 || subjectCards.length === 0) return;

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filterValue = button.getAttribute('data-filter');

            // Rimuovi classe active da tutti i bottoni e aggiungila al corrente
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            subjectCards.forEach(card => {
                const category = card.getAttribute('data-category');

                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                    // Re-innesca l'animazione di entrata
                    card.style.animation = 'none';
                    card.offsetHeight; // Trigger reflow per resettare animazione
                    card.style.animation = 'fade-in 0.5s ease forwards';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

/* --------------------------------------------------------------------------
   7. FORM DI CONTATTO INTERATTIVO (VALIDAZIONE E SIMULAZIONE INVIO)
   -------------------------------------------------------------------------- */
function initContactForm() {
    const form = document.getElementById('personal-contact-form');
    if (!form) return;

    const nameInput = document.getElementById('cont-nome');
    const emailInput = document.getElementById('cont-email');
    const messageInput = document.getElementById('cont-messaggio');
    const statusAlert = document.getElementById('form-status-alert');

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isValid = true;

        // Reset errori precedenti
        document.querySelectorAll('.form-group').forEach(grp => grp.classList.remove('has-error'));
        statusAlert.style.display = 'none';
        statusAlert.className = 'form-status-alert';

        // Validazione Nome
        if (nameInput.value.trim() === '') {
            showInputError(nameInput, 'Il nome e cognome sono obbligatori.');
            isValid = false;
        }

        // Validazione Email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailInput.value.trim() === '') {
            showInputError(emailInput, 'L\'indirizzo email è obbligatorio.');
            isValid = false;
        } else if (!emailRegex.test(emailInput.value.trim())) {
            showInputError(emailInput, 'Inserisci un indirizzo email valido.');
            isValid = false;
        }

        // Validazione Messaggio
        if (messageInput.value.trim() === '') {
            showInputError(messageInput, 'Il testo del messaggio è obbligatorio.');
            isValid = false;
        } else if (messageInput.value.trim().length < 10) {
            showInputError(messageInput, 'Il messaggio deve contenere almeno 10 caratteri.');
            isValid = false;
        }

        if (isValid) {
            // Se il form è valido, simula un invio premium
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            
            // Stato di caricamento
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <svg class="spinner" width="20" height="20" viewBox="0 0 50 50" style="animation: rotate 2s linear infinite; margin-right: 8px;">
                    <circle class="path" cx="25" cy="25" r="20" fill="none" stroke-width="5" stroke="currentColor" stroke-linecap="round" style="stroke-dasharray: 1, 150; stroke-dashoffset: 0; animation: dash 1.5s ease-in-out infinite;"></circle>
                </svg> Invio in corso...
            `;

            // Aggiungi stili CSS temporanei per lo spinner se non presenti
            if (!document.getElementById('spinner-style')) {
                const style = document.createElement('style');
                style.id = 'spinner-style';
                style.innerHTML = `
                    @keyframes rotate { 100% { transform: rotate(360deg); } }
                    @keyframes dash {
                        0% { stroke-dasharray: 1, 150; stroke-dashoffset: 0; }
                        50% { stroke-dasharray: 90, 150; stroke-dashoffset: -35; }
                        100% { stroke-dasharray: 90, 150; stroke-dashoffset: -124; }
                    }
                `;
                document.head.appendChild(style);
            }

            // Simula ritardo di rete (1.5 secondi)
            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnText;

                // Mostra successo
                statusAlert.textContent = 'Messaggio inviato con successo! Ti ricontatterò al più presto.';
                statusAlert.classList.add('success');
                statusAlert.style.display = 'block';

                // Reset campi form
                form.reset();
            }, 1500);
        }
    });

    function showInputError(input, message) {
        const group = input.closest('.form-group');
        if (!group) return;

        group.classList.add('has-error');
        const errorEl = group.querySelector('.error-msg');
        if (errorEl) {
            errorEl.textContent = message;
        }
    }
}
