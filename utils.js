// Utility Functions
const Utils = {
    // Storage Functions
    storage: {
        set: (key, value) => {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (e) {
                console.warn('Storage error:', e);
                return false;
            }
        },
        get: (key, defaultValue = null) => {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (e) {
                console.warn('Storage error:', e);
                return defaultValue;
            }
        },
        remove: (key) => {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (e) {
                console.warn('Storage error:', e);
                return false;
            }
        },
        clear: () => {
            try {
                localStorage.clear();
                return true;
            } catch (e) {
                console.warn('Storage error:', e);
                return false;
            }
        }
    },

    // File Functions
    file: {
        getFileSize: (bytes) => {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
        },
        
        isValidFile: (file) => {
            if (!file) return false;
            if (file.size > CONFIG.MAX_FILE_SIZE) return false;
            return CONFIG.ALLOWED_TYPES.includes(file.type) || 
                   CONFIG.ALLOWED_EXTENSIONS.some(ext => file.name.toLowerCase().endsWith(ext));
        },
        
        getFileExtension: (filename) => {
            return filename.split('.').pop().toLowerCase();
        }
    },

    // Canvas Functions
    canvas: {
        downloadImage: (canvas, filename = 'signed-document.png') => {
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = filename + '-' + new Date().getTime() + '.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        },
        
        canvasToImage: (canvas) => {
            return canvas.toDataURL('image/png');
        },
        
        imageToCanvas: (imageUrl) => {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    resolve(canvas);
                };
                img.onerror = reject;
                img.src = imageUrl;
            });
        }
    },

    // Image Processing
    image: {
        combineImages: (documentUrl, signatureUrl, options = {}) => {
            return new Promise((resolve, reject) => {
                const docImg = new Image();
                const sigImg = new Image();
                
                docImg.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = docImg.width;
                    canvas.height = docImg.height;
                    const ctx = canvas.getContext('2d');
                    
                    // Draw document
                    ctx.drawImage(docImg, 0, 0);
                    
                    sigImg.onload = () => {
                        // Default positioning
                        const padding = options.padding || 20;
                        const sigWidth = options.sigWidth || 150;
                        const sigHeight = options.sigHeight || 60;
                        const x = canvas.width - sigWidth - padding;
                        const y = canvas.height - sigHeight - padding;
                        
                        // Draw signature background
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                        ctx.fillRect(x - 5, y - 5, sigWidth + 10, sigHeight + 10);
                        
                        // Draw signature border
                        ctx.strokeStyle = '#2563eb';
                        ctx.lineWidth = 2;
                        ctx.strokeRect(x - 5, y - 5, sigWidth + 10, sigHeight + 10);
                        
                        // Draw signature
                        ctx.drawImage(sigImg, x, y, sigWidth, sigHeight);
                        
                        // Add timestamp if enabled
                        if (options.showTimestamp !== false) {
                            const now = new Date();
                            const timestamp = now.toLocaleDateString() + ' ' + now.toLocaleTimeString();
                            ctx.fillStyle = '#666';
                            ctx.font = '12px Arial';
                            ctx.fillText('Signed: ' + timestamp, padding, canvas.height - padding);
                        }
                        
                        resolve(canvas.toDataURL());
                    };
                    
                    sigImg.src = signatureUrl;
                };
                
                docImg.onerror = reject;
                docImg.src = documentUrl;
            });
        },
        
        resizeImage: (imageUrl, maxWidth, maxHeight) => {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;
                    
                    if (width > height) {
                        if (width > maxWidth) {
                            height *= maxWidth / width;
                            width = maxWidth;
                        }
                    } else {
                        if (height > maxHeight) {
                            width *= maxHeight / height;
                            height = maxHeight;
                        }
                    }
                    
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL());
                };
                img.onerror = reject;
                img.src = imageUrl;
            });
        }
    },

    // Date/Time Functions
    date: {
        getCurrentTimestamp: () => {
            return new Date().toLocaleString();
        },
        
        formatDate: (date, format = 'MM/DD/YYYY HH:MM:SS') => {
            const d = new Date(date);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            const hours = String(d.getHours()).padStart(2, '0');
            const minutes = String(d.getMinutes()).padStart(2, '0');
            const seconds = String(d.getSeconds()).padStart(2, '0');
            
            return format
                .replace('YYYY', year)
                .replace('MM', month)
                .replace('DD', day)
                .replace('HH', hours)
                .replace('MM', minutes)
                .replace('SS', seconds);
        }
    },

    // Statistics Functions
    stats: {
        incrementCounter: (key) => {
            const current = Utils.storage.get(key, 0);
            const updated = current + 1;
            Utils.storage.set(key, updated);
            return updated;
        },
        
        getCounter: (key) => {
            return Utils.storage.get(key, 0);
        },
        
        updateStats: () => {
            const docsProcessed = Utils.storage.get(CONFIG.STORAGE_KEYS.DOCS_PROCESSED, 0);
            const signaturesCreated = Utils.storage.get(CONFIG.STORAGE_KEYS.SIGNATURES_CREATED, 0);
            
            const docsElement = document.getElementById('docsProcessed');
            const sigsElement = document.getElementById('signaturesCreated');
            
            if (docsElement) docsElement.textContent = docsProcessed;
            if (sigsElement) sigsElement.textContent = signaturesCreated;
        }
    },

    // Validation Functions
    validate: {
        email: (email) => {
            const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return re.test(email);
        },
        
        isEmpty: (value) => {
            return value === null || value === undefined || value === '';
        }
    },

    // DOM Functions
    dom: {
        show: (element) => {
            if (element) element.style.display = 'block';
        },
        
        hide: (element) => {
            if (element) element.style.display = 'none';
        },
        
        toggle: (element) => {
            if (element) {
                element.style.display = element.style.display === 'none' ? 'block' : 'none';
            }
        },
        
        addClass: (element, className) => {
            if (element) element.classList.add(className);
        },
        
        removeClass: (element, className) => {
            if (element) element.classList.remove(className);
        },
        
        toggleClass: (element, className) => {
            if (element) element.classList.toggle(className);
        }
    },

    // Print Functions
    print: {
        printImage: (imageUrl) => {
            const printWindow = window.open('', '', 'height=600,width=800');
            printWindow.document.write('<html><body style="margin:0;padding:0;">');
            printWindow.document.write('<img src="' + imageUrl + '" style="max-width:100%; max-height:100%;"/>');
            printWindow.document.write('</body></html>');
            printWindow.document.close();
            printWindow.print();
        }
    },

    // Notification Functions
    notify: {
        show: (message, type = 'success', duration = CONFIG.NOTIFICATION_DURATION) => {
            const notification = document.getElementById('notification');
            if (!notification) return;
            
            notification.textContent = message;
            notification.className = 'notification';
            if (type !== 'success') {
                notification.classList.add(type);
            }
            notification.style.display = 'block';
            
            setTimeout(() => {
                notification.style.display = 'none';
            }, duration);
        },
        
        success: (message) => Utils.notify.show(message, 'success'),
        error: (message) => Utils.notify.show(message, 'error'),
        warning: (message) => Utils.notify.show(message, 'warning')
    }
};
