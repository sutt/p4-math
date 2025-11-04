# Image Processing Animation Feature

## Overview

Visual feedback component that displays an animated progress indicator while images are being processed by the GPT-4 Vision API.

## Components

### `ImageProcessing.tsx`
**Location**: `frontend/src/components/Problem/ImageProcessing.tsx`

**Purpose**: Displays a cool animated progress bar with scanning effect while image is being processed.

**Features**:
- 📊 Smooth progress bar with shimmer effect
- 🔍 Scanning line animation over image preview
- ⏱️ Configurable processing duration (default: 3s)
- 📝 Dynamic stage messages: "Analyzing" → "Extracting" → "Finalizing"
- 💫 Animated dots and percentage display
- 📱 Responsive design for mobile/desktop

**Usage**:
```tsx
<ImageProcessing
  duration={3000}           // Processing time in ms
  imagePreview={imageURL}   // Preview image to display
/>
```

**Parameters**:
- `duration` (optional): Processing duration in milliseconds (default: 3000ms / 3 seconds)
- `imagePreview` (optional): Image URL to display while processing

## Visual Design

### Color Scheme
- **Background**: Purple gradient (`#667eea` → `#764ba2`)
- **Progress Bar**: Green gradient (`#4ade80` → `#22c55e`)
- **Text**: White with various opacity levels
- **Effects**: Glow, shadows, shimmer

### Animations
1. **Scanning Line**: Vertical scan effect over image preview (2s loop)
2. **Progress Bar**: Smooth fill with shimmer overlay
3. **Dots**: Staggered bounce animation
4. **Slide In**: Component entrance animation

### Stages
The component shows different messages based on progress:
- **0-33%**: 🔍 Analyzing image...
- **33-66%**: 📝 Extracting math problem...
- **66-100%**: ✨ Finalizing...

## Integration

### Flow

```
User uploads image
      ↓
InputArea creates preview
      ↓
sendMessage() called with imageURL + preview
      ↓
useChat sets processingImage=true
      ↓
ChatContainer displays ImageProcessing component
      ↓
Vision API processes image (backend)
      ↓
Response received
      ↓
processingImage set to false
      ↓
Animation disappears
      ↓
Extracted problem shown in chat
```

### State Management

**useChat Hook**:
```typescript
const [processingImage, setProcessingImage] = useState(false);
const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);

// When image is sent:
if (imageURL) {
  setProcessingImage(true);
  setImagePreview(imagePreviewURL);
}

// When complete or error:
setProcessingImage(false);
setImagePreview(undefined);
```

**ChatContainer**:
```tsx
{processingImage && <ImageProcessing duration={3000} imagePreview={imagePreview} />}
```

## Customization

### Adjusting Duration

Change the default processing time in `ChatContainer.tsx`:

```tsx
<ImageProcessing
  duration={5000}  // 5 seconds instead of 3
  imagePreview={imagePreview}
/>
```

### Customizing Animations

Edit `ImageProcessing.css`:

**Speed up scanning**:
```css
.scanning-line {
  animation: scan 1s ease-in-out infinite; /* was 2s */
}
```

**Change colors**:
```css
.image-processing {
  background: linear-gradient(135deg, #YOUR_COLOR_1 0%, #YOUR_COLOR_2 100%);
}
```

**Adjust progress bar style**:
```css
.progress-bar-fill {
  background: linear-gradient(90deg, #YOUR_COLOR_1 0%, #YOUR_COLOR_2 100%);
}
```

### Adding More Stages

Edit the `ImageProcessing.tsx` stage logic:

```typescript
// Update stage based on progress
if (newProgress < 25) {
  setStage('analyzing');
} else if (newProgress < 50) {
  setStage('extracting');
} else if (newProgress < 75) {
  setStage('processing');
} else {
  setStage('finalizing');
}
```

Then add the new stage to messages:

```typescript
const stageMessages = {
  analyzing: '🔍 Analyzing image...',
  extracting: '📝 Extracting math problem...',
  processing: '🧮 Processing equations...',  // NEW
  finalizing: '✨ Finalizing...',
};
```

## Performance Notes

- Progress animation updates every 50ms for smooth visuals
- Uses CSS transforms for hardware-accelerated animations
- Component cleans up interval on unmount
- Image preview is a data URL (base64), no additional network request

## Browser Compatibility

- ✅ Modern browsers (Chrome, Firefox, Safari, Edge)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)
- Uses standard CSS animations and transforms
- FileReader API for image preview (widely supported)

## Future Enhancements

- [ ] Add sound effects on completion
- [ ] Add success/error states with different colors
- [ ] Show actual API call progress (if backend supports it)
- [ ] Add ability to cancel processing
- [ ] Store processing time estimates based on image size
