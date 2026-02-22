// Configuration and Constants - Optimized
const CONFIG = {
    // File Settings
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf', 'image/webp'],
    ALLOWED_EXTENSIONS: ['.pdf', '.jpg', '.jpeg', '.png', '.docx', '.webp'],
    
    // Compression Settings
    COMPRESSION_QUALITY: 0.8,
    COMPRESSION_THRESHOLD: 2 * 1024 * 1024, // 2MB - compress if larger
    
    // Signature Settings
    SIGNATURE_DEFAULTS: {
        penColor: '#000000',
        penSize: 2,
        minWidth: 0.5,
        maxWidth: 2.5,
        minDistance: 5,
        backgroundColor: '#f0f4f8'
    },
    
    // Canvas Settings
    CANVAS_HEIGHT: 300,
    CANVAS_MIN_WIDTH: 100,
    CANVAS_PADDING: 30,
    
    // History Settings
    MAX_HISTORY_ITEMS: 50,
    HISTORY_RETENTION_DAYS: 30,
    
    // Performance Settings
    RESIZE_DEBOUNCE_MS: 250,
    STROKE_COUNT_DEBOUNCE_MS: 100,
    EVENT_THROTTLE_MS: 16, // Matches 60FPS
    
    // UI Settings
    NOTIFICATION_DURATION: 3000,
    ANIMATION_DURATION: 300,
    
    // Storage Keys
    STORAGE_KEYS: {
        DOCS_PROCESSED: 'docsProcessed',
        SIGNATURES_CREATED: 'signaturesCreated',
        DARK_MODE: 'darkMode',
        DEFAULT_PEN_COLOR: 'defaultPenColor',
        DEFAULT_PEN_SIZE: 'defaultPenSize',
        AUTO_DOWNLOAD: 'autoDownload',
        SHOW_TIMESTAMP: 'showTimestamp',
        ENABLE_HISTORY: 'enableHistory',
        SIGNATURE_HISTORY: 'signatureHistory',
        STATISTICS: 'statistics',
        LAST_UPLOAD_SIZE: 'lastUploadSize'
    },
    
    // Default Settings
    DEFAULT_SETTINGS: {
        autoDownload: true,
        showTimestamp: true,
        enableHistory: true,
        darkMode: false,
        enableNotifications: true,
        enableAnimations: true
    },
    
    // Signature Position Presets
    SIGNATURE_POSITIONS: {
        'bottom-right': { top: 'auto', right: 20, bottom: 20, left: 'auto' },
        'bottom-left': { top: 'auto', right: 'auto', bottom: 20, left: 20 },
        'top-right': { top: 20, right: 20, bottom: 'auto', left: 'auto' },
        'top-left': { top: 20, right: 'auto', bottom: 'auto', left: 20 },
        'center': { top: '50%', right: 'auto', bottom: 'auto', left: '50%' }
    }
};

// Feature Flags - Enable/Disable Features
const FEATURES = {
    ENABLE_ZOOM: true,
    ENABLE_POSITIONING: true,
    ENABLE_UNDO: true,
    ENABLE_HISTORY: true,
    ENABLE_DARK_MODE: true,
    ENABLE_SETTINGS: true,
    ENABLE_STATISTICS: true,
    ENABLE_PDF_EXPORT: false, // Requires jsPDF library
    ENABLE_PRINT: true,
    ENABLE_COMPRESSION: true,
    ENABLE_OFFLINE: true, // Service Worker support
    ENABLE_INDEXEDDB: true // Offline signature storage
};

// Messages - User Feedback
const MESSAGES = {
    SUCCESS: {
        FILE_LOADED: 'Document loaded successfully!',
        FILE_COMPRESSED: 'Image compressed successfully!',
        SIGNATURE_ACCEPTED: 'Signature accepted! Ready to apply.',
        DOCUMENT_SIGNED: 'Document signed and ready to download!',
        DOCUMENT_DOWNLOADED: 'Document downloaded successfully!',
        DOCUMENT_PRINTED: 'Document sent to printer!',
        SETTINGS_SAVED: 'Settings saved!',
        HISTORY_CLEARED: 'History cleared!',
        DOCUMENT_REMOVED: 'Document removed from history!'
    },
    ERROR: {
        INVALID_FILE_TYPE: 'Please select a valid image or PDF file (JPG, PNG, WebP, PDF)',
        FILE_TOO_LARGE: `File size must be less than ${(CONFIG.MAX_FILE_SIZE / 1024 / 1024)}MB`,
        NO_FILE_SELECTED: 'Please select a document first',
        EMPTY_SIGNATURE: 'Please draw a signature before proceeding',
        NO_DOCUMENT: 'No signed document available for download',
        NO_IMAGE_DATA: 'Failed to load image data',\n        FILE_READ_FAILED: 'Failed to read file. Please try again.',\n        CANVAS_ERROR: 'Canvas initialization failed',\n        BROWSER_NOT_SUPPORTED: 'Your browser does not support this feature',\n        COMPRESSION_FAILED: 'Image compression failed, using original',\n        HISTORY_SAVE_FAILED: 'Failed to save to history'\n    },\n    WARNING: {\n        LARGE_FILE: 'File is large and may take time to process',\n        CLEAR_DATA: 'This will permanently delete all saved data. This cannot be undone.',\n        NO_UNDO_AVAILABLE: 'Nothing to undo',\n        OFFLINE_MODE: 'You are offline. Changes will be saved locally.'\n    },\n    INFO: {\n        PROCESSING: 'Processing image...',\n        COMPRESSING: 'Compressing image for better performance...',\n        COMBINING: 'Applying signature to document...'\n    }\n};\n\n// Environment Detection\nconst ENVIRONMENT = {\n    isOnline: navigator.onLine,\n    isLocalhost: window.location.hostname === 'localhost',\n    isMobile: /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent),\n    isTouch: () => {\n        return (('ontouchstart' in window) ||\n                (navigator.maxTouchPoints > 0) ||\n                (navigator.msMaxTouchPoints > 0));\n    },\n    isSSL: window.location.protocol === 'https:',\n    supportsWorkers: typeof(Worker) !== 'undefined',\n    supportsIndexedDB: !!window.indexedDB,\n    supportsServiceWorker: 'serviceWorker' in navigator,\n    supportsWebAssembly: typeof(WebAssembly) !== 'undefined'\n};\n\n// Export for use in modules\nif (typeof module !== 'undefined' && module.exports) {\n    module.exports = { CONFIG, FEATURES, MESSAGES, ENVIRONMENT };\n}\n