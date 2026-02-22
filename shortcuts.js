// Keyboard Shortcuts & Accessibility
const Shortcuts = {
    // Keyboard shortcuts map
    shortcuts: {
        'Escape': 'closeCurrentModal',
        'Ctrl+Z': 'undoSignature',
        'Ctrl+Shift+Z': 'redoSignature',
        'Ctrl+S': 'downloadDocument',
        'Ctrl+P': 'printDocument',
        'Ctrl+N': 'startNewDocument',
        'Ctrl+/': 'showHelp',
        'Alt+D': 'toggleDarkMode',
        'Alt+S': 'openSettings'
    },

    // Initialize keyboard shortcuts
    init: () => {
        document.addEventListener('keydown', (e) => {
            const key = Shortcuts.getKeyCombo(e);
            Shortcuts.handleKeypress(key, e);
        });
        
        console.log('⌨️ Keyboard shortcuts enabled');
    },

    // Get key combination
    getKeyCombo: (e) => {
        const keys = [];
        if (e.ctrlKey) keys.push('Ctrl');
        if (e.shiftKey) keys.push('Shift');
        if (e.altKey) keys.push('Alt');
        if (e.metaKey) keys.push('Meta');
        keys.push(e.key.toUpperCase());
        return keys.join('+');
    },

    // Handle keyboard input
    handleKeypress: (key, e) => {
        switch(key) {
            case 'Escape':
                document.getElementById('settingsModal').style.display = 'none';
                break;
            case 'Ctrl+Z':
                e.preventDefault();
                undoSignature();
                break;
            case 'Ctrl+S':
                e.preventDefault();
                downloadDocument();
                break;
            case 'Ctrl+P':
                e.preventDefault();
                printDocument();
                break;
            case 'Ctrl+N':
                e.preventDefault();
                startOver();
                break;
            case 'Alt+D':
                e.preventDefault();
                toggleDarkMode();
                break;
            case 'Alt+S':
                e.preventDefault();
                openSettings();
                break;
        }
    },

    // Show help overlay
    showHelp: () => {
        const helpText = `
⌨️ KEYBOARD SHORTCUTS:
━━━━━━━━━━━━━━━━━━━━━━━
ESC         - Close modal
Ctrl+Z      - Undo signature
Ctrl+S      - Download document
Ctrl+P      - Print document
Ctrl+N      - New document
Alt+D       - Toggle dark mode
Alt+S       - Open settings
        `;
        alert(helpText);
    }
};

// Accessibility Module
const Accessibility = {
    // ARIA labels and roles
    addAriaLabels: () => {
        document.querySelectorAll('[role="button"]').forEach(btn => {
            if (!btn.hasAttribute('aria-label')) {
                btn.setAttribute('aria-label', btn.textContent || btn.title);
            }
        });
    },

    // Focus management
    manageFocus: () => {
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                document.body.classList.add('focus-visible');
            }
        });
    },

    // High contrast mode
    detectHighContrast: () => {
        if (window.matchMedia('(prefers-contrast: more)').matches) {
            document.documentElement.style.setProperty('--primary-color', '#0000ff');
            document.documentElement.style.setProperty('--border-color', '#000000');
        }
    },

    // Reduced motion
    detectReducedMotion: () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.documentElement.style.setProperty('--transition', 'none');
        }
    },

    // Initialize accessibility features
    init: () => {
        Accessibility.addAriaLabels();
        Accessibility.manageFocus();
        Accessibility.detectHighContrast();
        Accessibility.detectReducedMotion();
        console.log('♿ Accessibility features initialized');
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    Shortcuts.init();
    Accessibility.init();
});
