// Enhanced Document Signature App - Main Script
let signaturePadInstance = null;
let selectedFile = null;
let uploadedImage = null;
let currentZoom = 1;
let signatureHistory = [];

// Cache for stroke element
let strokeElement = null;

// Cache DOM elements for performance
const DOM = {
    canvas: null,
    uploadArea: null,
    fileInput: null,
    clearFileBtn: null,
    penColor: null,
    penSize: null,
    penSizeDisplay: null,
    fileInfo: null,
    fileName: null,
    fileSize: null,
    documentSection: null,
    signatureSection: null,
    positioningSection: null,
    resultSection: null,
    historySection: null,
    settingsModal: null,
    documentDetailsModal: null,
    notification: null,
    
    // Cache all elements
    init: function() {
        this.canvas = document.getElementById('signaturePad');
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.clearFileBtn = document.getElementById('clearFile');
        this.penColor = document.getElementById('penColor');
        this.penSize = document.getElementById('penSize');
        this.penSizeDisplay = document.getElementById('penSizeDisplay');
        this.fileInfo = document.getElementById('fileInfo');
        this.fileName = document.getElementById('fileName');
        this.fileSize = document.getElementById('fileSize');
        this.documentSection = document.getElementById('documentSection');
        this.signatureSection = document.getElementById('signatureSection');
        this.positioningSection = document.getElementById('positioningSection');
        this.resultSection = document.getElementById('resultSection');
        this.historySection = document.getElementById('historySection');
        this.settingsModal = document.getElementById('settingsModal');
        this.documentDetailsModal = document.getElementById('documentDetailsModal');
        this.notification = document.getElementById('notification');
    }
};

// Error handler
const ErrorHandler = {
    handle: function(error, context = 'Error') {
        console.error(`❌ ${context}:`, error);
        Utils.notify.error(`${context}: ${error.message || error}`);
    }
};

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    try {
        DOM.init();
        initializeApp();
    } catch (error) {
        ErrorHandler.handle(error, 'Initialization failed');
    }
});

function initializeApp() {
    try {
        loadSettings();
        initializeEventListeners();
        initializeSignaturePad();
        Utils.stats.updateStats();
        checkDarkMode();
        refreshHistoryDisplay();
    } catch (error) {
        ErrorHandler.handle(error, 'App initialization');
    }
}

function initializeEventListeners() {
    try {
        // Upload Area
        DOM.uploadArea?.addEventListener('click', () => DOM.fileInput?.click());
        DOM.uploadArea?.addEventListener('dragover', handleDragOver);
        DOM.uploadArea?.addEventListener('dragleave', handleDragLeave);
        DOM.uploadArea?.addEventListener('drop', handleDrop);
        DOM.fileInput?.addEventListener('change', handleFileSelect);
        DOM.clearFileBtn?.addEventListener('click', clearFile);
        
        // View Controls
        document.getElementById('zoomIn')?.addEventListener('click', zoomIn);
        document.getElementById('zoomOut')?.addEventListener('click', zoomOut);
        document.getElementById('resetZoom')?.addEventListener('click', resetZoom);
        
        // Signature Controls
        document.getElementById('clearSignature')?.addEventListener('click', clearSignature);
        document.getElementById('undoSignature')?.addEventListener('click', undoSignature);
        document.getElementById('acceptSignature')?.addEventListener('click', acceptSignature);
        
        // Pen Controls with debouncing
        DOM.penColor?.addEventListener('change', (e) => {
            if (signaturePadInstance) {
                signaturePadInstance.penColor = e.target.value;
                updatePenPreview(DOM.penSize?.value || 2, e.target.value);
            }
        });
        
        DOM.penSize?.addEventListener('input', (e) => {
            const size = e.target.value;
            if (DOM.penSizeDisplay) DOM.penSizeDisplay.textContent = size;
            if (signaturePadInstance) {
                signaturePadInstance.minWidth = 0.5 * size;
                signaturePadInstance.maxWidth = 2.5 * size;
                updatePenPreview(size, DOM.penColor?.value || '#000000');
            }
        });
        
        // Result Controls
        document.getElementById('downloadDocument')?.addEventListener('click', downloadDocument);
        document.getElementById('downloadPDF')?.addEventListener('click', downloadPDF);
        document.getElementById('printDocument')?.addEventListener('click', printDocument);
        document.getElementById('startOver')?.addEventListener('click', startOver);
        
        // Positioning Controls
        document.getElementById('backToSign')?.addEventListener('click', backToSign);
        document.getElementById('applySignature')?.addEventListener('click', applySignatureAtPosition);
        
        // Settings
        document.getElementById('settingsBtn')?.addEventListener('click', openSettings);
        document.getElementById('closeSettings')?.addEventListener('click', closeSettings);
        document.getElementById('darkModeToggle')?.addEventListener('click', toggleDarkMode);
        document.getElementById('clearHistory')?.addEventListener('click', clearAllData);
        
        // History Controls
        document.getElementById('refreshHistory')?.addEventListener('click', refreshHistoryDisplay);
        document.getElementById('clearHistoryBtn')?.addEventListener('click', confirmClearHistory);
        document.getElementById('closeDocDetails')?.addEventListener('click', () => {
            if (DOM.documentDetailsModal) DOM.documentDetailsModal.style.display = 'none';
        });
        
        // Position Guides
        document.querySelectorAll('.guide-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.guide-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                showSignatureGuide(e.target.dataset.position);
            });
        });
        
        // Modal close on background click
        window.addEventListener('click', (e) => {
            if (e.target === DOM.settingsModal) closeSettings();
            if (e.target === DOM.documentDetailsModal) DOM.documentDetailsModal.style.display = 'none';
        });
    } catch (error) {
        ErrorHandler.handle(error, 'Event listeners initialization');
    }
}

function initializeSignaturePad() {
    const canvas = document.getElementById('signaturePad');
    if (!canvas) return;
    
    // Set proper canvas dimensions
    const wrapper = canvas.parentElement;
    const wrapperWidth = wrapper.offsetWidth - 30; // Account for padding
    const wrapperHeight = 300; // Fixed height
    
    // Set canvas display size
    canvas.style.width = wrapperWidth + 'px';
    canvas.style.height = wrapperHeight + 'px';
    
    // Set internal resolution
    canvas.width = wrapperWidth;
    canvas.height = wrapperHeight;
    
    signaturePadInstance = new SignaturePad(canvas, {
        backgroundColor: '#f0f4f8',
        penColor: '#000000',
        throttle: 16,
        minWidth: 0.5,
        maxWidth: 5,
        velocityFilterWeight: 0.7,
        minDistance: 5,
        dotSize: function () {
            return (this.minWidth + this.maxWidth) / 2;
        }
    });

    // Redraw on window resize
    window.addEventListener('resize', () => {
        setTimeout(resizeSignaturePad, 100);
    });
    
    // Enable canvas focus
    canvas.setAttribute('tabindex', '0');
    canvas.style.outline = 'none';
    
    // Track strokes
    canvas.addEventListener('mouseup', () => updateStrokeCount());
    canvas.addEventListener('touchend', () => updateStrokeCount());
    canvas.addEventListener('pointerup', () => updateStrokeCount());
}

function resizeSignaturePad() {
    try {
        const canvas = DOM.canvas;
        if (!canvas || !signaturePadInstance) return;
        
        const wrapper = canvas.parentElement;
        if (!wrapper) return;
        
        const newWidth = Math.max(wrapper.offsetWidth - 30, 100); // Minimum 100px
        const newHeight = 300;
        
        // Skip if size hasn't changed
        if (canvas.width === newWidth && canvas.height === newHeight) return;
        
        // Store and restore drawing efficiently
        const imageData = signaturePadInstance.toDataURL();
        
        // Update canvas dimensions
        canvas.style.width = newWidth + 'px';
        canvas.style.height = newHeight + 'px';
        canvas.width = newWidth;
        canvas.height = newHeight;
        
        // Restore drawing with error handling
        if (imageData && imageData.length > 100) {
            const img = new Image();
            img.onload = () => {
                try {
                    const ctx = canvas.getContext('2d');
                    if (ctx) ctx.drawImage(img, 0, 0);
                } catch (e) {
                    console.warn('Canvas restore warning:', e);
                }
            };
            img.onerror = () => console.warn('Failed to restore canvas image');
            img.src = imageData;
        }
    } catch (error) {
        ErrorHandler.handle(error, 'Canvas resize');
    }
}

function updateStrokeCount() {
    try {
        if (!signaturePadInstance) return;
        
        if (!strokeElement) {
            strokeElement = document.getElementById('strokeCount');
        }
        
        if (strokeElement) {
            const count = Math.ceil((signaturePadInstance.points.length || 0) / 50);
            strokeElement.textContent = count + ' strokes';
        }
    } catch (error) {
        console.warn('Stroke count update error:', error);
    }
}

function updatePenPreview(size, color) {
    try {
        const penSizeDisplay = DOM.penSizeDisplay;
        if (!penSizeDisplay) return;
        
        // Apply visual updates efficiently
        penSizeDisplay.style.cssText = `
            color: ${color};
            font-size: ${(0.8 + size * 0.1)}rem;
            font-weight: bold;
        `;
        penSizeDisplay.title = `Pen: ${size}px`;
    } catch (error) {
        console.warn('Pen preview error:', error);
    }
}

// File Handling
function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = '#2563eb';
    e.currentTarget.style.background = 'rgba(37, 99, 235, 0.15)';
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = '';
    e.currentTarget.style.background = '';
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.style.borderColor = '';
    e.currentTarget.style.background = '';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        document.getElementById('fileInput').files = files;
        handleFileSelect({ target: document.getElementById('fileInput') });
    }
}

function handleFileSelect(e) {
    try {
        const file = e.target.files?.[0];
        if (!file) {
            console.warn('No file selected');
            return;
        }
        
        console.log('File selected:', file.name, file.type, file.size);
        
        // Validate file
        if (!Utils.file.isValidFile(file)) {
            if (file.size > CONFIG.MAX_FILE_SIZE) {
                Utils.notify.error(MESSAGES.ERROR.FILE_TOO_LARGE);
            } else {
                Utils.notify.error(MESSAGES.ERROR.INVALID_FILE_TYPE);
            }
            console.warn('File validation failed');
            return;
        }
        
        selectedFile = file;
        
        // Update file info
        const fileNameEl = document.getElementById('fileName');
        const fileSizeEl = document.getElementById('fileSize');
        const fileInfoEl = document.getElementById('fileInfo');
        
        if (fileNameEl) fileNameEl.textContent = file.name;
        if (fileSizeEl) fileSizeEl.textContent = Utils.file.getFileSize(file.size);
        if (fileInfoEl) fileInfoEl.style.display = 'flex';
        
        // Show loading state
        Utils.notify.success('Processing image...');
        
        // Read and display file
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                let imageUrl = event.target.result;
                
                // Compress image if it's too large
                if (file.size > 2 * 1024 * 1024) { // > 2MB
                    Optimizer.compression.compressImage(imageUrl, 0.8)
                        .then(compressedUrl => {
                            processImage(compressedUrl, file.type);
                            const savings = Optimizer.fileSize.calculateSavings(file.size, compressedUrl.length);
                            Utils.notify.success(`Image compressed! Saved ${savings}%`);
                        })
                        .catch(() => {
                            processImage(imageUrl, file.type);
                        });
                } else {
                    processImage(imageUrl, file.type);
                }
            } catch (error) {
                console.error('File load error:', error);
                ErrorHandler.handle(error, 'File loading');
            }
        };
        
        reader.onerror = (error) => {
            console.error('FileReader error:', error);
            Utils.notify.error('Failed to read file');
        };
        
        reader.readAsDataURL(file);
    } catch (error) {
        ErrorHandler.handle(error, 'File selection');
}

function processImage(imageUrl, fileType) {
    try {
        console.log('Processing image:', fileType);
        
        const pdfPreview = document.getElementById('pdfPreview');
        const previewImage = document.getElementById('previewImage');
        const documentSection = document.getElementById('documentSection');
        const signatureSection = document.getElementById('signatureSection');
        const resultSection = document.getElementById('resultSection');
        const positioningSection = document.getElementById('positioningSection');
        
        if (fileType === 'application/pdf') {
            if (pdfPreview) pdfPreview.style.display = 'block';
            if (pdfPreview) pdfPreview.textContent = '📄 ' + (selectedFile?.name || 'PDF');
            if (previewImage) previewImage.style.display = 'none';
            uploadedImage = null;
        } else {
            if (previewImage) {
                previewImage.src = imageUrl;
                previewImage.style.display = 'block';
            }
            if (pdfPreview) pdfPreview.style.display = 'none';
            uploadedImage = imageUrl;
        }
        
        // Show next sections - CRITICAL FIX
        if (documentSection) {
            documentSection.style.display = 'block';
            console.log('✅ Document section displayed');
        } else {
            console.error('❌ Document section not found!');
        }
        
        if (signatureSection) signatureSection.style.display = 'block';
        if (resultSection) resultSection.style.display = 'none';
        if (positioningSection) positioningSection.style.display = 'none';
        
        // Update progress
        updateProgress(2);
        console.log('✅ File processed successfully');
    } catch (error) {
        console.error('Error processing image:', error);
        ErrorHandler.handle(error, 'Image processing');
    
    // Clear signature
    if (signaturePadInstance) signaturePadInstance.clear();
    
    Utils.notify.success(MESSAGES.SUCCESS.FILE_LOADED);
    Utils.stats.incrementCounter(CONFIG.STORAGE_KEYS.DOCS_PROCESSED);
    Utils.stats.updateStats();
}

function clearFile() {
    selectedFile = null;
    document.getElementById('fileInput').value = '';
    document.getElementById('fileInfo').style.display = 'none';
    document.getElementById('documentSection').style.display = 'none';
    document.getElementById('signatureSection').style.display = 'none';
    document.getElementById('resultSection').style.display = 'none';
    document.getElementById('positioningSection').style.display = 'none';
    updateProgress(1);
}

// Zoom Functions
function zoomIn() {
    currentZoom += 0.1;
    applyZoom();
}

function zoomOut() {
    if (currentZoom > 0.5) {
        currentZoom -= 0.1;
        applyZoom();
    }
}

function resetZoom() {
    currentZoom = 1;
    applyZoom();
}

function applyZoom() {
    const img = document.getElementById('previewImage');
    if (img && img.style.display !== 'none') {
        img.style.transform = `scale(${currentZoom})`;
    }
}

// Signature Functions
function clearSignature() {
    if (signaturePadInstance) {
        signaturePadInstance.clear();
        signatureHistory = [];
        updateStrokeCount();
        Utils.notify.success('Signature cleared');
    }
}

function undoSignature() {
    if (signaturePadInstance && signaturePadInstance.points.length > 0) {
        const points = signaturePadInstance.points;
        const lastPoint = points[points.length - 1];
        signatureHistory.push(lastPoint);
        points.pop();
        
        // Redraw canvas
        redrawSignaturePad();
        updateStrokeCount();
    }
}

function acceptSignature() {
    if (!signaturePadInstance || signaturePadInstance.isEmpty()) {
        Utils.notify.error(MESSAGES.ERROR.EMPTY_SIGNATURE);
        return;
    }
    
    if (uploadedImage && FEATURES.ENABLE_POSITIONING) {
        // Show positioning section
        document.getElementById('signatureSection').style.display = 'none';
        document.getElementById('positioningSection').style.display = 'block';
        document.getElementById('positioningImage').src = uploadedImage;
        updateProgress(3);
    } else {
        // Apply signature directly
        applySignatureDirectly();
    }
}

function applySignatureDirectly() {
    const signatureImage = signaturePadInstance.toDataURL();
    
    if (uploadedImage) {
        Utils.image.combineImages(uploadedImage, signatureImage, {
            showTimestamp: Utils.storage.get(CONFIG.STORAGE_KEYS.SHOW_TIMESTAMP, true)
        }).then(combinedImage => {
            document.getElementById('resultImage').src = combinedImage;
            showResultSection();
        }).catch(error => {
            console.error('Error combining images:', error);
            Utils.notify.error('Failed to apply signature');
        });
    } else {
        document.getElementById('resultImage').src = signatureImage;
        showResultSection();
    }
}

function applySignatureAtPosition(e) {
    const signatureImage = signaturePadInstance.toDataURL();
    
    Utils.image.combineImages(uploadedImage, signatureImage, {
        padding: 20,
        sigWidth: 150,
        sigHeight: 60,
        showTimestamp: Utils.storage.get(CONFIG.STORAGE_KEYS.SHOW_TIMESTAMP, true)
    }).then(combinedImage => {
        document.getElementById('resultImage').src = combinedImage;
        document.getElementById('positioningSection').style.display = 'none';
        showResultSection();
        Utils.stats.incrementCounter(CONFIG.STORAGE_KEYS.SIGNATURES_CREATED);
        Utils.stats.updateStats();
    }).catch(error => {
        console.error('Error applying signature:', error);
        Utils.notify.error('Failed to apply signature');
    });
}

function backToSign() {
    document.getElementById('positioningSection').style.display = 'none';
    document.getElementById('signatureSection').style.display = 'block';
}

function showResultSection() {
    document.getElementById('signatureSection').style.display = 'none';
    document.getElementById('positioningSection').style.display = 'none';
    document.getElementById('resultSection').style.display = 'block';
    
    // Update timestamp
    const timestamp = document.getElementById('signTimestamp');
    if (timestamp) {
        timestamp.textContent = Utils.date.getCurrentTimestamp();
    }
    
    updateProgress(4);
    Utils.notify.success(MESSAGES.SUCCESS.SIGNATURE_ACCEPTED);
    Utils.stats.incrementCounter(CONFIG.STORAGE_KEYS.SIGNATURES_CREATED);
    Utils.stats.updateStats();
    
    // Automatically add to history and refresh display
    setTimeout(() => {
        saveSignatureToHistory();
    }, 500);
}

// Download Functions
function downloadDocument() {
    const resultImage = document.getElementById('resultImage').src;
    if (!resultImage) {
        Utils.notify.error(MESSAGES.ERROR.NO_DOCUMENT);
        return;
    }
    
    Utils.notify.success('Preparing download...');
    
    // Compress before download
    Optimizer.compression.compressCanvas(
        document.createElement('canvas'),
        0.85
    );
    
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = 'signed-document-' + new Date().getTime() + '.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Release memory
    setTimeout(() => {
        Optimizer.memory.releaseMemory();
    }, 1000);
    
    Utils.notify.success(MESSAGES.SUCCESS.DOCUMENT_DOWNLOADED);
}

function printDocument() {
    const resultImage = document.getElementById('resultImage').src;
    if (!resultImage) {
        Utils.notify.error(MESSAGES.ERROR.NO_DOCUMENT);
        return;
    }
    
    Utils.print.printImage(resultImage);
    Utils.notify.success(MESSAGES.SUCCESS.DOCUMENT_PRINTED);
}

// Settings Functions
function loadSettings() {
    const settings = Utils.storage.get('appSettings', CONFIG.DEFAULT_SETTINGS);
    
    // Apply settings to UI
    document.getElementById('autoDownload').checked = settings.autoDownload;
    document.getElementById('showTimestamp').checked = settings.showTimestamp;
    document.getElementById('enableHistory').checked = settings.enableHistory;
    
    document.getElementById('defaultPenColor').value = Utils.storage.get(CONFIG.STORAGE_KEYS.DEFAULT_PEN_COLOR, '#000000');
    document.getElementById('defaultPenSize').value = Utils.storage.get(CONFIG.STORAGE_KEYS.DEFAULT_PEN_SIZE, 2);
}

function openSettings() {
    document.getElementById('settingsModal').style.display = 'flex';
}

function closeSettings() {
    document.getElementById('settingsModal').style.display = 'none';
    saveSettings();
}

function saveSettings() {
    const settings = {
        autoDownload: document.getElementById('autoDownload').checked,
        showTimestamp: document.getElementById('showTimestamp').checked,
        enableHistory: document.getElementById('enableHistory').checked
    };
    
    Utils.storage.set('appSettings', settings);
    Utils.storage.set(CONFIG.STORAGE_KEYS.DEFAULT_PEN_COLOR, document.getElementById('defaultPenColor').value);
    Utils.storage.set(CONFIG.STORAGE_KEYS.DEFAULT_PEN_SIZE, document.getElementById('defaultPenSize').value);
    
    Utils.notify.success(MESSAGES.SUCCESS.SETTINGS_SAVED);
}

function clearAllData() {
    if (confirm(MESSAGES.WARNING.CLEAR_DATA + '?')) {
        Utils.storage.clear();
        location.reload();
    }
}

// Dark Mode
function checkDarkMode() {
    const darkMode = Utils.storage.get(CONFIG.STORAGE_KEYS.DARK_MODE, false);
    if (darkMode) {
        document.documentElement.classList.add('dark-mode');
    }
}

function toggleDarkMode() {
    const isDarkMode = document.documentElement.classList.toggle('dark-mode');
    Utils.storage.set(CONFIG.STORAGE_KEYS.DARK_MODE, isDarkMode);
}

// Signature History Functions
function saveSignatureToHistory() {
    const resultImage = document.getElementById('resultImage').src;
    if (!resultImage) return;
    
    const historyItem = {
        id: Date.now(),
        fileName: selectedFile?.name || 'signed-document.png',
        signedDate: new Date().toLocaleString(),
        fileSize: selectedFile?.size ? (selectedFile.size / 1024).toFixed(2) + ' KB' : 'Unknown',
        signaturePosition: document.querySelector('.guide-btn.active')?.textContent || 'Custom',
        thumbnail: resultImage,
        timestamp: Date.now()
    };
    
    let history = Utils.storage.get('signatureHistory', []);
    history.unshift(historyItem);
    
    // Keep only last 50 items
    if (history.length > 50) {
        history = history.slice(0, 50);
    }
    
    Utils.storage.set('signatureHistory', history);
    refreshHistoryDisplay();
}

function refreshHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    const history = Utils.storage.get('signatureHistory', []);
    const settings = Utils.storage.get('appSettings', CONFIG.DEFAULT_SETTINGS);
    
    if (!settings.enableHistory || history.length === 0) {
        historyList.innerHTML = `
            <div class="empty-state">
                <p>📋 No signed documents yet</p>
                <p class="empty-sub">Your signed documents will appear here</p>
            </div>
        `;
        return;
    }
    
    historyList.innerHTML = history.map(item => `
        <div class="history-item" onclick="showDocumentDetails('${item.id}')">
            <img src="${item.thumbnail}" alt="${item.fileName}" class="history-item-thumbnail">
            <div class="history-item-info">
                <div class="history-item-name">${item.fileName}</div>
                <div class="history-item-meta">
                    <span>📅 ${item.signedDate}</span>
                    <span>📍 ${item.signaturePosition}</span>
                    <span>💾 ${item.fileSize}</span>
                </div>
            </div>
            <div class="history-item-actions">
                <button class="history-btn" onclick="downloadHistoryItem('${item.id}'); event.stopPropagation();">⬇️</button>
                <button class="history-btn" onclick="deleteHistoryItem('${item.id}'); event.stopPropagation();">🗑️</button>
            </div>
        </div>
    `).join('');
}

function showDocumentDetails(itemId) {
    const history = Utils.storage.get('signatureHistory', []);
    const item = history.find(h => h.id == itemId);
    
    if (!item) return;
    
    document.getElementById('detailFileName').textContent = item.fileName;
    document.getElementById('detailSignedDate').textContent = item.signedDate;
    document.getElementById('detailFileSize').textContent = item.fileSize;
    document.getElementById('detailPosition').textContent = item.signaturePosition;
    document.getElementById('detailThumbnail').src = item.thumbnail;
    
    document.getElementById('documentDetailsModal').style.display = 'flex';
}

function downloadHistoryItem(itemId) {
    const history = Utils.storage.get('signatureHistory', []);
    const item = history.find(h => h.id == itemId);
    
    if (!item) return;
    
    const link = document.createElement('a');
    link.href = item.thumbnail;
    link.download = item.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    Utils.notify.success('Document downloaded!');
}

function deleteHistoryItem(itemId) {
    if (!confirm('Delete this document from history?')) return;
    
    let history = Utils.storage.get('signatureHistory', []);
    history = history.filter(h => h.id != itemId);
    Utils.storage.set('signatureHistory', history);
    
    refreshHistoryDisplay();
    Utils.notify.success('Document removed from history');
}

function confirmClearHistory() {
    if (confirm('Clear all signed documents from history? This cannot be undone.')) {
        Utils.storage.set('signatureHistory', []);
        refreshHistoryDisplay();
        Utils.notify.success('History cleared');
    }
}

// Signature Position Guide Functions
function showSignatureGuide(position) {
    const overlay = document.getElementById('signatureGuideOverlay');
    const preview = document.getElementById('positioningPreview');
    
    if (!overlay || !preview) return;
    
    overlay.classList.remove('show');
    overlay.style.display = 'block';
    
    // Remove previous guide marks
    const existingMarks = preview.querySelectorAll('.guide-mark');
    existingMarks.forEach(mark => mark.remove());
    
    // Show appropriate guide based on position
    const guideMarkHTML = getGuideMarkForPosition(position);
    if (guideMarkHTML) {
        const mark = document.createElement('div');
        mark.innerHTML = guideMarkHTML;
        mark.className = 'guide-mark';
        preview.appendChild(mark);
    }
    
    // Trigger animation
    setTimeout(() => overlay.classList.add('show'), 100);
    
    // Store selected position
    document.getElementById('positioningImage').dataset.signaturePosition = position;
}

function getGuideMarkForPosition(position) {
    const positions = {
        'bottom-right': '<div style="position: absolute; bottom: 20px; right: 20px; width: 100px; height: 50px; border: 2px solid rgba(37, 99, 235, 0.5); border-radius: 4px; background: rgba(37, 99, 235, 0.1);"></div>',
        'bottom-left': '<div style="position: absolute; bottom: 20px; left: 20px; width: 100px; height: 50px; border: 2px solid rgba(37, 99, 235, 0.5); border-radius: 4px; background: rgba(37, 99, 235, 0.1);"></div>',
        'top-right': '<div style="position: absolute; top: 20px; right: 20px; width: 100px; height: 50px; border: 2px solid rgba(37, 99, 235, 0.5); border-radius: 4px; background: rgba(37, 99, 235, 0.1);"></div>',
        'center': '<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 120px; height: 60px; border: 2px solid rgba(37, 99, 235, 0.5); border-radius: 4px; background: rgba(37, 99, 235, 0.1);"></div>'
    };
    return positions[position] || null;
}

// Update acceptSignature to save to history
const originalAcceptSignature = window.acceptSignature;
window.acceptSignature = function() {
    if (originalAcceptSignature) {
        originalAcceptSignature.call(this);
    }
    // History will be saved when document is downloaded
};

// Progress Indicator
function updateProgress(step) {
    document.querySelectorAll('.progress-step').forEach(stepEl => {
        const stepNum = parseInt(stepEl.getAttribute('data-step'));
        stepEl.classList.remove('active', 'completed');
        
        if (stepNum < step) {
            stepEl.classList.add('completed');
        } else if (stepNum === step) {
            stepEl.classList.add('active');
        }
    });
}

// Start Over
function startOver() {
    // Save to history before clearing
    if (document.getElementById('resultImage').src && document.getElementById('resultSection').style.display !== 'none') {
        saveSignatureToHistory();
    }
    
    clearFile();
    document.getElementById('fileInput').value = '';
    if (signaturePadInstance) signaturePadInstance.clear();
    currentZoom = 1;
    signatureHistory = [];
    Utils.notify.success('Ready for new document');
}
