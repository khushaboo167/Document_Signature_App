// Configuration and Constants
const CONFIG = {
    // File Settings
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'],
    ALLOWED_EXTENSIONS: ['.pdf', '.jpg', '.jpeg', '.png', '.docx'],
    
    // Signature Settings
    SIGNATURE_DEFAULTS: {
        penColor: '#000000',
        penSize: 2,
        minWidth: 0.5,
        maxWidth: 2.5,
        minDistance: 5,
        backgroundColor: '#ffffff'
    },
    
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
        ENABLE_HISTORY: 'enableHistory'
    },
    
    // Default Settings
    DEFAULT_SETTINGS: {
        autoDownload: true,
        showTimestamp: true,
        enableHistory: true,
        darkMode: false
    }
};

// Feature Flags
const FEATURES = {
    ENABLE_ZOOM: true,
    ENABLE_POSITIONING: true,
    ENABLE_UNDO: true,
    ENABLE_HISTORY: true,
    ENABLE_DARK_MODE: true,
    ENABLE_SETTINGS: true,
    ENABLE_STATISTICS: true,
    ENABLE_PDF_EXPORT: false, // Requires additional library
    ENABLE_PRINT: true
};

// Messages
const MESSAGES = {
    SUCCESS: {
        FILE_LOADED: 'Document loaded successfully!',
        SIGNATURE_ACCEPTED: 'Signature applied successfully!',
        DOCUMENT_SIGNED: 'Document signed and ready to download!',
        DOCUMENT_DOWNLOADED: 'Document downloaded successfully!',
        DOCUMENT_PRINTED: 'Document sent to printer!',
        SETTINGS_SAVED: 'Settings saved!'
    },
    ERROR: {
        INVALID_FILE_TYPE: 'Please select a valid image or PDF file',
        FILE_TOO_LARGE: 'File size must be less than 10MB',
        NO_FILE_SELECTED: 'Please select a document first',
        EMPTY_SIGNATURE: 'Please draw a signature',
        NO_DOCUMENT: 'No signed document available',
        BROWSER_NOT_SUPPORTED: 'Your browser does not support this feature'
    },
    WARNING: {
        LARGE_FILE: 'File is large and may take time to process',
        CLEAR_DATA: 'This will permanently delete all saved data'
    }
};
