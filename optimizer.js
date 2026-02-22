// Performance & Optimization Module
const Optimizer = {
    // Image Compression
    compression: {
        compressImage: (imageUrl, quality = 0.8) => {
            return new Promise((resolve, reject) => {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    
                    // Calculate optimal dimensions
                    let width = img.width;
                    let height = img.height;
                    const maxWidth = 2000;
                    const maxHeight = 2000;
                    
                    if (width > maxWidth) {
                        height *= maxWidth / width;
                        width = maxWidth;
                    }
                    if (height > maxHeight) {
                        width *= maxHeight / height;
                        height = maxHeight;
                    }
                    
                    canvas.width = width;
                    canvas.height = height;
                    
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
                
                img.onerror = reject;
                img.src = imageUrl;
            });
        },
        
        compressCanvas: (canvas, quality = 0.85) => {
            return canvas.toDataURL('image/jpeg', quality);
        }
    },

    // Memory Management
    memory: {
        releaseMemory: () => {
            // Clear large objects
            if (window.gc) {
                window.gc();
            }
        },
        
        getMemoryUsage: () => {
            if (performance.memory) {
                return {
                    used: Math.round(performance.memory.usedJSHeapSize / 1048576),
                    limit: Math.round(performance.memory.jsHeapSizeLimit / 1048576),
                    percentage: Math.round((performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit) * 100)
                };
            }
            return null;
        }
    },

    // Performance Monitoring
    monitoring: {
        startTimer: (label) => {
            performance.mark(label + '-start');
        },
        
        endTimer: (label) => {
            performance.mark(label + '-end');
            try {
                performance.measure(label, label + '-start', label + '-end');
                const measure = performance.getEntriesByName(label)[0];
                console.log(`⏱️ ${label}: ${measure.duration.toFixed(2)}ms`);
                return measure.duration;
            } catch (e) {
                console.error('Measurement error:', e);
            }
        },
        
        logMetrics: () => {
            const navigation = performance.getEntriesByType('navigation')[0];
            if (navigation) {
                console.log('📊 Performance Metrics:');
                console.log(`  DNS Lookup: ${navigation.domainLookupEnd - navigation.domainLookupStart}ms`);
                console.log(`  TCP Connection: ${navigation.connectEnd - navigation.connectStart}ms`);
                console.log(`  DOM Load: ${navigation.domLoadedEventEnd - navigation.domLoadedEventStart}ms`);
                console.log(`  Page Load: ${navigation.loadEventEnd - navigation.loadEventStart}ms`);
            }
        }
    },

    // Lazy Loading
    lazy: {
        lazyLoadImage: (img) => {
            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver((entries, observer) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const image = entry.target;
                            image.src = image.dataset.src;
                            image.classList.add('loaded');
                            observer.unobserve(image);
                        }
                    });
                });
                observer.observe(img);
            } else {
                img.src = img.dataset.src;
            }
        }
    },

    // Debounce & Throttle
    timing: {
        debounce: (func, wait) => {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        },
        
        throttle: (func, limit) => {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        }
    },

    // File Size Optimization
    fileSize: {
        getFileSizeCategory: (bytes) => {
            if (bytes < 1024) return 'Tiny';
            if (bytes < 102400) return 'Small'; // < 100KB
            if (bytes < 1048576) return 'Medium'; // < 1MB
            return 'Large';
        },
        
        calculateSavings: (original, compressed) => {
            const savings = ((original - compressed) / original * 100).toFixed(2);
            return savings;
        }
    },

    // Request Animation Frame for smooth rendering
    rendering: {
        smoothResize: (callback) => {
            let animationFrameId;
            return () => {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = requestAnimationFrame(callback);
            };
        },
        
        batchDOMUpdates: (updates) => {
            requestAnimationFrame(() => {
                updates.forEach(update => update());
            });
        }
    },

    // IndexedDB for offline data storage
    storage: {
        openDB: () => {
            return new Promise((resolve, reject) => {
                const request = indexedDB.open('SignatureAppDB', 1);
                
                request.onerror = () => reject(request.error);
                request.onsuccess = () => resolve(request.result);
                
                request.onupgradeneeded = (event) => {
                    const db = event.target.result;
                    if (!db.objectStoreNames.contains('signatures')) {
                        db.createObjectStore('signatures', { keyPath: 'id', autoIncrement: true });
                    }
                };
            });
        },
        
        saveSignature: async (signatureData) => {
            const db = await Optimizer.storage.openDB();
            const transaction = db.transaction(['signatures'], 'readwrite');
            const store = transaction.objectStore('signatures');
            return store.add({
                data: signatureData,
                timestamp: Date.now()
            });
        },
        
        getSignatures: async () => {
            const db = await Optimizer.storage.openDB();
            const transaction = db.transaction(['signatures'], 'readonly');
            const store = transaction.objectStore('signatures');
            return new Promise((resolve, reject) => {
                const request = store.getAll();
                request.onerror = () => reject(request.error);
                request.onsuccess = () => resolve(request.result);
            });
        }
    },

    // Worker for heavy tasks
    worker: {
        isWorkerSupported: () => typeof(Worker) !== 'undefined',
        
        createWorker: (fn) => {
            const blob = new Blob(['self.onmessage = ' + fn.toString()], { type: 'application/javascript' });
            const worker = new Worker(URL.createObjectURL(blob));
            return worker;
        }
    },

    // Network Status
    network: {
        isOnline: () => navigator.onLine,
        
        onOnline: (callback) => {
            window.addEventListener('online', callback);
        },
        
        onOffline: (callback) => {
            window.addEventListener('offline', callback);
        },
        
        getConnectionType: () => {
            const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
            return connection ? connection.effectiveType : 'unknown';
        }
    },

    // Batch Operations
    batch: {
        batchProcess: async (items, processor, batchSize = 10) => {
            const results = [];
            for (let i = 0; i < items.length; i += batchSize) {
                const batch = items.slice(i, i + batchSize);
                const batchResults = await Promise.all(
                    batch.map(item => processor(item))
                );
                results.push(...batchResults);
                
                // Allow UI to update between batches
                await new Promise(resolve => setTimeout(resolve, 0));
            }
            return results;
        }
    },

    // Initialize optimizations
    init: () => {
        // Register Service Worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/service-worker.js')
                .then(reg => console.log('✅ Service Worker registered'))
                .catch(err => console.log('Service Worker registration failed:', err));
        }

        // Log performance metrics
        window.addEventListener('load', () => {
            setTimeout(() => {
                Optimizer.monitoring.logMetrics();
            }, 0);
        });

        // Monitor network status
        Optimizer.network.onOnline(() => {
            Utils.notify.success('Back online');
        });

        Optimizer.network.onOffline(() => {
            Utils.notify.warning('You are offline - using cached data');
        });

        console.log('✨ Optimizer initialized');
    }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    Optimizer.init();
});
