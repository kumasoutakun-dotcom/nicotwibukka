// Material Web components are registered before the legacy application scripts run.
// esm.run bundles individual entry points separately, which can register shared
// elements (such as md-ripple) more than once. Load the documented all.js bundle
// once so every component shares the same module graph.
const legacyScripts = [
    'https://www.gstatic.com/firebasejs/9.6.1/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/9.6.1/firebase-auth-compat.js',
    'https://www.gstatic.com/firebasejs/9.6.1/firebase-database-compat.js',
    'https://cdnjs.cloudflare.com/ajax/libs/dompurify/2.3.6/purify.min.js',
    'utils.js',
    'layout.js',
    'ranking.js',
    'settings.js?v=20261201-material-web-sidebarfix',
    'timeline.js?v=20261201-material-web-sidebarfix',
    'comments.js',
    'firebase.js?v=20261201-material-web-sidebarfix',
    'polls.js?v=20261201-material-web-sidebarfix'
];

function loadClassicScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.async = false;
        script.onload = resolve;
        script.onerror = () => reject(new Error('Failed to load script: ' + src));
        document.body.appendChild(script);
    });
}

try {
    // esm.run recommends the single all.js entry point when using its CDN.
    // Importing many component entry points independently can duplicate shared
    // registrations and abort the entire module initialization.
    await import('@material/web/all.js');

    await Promise.all([
        customElements.whenDefined('md-filled-button'),
        customElements.whenDefined('md-outlined-button'),
        customElements.whenDefined('md-filled-tonal-button'),
        customElements.whenDefined('md-outlined-text-field'),
        customElements.whenDefined('md-outlined-select'),
        customElements.whenDefined('md-select-option'),
        customElements.whenDefined('md-tabs'),
        customElements.whenDefined('md-primary-tab'),
        customElements.whenDefined('md-checkbox'),
        customElements.whenDefined('md-radio'),
        customElements.whenDefined('md-slider'),
        customElements.whenDefined('md-fab')
    ]);

    for (const src of legacyScripts) {
        await loadClassicScript(src);
    }

    // Bind the Material Web FAB after component registration and legacy DOM initialization.
    // This keeps the utility panel independent from settings.js initialization side effects.
    const utilityToggle = document.getElementById('utilitySidebarToggle');
    const utilityContent = document.getElementById('utilitySidebarContent');
    if (utilityToggle && utilityContent) {
        utilityToggle.addEventListener('click', () => {
            const opening = utilityContent.hidden;
            utilityContent.hidden = !opening;
            utilityToggle.setAttribute('aria-expanded', String(opening));
            utilityToggle.setAttribute(
                'aria-label',
                opening ? '表示設定を閉じる' : '表示設定を開く'
            );
        });
    }
} catch (error) {
    console.error('Material Webまたはアプリスクリプトの読み込みに失敗しました。', error);
    const warning = document.getElementById('usageWarning');
    if (warning) {
        warning.style.display = 'block';
        warning.textContent = '画面部品またはアプリの読み込みに失敗しました。通信状態を確認して再読み込みしてください。';
    }
}
