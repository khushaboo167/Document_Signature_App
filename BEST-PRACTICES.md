# Best Practices & Code Style Guide

## Table of Contents
1. [JavaScript Best Practices](#javascript-best-practices)
2. [CSS Best Practices](#css-best-practices)
3. [HTML Best Practices](#html-best-practices)
4. [Performance Best Practices](#performance-best-practices)
5. [Security Best Practices](#security-best-practices)
6. [Code Organization](#code-organization)
7. [Naming Conventions](#naming-conventions)
8. [Documentation](#documentation)

---

## JavaScript Best Practices

### 1. Use Const by Default
```javascript
// ✅ Good
const API_URL = 'https://api.example.com';
const calculateSum = (a, b) => a + b;

// ❌ Bad
var apiUrl = 'https://api.example.com';
let sum = (a, b) => { return a + b; };
```

### 2. Use Arrow Functions for Callbacks
```javascript
// ✅ Good
array.map(item => item * 2);
setTimeout(() => console.log('Done'), 1000);

// ❌ Bad
array.map(function(item) { return item * 2; });
setTimeout(function() { console.log('Done'); }, 1000);
```

### 3. Use Template Literals
```javascript
// ✅ Good
const message = `Hello, ${name}! You have ${count} items.`;

// ❌ Bad
const message = 'Hello, ' + name + '! You have ' + count + ' items.';
```

### 4. Destructuring
```javascript
// ✅ Good
const { name, age, email } = user;
const [first, second, ...rest] = array;

// ❌ Bad
const name = user.name;
const age = user.age;
const email = user.email;
```

### 5. Object Shorthand
```javascript
// ✅ Good
const user = {
    name,
    age,
    greet() { console.log('Hi'); }
};

// ❌ Bad
const user = {
    name: name,
    age: age,
    greet: function() { console.log('Hi'); }
};
```

### 6. Error Handling
```javascript
// ✅ Good
try {
    const result = riskyOperation();
    return result;
} catch (error) {
    console.error('Operation failed:', error);
    Utils.notify.error('An error occurred');
    return null;
}

// ❌ Bad
const result = riskyOperation(); // May crash
return result;
```

### 7. Use Optional Chaining
```javascript
// ✅ Good
const value = user?.profile?.email?.toLowerCase();

// ❌ Bad
const value = user && user.profile && user.profile.email \n    ? user.profile.email.toLowerCase() : undefined;
```

### 8. Use Nullish Coalescing
```javascript
// ✅ Good
const count = items?.length ?? 0;

// ❌ Bad
const count = items && items.length ? items.length : 0;
```

### 9. Async/Await over Promises
```javascript
// ✅ Good
async function fetchData() {
    try {\n        const response = await fetch('/api/data');
        const data = await response.json();
        return data;
    } catch (error) {\n        ErrorHandler.handle(error, 'Data fetch');\n    }\n}

// ❌ Bad
function fetchData() {
    return fetch('/api/data')
        .then(r => r.json())
        .then(d => d)
        .catch(e => console.log(e));
}
```

### 10. Use Higher-Order Functions
```javascript
// ✅ Good
const debounce = (fn, delay) => {
    let timeout;
    return (...args) => {
        clearTimeout(timeout);
        timeout = setTimeout(() => fn(...args), delay);
    };
};

// ❌ Bad
function debounce(fn, delay) {
    // Not reusable or flexible
}
```

---

## CSS Best Practices

### 1. Use CSS Variables
```css
/* ✅ Good */
:root {
    --primary-color: #2563eb;
    --spacing-unit: 1rem;
    --transition: 300ms ease;
}

.button {
    background: var(--primary-color);
    padding: var(--spacing-unit);
    transition: all var(--transition);
}

/* ❌ Bad */
.button {
    background: #2563eb;
    padding: 1rem;
    transition: all 300ms ease;
}
```

### 2. Use CSS Grid & Flexbox
```css
/* ✅ Good - Flexible */
.container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 2rem;
}

/* ❌ Bad - Fixed */
.container {
    display: flex;
    width: 1200px;
    margin: 0 auto;
}
```

### 3. Mobile-First Approach
```css
/* ✅ Good */
.card { /* Mobile styles */ }

@media (min-width: 768px) {
    .card { /* Tablet styles */ }
}

@media (min-width: 1024px) {
    .card { /* Desktop styles */ }
}

/* ❌ Bad */
.card { /* Desktop styles */ }

@media (max-width: 768px) {
    .card { /* Mobile override */ }
}
```

### 4. Use Semantic Classes
```css
/* ✅ Good */
.button-primary { }
.card-header { }
.form-input { }

/* ❌ Bad */
.btn1 { }
.header-top { }
.inp { }
```

### 5. Avoid !important
```css
/* ✅ Good */
.button {
    background: var(--primary-color);
}

/* ❌ Bad */
.button {
    background: #2563eb !important;
}
```

### 6. Use Pseudo-elements
```css
/* ✅ Good */
.quote::before {
    content: '"';
    font-size: 2em;
}

/* ❌ Bad */
<span class="quote-mark">"</span>
```

### 7. Group Related Properties
```css
/* ✅ Good */
.card {
    /* Display */
    display: flex;
    flex-direction: column;
    
    /* Box Model */
    margin: 1rem;
    padding: 1rem;
    
    /* Text */
    font-size: 1rem;
    color: #333;
    
    /* Effects */
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    border-radius: 8px;
}

/* ❌ Bad */
.card {
    display: flex;
    margin: 1rem;
    font-size: 1rem;
    padding: 1rem;
    color: #333;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    flex-direction: column;
    border-radius: 8px;
}
```

---

## HTML Best Practices

### 1. Use Semantic HTML
```html
<!-- ✅ Good -->
<header>
    <nav>Navigation</nav>
</header>
<main>
    <article>Content</article>
    <aside>Sidebar</aside>
</main>
<footer>Footer</footer>

<!-- ❌ Bad -->
<div id="header">
    <div id="nav">Navigation</div>
</div>
<div id="main">
    <div id="content">Content</div>
    <div id="sidebar">Sidebar</div>
</div>
<div id="footer">Footer</div>
```

### 2. Use Proper Attributes
```html
<!-- ✅ Good -->
<button type="button" aria-label="Close" id="closeBtn">×</button>
<input type="email" required placeholder="Enter email">
<img src="image.jpg" alt="Description">

<!-- ❌ Bad -->
<button onclick="close()">×</button>
<input placeholder="Email">
<img src="image.jpg">
```

### 3. Use Form Elements Correctly
```html
<!-- ✅ Good -->
<form>
    <label for="email">Email:</label>
    <input id="email" type="email" required>
    <button type="submit">Submit</button>
</form>

<!-- ❌ Bad -->
<div onclick="submitForm()">
    Email: <input id="email">
    <div>Submit</div>
</div>
```

### 4. Use Proper Heading Structure
```html
<!-- ✅ Good -->
<h1>Page Title</h1>
<h2>Section</h2>
<h3>Subsection</h3>
<h4>Detail</h4>

<!-- ❌ Bad -->
<h1>Page Title</h1>
<h4>Section</h4> <!-- Skipped h2 & h3 -->
<h2>Other</h2>
```

---

## Performance Best Practices

### 1. Lazy Load Images
```javascript
// ✅ Good
<img data-src="image.jpg" alt="Description">
<script>
    AdvancedOptimizer.image.lazyLoad();
</script>

// ❌ Bad
<img src="image.jpg"> <!-- Loaded immediately -->
```

### 2. Debounce Events
```javascript
// ✅ Good
const debouncedResize = Optimizer.timing.debounce(handleResize, 250);
window.addEventListener('resize', debouncedResize);

// ❌ Bad
window.addEventListener('resize', handleResize); // Fires 100+ times
```

### 3. Cache DOM Elements
```javascript
// ✅ Good
const DOM = { button: document.getElementById('btn') };
DOM.button.addEventListener('click', handler);

// ❌ Bad
document.getElementById('btn').addEventListener('click', handler);
// Later...
document.getElementById('btn').textContent = 'Click'; // DOM query again
```

### 4. Use requestAnimationFrame
```javascript
// ✅ Good
requestAnimationFrame(() => {
    element.style.transform = 'translateX(100px)';
});

// ❌ Bad
setTimeout(() => {
    element.style.transform = 'translateX(100px)';
}, 16);
```

### 5. Compress Images
```javascript
// ✅ Good
if (file.size > 2 * 1024 * 1024) {
    imageUrl = await Optimizer.compression.compressImage(imageUrl, 0.8);
}

// ❌ Bad
uploadFile(file); // No compression
```

---

## Security Best Practices

### 1. Validate Input
```javascript
// ✅ Good
function validateFile(file) {
    if (!file) return false;
    if (file.size > CONFIG.MAX_FILE_SIZE) return false;
    if (!CONFIG.ALLOWED_TYPES.includes(file.type)) return false;
    return true;
}

// ❌ Bad
function uploadFile(file) {
    upload(file); // No validation
}
```

### 2. Sanitize Output
```javascript
// ✅ Good
element.textContent = userInput; // Safe
element.innerHTML = sanitize(userInput);

// ❌ Bad
element.innerHTML = userInput; // XSS vulnerability
```

### 3. Use HTTPS
```javascript
// ✅ Good
if (window.location.protocol !== 'https:') {
    console.warn('Use HTTPS for security');
}

// ❌ Bad
// HTTP allowed (unsafe)
```

### 4. Secure Storage
```javascript
// ✅ Good
localStorage.setItem('settings', JSON.stringify(settings)); // Non-sensitive

// ❌ Bad
localStorage.setItem('token', apiToken); // Never store tokens locally
```

---

## Code Organization

### Folder Structure
```
Document Signature App/
├── index.html
├── style.css
├── config.js          // Configuration
├── utils.js           // Utility functions
├── script.js          // Main logic
├── optimizer.js       // Performance optimization
├── advanced-optimizer.js
├── shortcuts.js       // Keyboard shortcuts
├── signature.js       // Third-party library
├── service-worker.js  // Offline support
├── README.md
├── OPTIMIZATIONS.md
├── PERFORMANCE-GUIDE.md
└── TESTING-OPTIMIZATION.md
```

### Module Pattern
```javascript
// ✅ Good
const MyModule = {
    state: {
        count: 0
    },
    methods: {
        increment() { this.state.count++; },
        decrement() { this.state.count--; }
    },
    init() {
        this.methods.increment();
    }
};

MyModule.init();
```

---

## Naming Conventions

### Variables
```javascript
// ✅ Good
const userEmail = 'user@example.com'; // camelCase
const MAX_FILE_SIZE = 10 * 1024 * 1024; // UPPER_CASE for constants

// ❌ Bad
const user_email = 'user@example.com'; // snake_case
const max_file_size = 10 * 1024 * 1024; // should be UPPER_CASE
```

### Functions
```javascript
// ✅ Good
const validateEmail = (email) => {}; // Verb + Noun
const getUserName = () => {}; // get + Property
const isValidFile = () => {}; // is + Adjective

// ❌ Bad
const email_validate = () => {}; // Bad order
const get_user_name = () => {}; // snake_case
const validateFunction = () => {}; // Too generic
```

### Classes
```javascript
// ✅ Good
class FileValidator {}
class SignatureCanvas {}
class DocumentProcessor {}

// ❌ Bad
class file_validator {}
class sig {}
class Processor {}
```

---

## Documentation

### Function Documentation
```javascript
// ✅ Good
/**
 * Compresses an image to reduce file size
 * @param {string} imageUrl - The image data URL
 * @param {number} quality - Compression quality (0-1)
 * @returns {Promise<string>} Compressed image data URL
 * @throws {Error} If image processing fails
 * @example
 * const compressed = await compressImage(imageUrl, 0.8);
 */
async function compressImage(imageUrl, quality = 0.8) {
    // Implementation
}

// ❌ Bad
function compress(img, q) {
    // compress image
}
```

### Inline Comments
```javascript
// ✅ Good
const totalPrice = basePrice * (1 + TAX_RATE); // Apply tax rate

// ❌ Bad
const tp = bp * (1 + tr); // Calculate total
// Comment should explain WHY, not WHAT
```

### README Documentation
```markdown
# Document Signature App

## Features
- Upload documents
- Draw signatures
- Download signed documents

## Installation
npm install

## Usage
npm start

## Performance
- 60 FPS drawing
- < 1s file processing
```

---

## Code Review Checklist

Before committing code:

- [ ] No `var` declarations (use `const`/`let`)
- [ ] Proper error handling (try-catch)
- [ ] Input validation
- [ ] Meaningful variable names
- [ ] No `console.log` in production
- [ ] Mobile responsive
- [ ] Accessible (ARIA labels)
- [ ] Performance optimized
- [ ] No memory leaks
- [ ] Cross-browser compatible
- [ ] Documented functions
- [ ] No hardcoded values
- [ ] DRY principle followed
- [ ] Security best practices
- [ ] Tests updated

---

## Summary

Follow these best practices to maintain:
- ✅ Clean code
- ✅ High performance
- ✅ Security
- ✅ Accessibility
- ✅ Maintainability

**All examples in this app follow these standards!**
