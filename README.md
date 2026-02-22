# Document Signature App

A modern web-based application for digitally signing documents. Upload documents, draw signatures, and download the signed documents with timestamp information.

## Features

✨ **Key Features:**
- 📄 Upload documents (images, PDF)
- ✍️ Draw signatures with smooth pen tool
- 🎨 Real-time signature preview
- 📥 Download signed documents
- 🔒 Client-side processing (no server upload)
- 📱 Responsive design for all devices
- ⏱️ Automatic timestamp on signed documents
- 🎯 Intuitive multi-step interface

## Project Structure

```
Document Signature App/
├── index.html          # Main HTML file with UI structure
├── style.css           # Complete styling and animations
├── script.js           # Main application logic
├── signature.js        # Signature pad library
└── README.md           # This file
```

## File Descriptions

### index.html
The main HTML file containing:
- Document upload section with drag-and-drop
- Document preview area
- Signature drawing canvas
- Result display section
- Responsive layout structure

### style.css
Comprehensive styling including:
- Modern gradient background design
- Smooth animations and transitions
- Fully responsive media queries
- Button and form styling
- Notification system styling
- Mobile-optimized layout

### script.js
Core application functionality:
- File upload and validation
- Drag-and-drop handling
- Document preview rendering
- Signature application and combining
- Download functionality
- Local storage integration
- Notification system

### signature.js
Signature pad library featuring:
- Smooth pen drawing
- Pressure sensitivity support
- Mouse, touch, and pointer event handling
- Performance optimized stroke rendering
- Canvas manipulation utilities

## How to Use

1. **Open the Application**
   - Open `index.html` in any modern web browser

2. **Upload Document**
   - Click the upload area or drag-and-drop a document
   - Supported formats: JPEG, PNG, PDF
   - Maximum file size: 10MB

3. **Draw Signature**
   - Use your mouse or touch device to draw on the canvas
   - Click "Clear Signature" to start over
   - Use a smooth, steady stroke for best results

4. **Apply & Download**
   - Click "Accept Signature" to apply to document
   - Signature appears in bottom-right corner
   - Timestamp is automatically added
   - Click "Download Signed Document" to save

5. **Start Over**
   - Click "Start Over" to process a new document

## Browser Compatibility

✅ Works on:
- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Technical Details

### Technologies Used
- HTML5 Canvas for signature drawing
- Vanilla JavaScript (no dependencies)
- CSS3 animations and gradients
- Responsive Web Design

### Key Features Implementation
- **Smooth Drawing**: Velocity-based stroke width calculation
- **Image Combining**: Canvas composition for document + signature
- **Responsive**: Automatic canvas resizing on window resize
- **Touch Support**: Full touch device compatibility
- **Performance**: Optimized stroke rendering with throttling

## Security & Privacy

🔒 **Important:**
- All processing happens in your browser
- No data is sent to any server
- Documents and signatures are not stored
- Completely private and secure

## Customization

You can easily customize:

### Colors
In `style.css`, modify the `:root` CSS variables:
```css
--primary-color: #2563eb;
--secondary-color: #64748b;
--success-color: #10b981;
```

### Signature Settings
In `script.js`, modify `initializeSignaturePad()`:
```javascript
penColor: '#000000'
minWidth: 0.5
maxWidth: 2.5
```

### File Size Limit
In `script.js`, modify `handleFileSelect()`:
```javascript
const maxSize = 10 * 1024 * 1024; // Change this value
```

## Tips for Best Results

1. **Drawing Signature**
   - Use steady, continuous strokes
   - Don't lift your pen too quickly
   - Avoid jerky movements for smooth curves

2. **Document Quality**
   - Use clear, high-quality document images
   - Ensure good lighting for photo documents
   - PDF support is basic (image conversion recommended)

3. **Saving Documents**
   - Download immediately after signing
   - Keep backups of important signed documents
   - Test download in your environment

## Future Enhancements

Potential features for future versions:
- Multi-signature support
- Signature template library
- PDF native support with library integration
- Signature verification
- Cloud storage integration
- Print with improved quality
- Signature history/undo
- Multiple language support

## Troubleshooting

**Canvas not drawing?**
- Ensure JavaScript is enabled
- Try refreshing the page
- Check browser console for errors

**Download not working?**
- Check browser download settings
- Ensure pop-ups are not blocked
- Try a different browser

**File upload fails?**
- Verify file format (JPEG, PNG, PDF)
- Check file size is under 10MB
- Try re-uploading

## License

Free to use and modify for personal and commercial purposes.

## Support

For issues or suggestions, please check:
1. Browser console for error messages
2. Browser compatibility
3. File format and size requirements

---

**Version:** 1.0.0  
**Last Updated:** February 2026  
**Author:** Document Signature App Team
