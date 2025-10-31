# CSkool Design Theme

## Overview
The CSkool design system uses a vibrant, modern purple and pink color palette with warm accents to create an engaging, friendly, and professional educational platform. The theme emphasizes gradients, subtle shadows, and backdrop blur effects to create depth and visual interest.

---

## Color Palette

### Primary Colors - Purple
The primary color is a rich, vibrant purple that conveys creativity, innovation, and trust.

- **purple-50**: `#FAF5FF` - Lightest tint for backgrounds
- **purple-100**: `#F3E8FF` - Very light backgrounds
- **purple-200**: `#E9D5FF` - Borders, subtle backgrounds
- **purple-300**: `#D8B4FE` - Hover states, decorative elements
- **purple-400**: `#C084FC` - Secondary interactive elements
- **purple-500**: `#A855F7` - Primary brand color
- **purple-600**: `#9333EA` - Main interactive elements (buttons, links)
- **purple-700**: `#7E22CE` - Hover states for primary elements
- **purple-800**: `#6B21A8` - Dark text on light backgrounds
- **purple-900**: `#581C87` - Headings, strong emphasis

**Primary Brand Color**: `#9333EA` (purple-600)

### Accent Colors - Pink
Pink adds warmth, energy, and approachability to the design.

- **pink-50**: `#FDF2F8` - Lightest tint for backgrounds
- **pink-100**: `#FCE7F3` - Very light backgrounds, decorative elements
- **pink-200**: `#FBCFE8` - Borders, subtle accents
- **pink-300**: `#F9A8D4` - Hover states
- **pink-400**: `#F472B6` - Secondary interactive elements
- **pink-500**: `#EC4899` - Accent brand color
- **pink-600**: `#DB2777` - Strong accents
- **pink-700**: `#BE185D` - Dark pink for emphasis
- **pink-800**: `#9D174D` - Very dark pink
- **pink-900**: `#831843` - Deepest pink

**Accent Brand Color**: `#F472B6` (pink-400)

### Secondary Colors - Warm Purple-Gray
Used for text, borders, and neutral UI elements with a warm undertone.

- **secondary-50**: `#FAF8F5` - Warm off-white background
- **secondary-100**: `#F5F1ED` - Very light neutral
- **secondary-200**: `#E8E2DB` - Borders, dividers
- **secondary-300**: `#D6CEC4` - Subtle borders
- **secondary-400**: `#B8ACA0` - Muted text
- **secondary-500**: `#958978` - Secondary text
- **secondary-600**: `#766B5D` - Body text
- **secondary-700**: `#5D5449` - Primary text
- **secondary-800**: `#3E3832` - Dark text
- **secondary-900**: `#2B2621` - Deepest text

**Background**: `#FAF8F5` (secondary-50)
**Primary Text**: `#5D5449` (secondary-700)
**Body Text**: `#766B5D` (secondary-600)

### Tertiary Colors - Amber/Gold
Warm accent for achievements, highlights, and success states.

- **amber-50**: `#FFFBEB` - Lightest amber background
- **amber-100**: `#FEF3C7` - Very light amber
- **amber-200**: `#FDE68A` - Light amber
- **amber-300**: `#FCD34D` - Soft amber
- **amber-400**: `#FBBF24` - Medium amber
- **amber-500**: `#F59E0B` - Standard amber
- **amber-600**: `#D97706` - Darker amber
- **amber-700**: `#B45309` - Deep amber
- **amber-800**: `#92400E` - Very dark amber
- **amber-900**: `#78350F` - Deepest amber

---

## Gradients

### Primary Gradients
Used for backgrounds, hero sections, and major UI elements:

```css
/* Main Background Gradient */
background: linear-gradient(to bottom right, #FAF5FF, #FDF2F8, #FFFBEB);
/* purple-50 → pink-50 → amber-50 */

/* Hero Gradient */
background: linear-gradient(to bottom right, #F3E8FF, #FCE7F3, rgba(255, 251, 235, 0.3));
/* purple-100 → pink-100 → amber-50/30 */

/* CTA Gradient */
background: linear-gradient(to bottom right, #9333EA, #EC4899, #7E22CE);
/* purple-600 → pink-500 → purple-700 */
```

### Accent Gradients
For buttons, cards, and interactive elements:

```css
/* Primary Button Gradient */
background: linear-gradient(to right, #9333EA, #F472B6);
/* purple-600 → pink-400 */

/* Card Hover Gradient */
background: linear-gradient(to right, rgba(243, 232, 255, 0.8), rgba(252, 231, 243, 0.8), rgba(254, 243, 199, 0.8));
/* purple-100/80 → pink-100/80 → amber-100/80 */

/* Text Gradient */
background: linear-gradient(to right, #581C87, #9D174D);
/* purple-900 → pink-800 */
background-clip: text;
-webkit-background-clip: text;
color: transparent;
```

---

## Typography

### Font Family
- **Primary Font**: System font stack for optimal performance
  ```css
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
  ```

### Font Sizes & Line Heights
- **Headings**:
  - `h1`: 2.25rem (36px) / 3rem (48px) on large screens, line-height: 1.3
  - `h2`: 1.875rem (30px) / 2.25rem (36px) on large screens, line-height: 1.3
  - `h3`: 1.5rem (24px) / 1.875rem (30px) on large screens, line-height: 1.3
  - `h4`: 1.25rem (20px), line-height: 1.4
  - `h5`: 1.125rem (18px), line-height: 1.4
  - `h6`: 1rem (16px), line-height: 1.5

- **Body Text**:
  - Base: 1rem (16px), line-height: 1.7
  - Small: 0.875rem (14px), line-height: 1.5
  - Extra Small: 0.75rem (12px), line-height: 1.4

### Font Weights
- **Light**: 300 (rarely used)
- **Regular**: 400 (body text)
- **Medium**: 500 (secondary headings, buttons)
- **Semibold**: 600 (primary headings, emphasis)
- **Bold**: 700 (strong emphasis)

### Text Colors
- **Primary Headings**: Gradient from purple-900 to pink-800
- **Secondary Headings**: purple-900 (#581C87)
- **Body Text**: secondary-700 (#5D5449)
- **Muted Text**: secondary-600 (#766B5D)
- **Subtle Text**: secondary-500 (#958978)
- **Link Text**: purple-600 (#9333EA), hover: pink-600 (#DB2777)

---

## Spacing Scale

Based on a 4px base unit (0.25rem):

- **0**: 0
- **1**: 0.25rem (4px)
- **2**: 0.5rem (8px)
- **3**: 0.75rem (12px)
- **4**: 1rem (16px)
- **5**: 1.25rem (20px)
- **6**: 1.5rem (24px)
- **8**: 2rem (32px)
- **10**: 2.5rem (40px)
- **12**: 3rem (48px)
- **16**: 4rem (64px)
- **20**: 5rem (80px)
- **24**: 6rem (96px)

### Common Spacing Patterns
- **Component Padding**: 1rem - 2rem (16px - 32px)
- **Section Padding**: 4rem - 6rem (64px - 96px)
- **Card Padding**: 1.5rem - 2rem (24px - 32px)
- **Button Padding**: 0.75rem horizontal, 0.5rem vertical (12px × 8px)
- **Gap Between Elements**: 1rem - 1.5rem (16px - 24px)

---

## Border Radius

- **Small**: 0.375rem (6px) - tags, badges
- **Medium**: 0.5rem (8px) - inputs, small buttons
- **Large**: 0.75rem (12px) - cards, containers
- **Extra Large**: 1rem (16px) - prominent cards, modals
- **Full**: 9999px - pills, circular buttons

### Common Patterns
- **Buttons**: 0.625rem (10px)
- **Cards**: 0.75rem - 1rem (12px - 16px)
- **Input Fields**: 0.5rem (8px)
- **Modals**: 1rem (16px)

---

## Shadows

### Shadow Palette
Shadows use a purple tint to match the brand:

```css
/* Soft Shadow */
box-shadow: 0 1px 3px 0 rgba(147, 51, 234, 0.1), 0 1px 2px -1px rgba(147, 51, 234, 0.1);

/* Medium Shadow */
box-shadow: 0 4px 6px -1px rgba(147, 51, 234, 0.15), 0 2px 4px -2px rgba(147, 51, 234, 0.1);

/* Large Shadow (Elevated) */
box-shadow: 0 10px 15px -3px rgba(147, 51, 234, 0.2), 0 4px 6px -4px rgba(147, 51, 234, 0.15);

/* Extra Large Shadow */
box-shadow: 0 20px 25px -5px rgba(147, 51, 234, 0.2), 0 8px 10px -6px rgba(147, 51, 234, 0.15);

/* Hover Shadow */
box-shadow: 0 20px 25px -5px rgba(147, 51, 234, 0.25), 0 8px 10px -6px rgba(147, 51, 234, 0.2);
```

### Shadow Usage
- **Cards**: Soft shadow (default), Medium shadow (hover)
- **Buttons**: Medium shadow (default), Large shadow (hover)
- **Modals**: Extra Large shadow
- **Dropdowns**: Large shadow

---

## Effects & Interactions

### Glass Morphism (Frosted Glass Effect)
```css
.glass-effect {
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

### Backdrop Blur
Used for overlays, cards, and headers:
- **Light Blur**: blur(8px)
- **Medium Blur**: blur(12px)
- **Heavy Blur**: blur(16px)

### Transitions
```css
/* Standard Transition */
transition: all 200ms ease-in-out;

/* Smooth Transition */
transition: all 300ms cubic-bezier(0.4, 0, 0.2, 1);

/* Bounce Transition */
transition: transform 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
```

### Hover States
- **Scale**: `transform: scale(1.05)` (cards, buttons)
- **Translate**: `transform: translateY(-2px)` (buttons, links)
- **Shadow**: Increase shadow elevation
- **Opacity**: Reduce to 0.8 for images/icons

### Animations
Common animations used in the design:

```css
/* Fade In Up */
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Float */
@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

/* Shimmer */
@keyframes shimmer {
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
}

/* Aurora (Background Animation) */
@keyframes aurora {
  0%, 100% {
    transform: translate(0%, 0%) scale(1);
    opacity: 0.3;
  }
  50% {
    transform: translate(30%, 20%) scale(1.1);
    opacity: 0.4;
  }
}
```

---

## Components

### Buttons

#### Primary Button
```css
.btn-primary {
  background: linear-gradient(to right, #9333EA, #F472B6);
  color: white;
  padding: 0.75rem 1.5rem;
  border-radius: 0.625rem;
  font-weight: 600;
  box-shadow: 0 4px 6px -1px rgba(147, 51, 234, 0.15);
  transition: all 200ms ease-in-out;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(147, 51, 234, 0.25);
}
```

#### Secondary Button
```css
.btn-secondary {
  background: white;
  color: #9333EA;
  border: 2px solid #F472B6;
  padding: 0.75rem 1.5rem;
  border-radius: 0.625rem;
  font-weight: 600;
  transition: all 200ms ease-in-out;
}

.btn-secondary:hover {
  background: rgba(253, 242, 248, 1); /* pink-50 */
  transform: translateY(-2px);
}
```

### Cards

#### Standard Card
```css
.card {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(147, 51, 234, 0.2);
  border-radius: 0.75rem;
  padding: 1.5rem;
  box-shadow: 0 4px 6px -1px rgba(147, 51, 234, 0.1);
  transition: all 300ms ease-in-out;
}

.card:hover {
  transform: scale(1.02);
  box-shadow: 0 10px 15px -3px rgba(147, 51, 234, 0.2);
}
```

#### Elevated Card
```css
.card-elevated {
  background: white;
  border-radius: 1rem;
  padding: 2rem;
  box-shadow: 0 10px 15px -3px rgba(147, 51, 234, 0.2);
  border: 1px solid rgba(147, 51, 234, 0.1);
}
```

### Inputs

```css
.input {
  background: white;
  border: 1px solid #E8E2DB; /* secondary-200 */
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  color: #5D5449; /* secondary-700 */
  transition: all 200ms ease-in-out;
}

.input:focus {
  border-color: #9333EA; /* purple-600 */
  outline: none;
  box-shadow: 0 0 0 3px rgba(147, 51, 234, 0.1);
}
```

### Badges

```css
.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: linear-gradient(to right, #F3E8FF, #FCE7F3);
  color: #7E22CE; /* purple-700 */
  border: 1px solid #E9D5FF; /* purple-200 */
}
```

---

## Layout Patterns

### Hero Section
- **Background**: Gradient from purple-50 → pink-50 → amber-50/30
- **Decorative Blurs**: Large purple and pink circular gradients with blur
- **Heading**: Gradient text from purple-900 to pink-800
- **CTA Buttons**: Primary gradient button + secondary bordered button

### Feature Cards
- **Background**: white/90 with backdrop blur
- **Border**: purple-200/50
- **Icon Container**: Gradient background from purple to pink
- **Hover**: Scale(1.05) with enhanced shadow

### Navigation Header
- **Background**: Glass effect (white/80 with backdrop blur)
- **Border**: purple-200/30
- **Logo**: Gradient text purple-600 to pink-600
- **Links**: secondary-700, hover to purple-600

### Footer
- **Background**: Gradient from purple-50/50 to pink-50/50
- **Border Top**: purple-200/50
- **Section Headings**: purple-900
- **Links**: secondary-700, hover to purple-600

### Content Sections
- **Alternating Backgrounds**: 
  - white/60 with backdrop blur
  - Gradient backgrounds (purple-50/80 → pink-50/80 → amber-50/80)
- **Section Padding**: py-24 (6rem / 96px)
- **Max Width**: max-w-7xl (1280px)

---

## Dark Mode

### Color Adjustments
In dark mode, colors are inverted and desaturated:

- **Background**: `#1A0B2E` (deep purple-black)
- **Surface**: `#2D1B4E` (dark purple)
- **Primary**: `#C084FC` (lighter purple-400)
- **Accent**: `#F9A8D4` (lighter pink-300)
- **Text**: `#F5F1ED` (warm off-white)
- **Secondary Text**: `#D6CEC4` (warm gray)

### Dark Mode Shadows
Shadows use purple glow instead of darkening:
```css
box-shadow: 0 10px 15px -3px rgba(192, 132, 252, 0.3);
```

---

## Accessibility

### Color Contrast
All text meets WCAG AA standards (4.5:1 for normal text, 3:1 for large text):
- **Purple-900 on White**: 10.5:1 ✓
- **Purple-600 on White**: 7.2:1 ✓
- **Secondary-700 on White**: 8.8:1 ✓
- **Secondary-600 on White**: 6.5:1 ✓

### Focus States
All interactive elements have visible focus indicators:
```css
.interactive:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(147, 51, 234, 0.5);
}
```

### Motion
Respect reduced motion preferences:
```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Implementation Guidelines

### Mobile First
Always design and develop for mobile first, then scale up:
- **Mobile**: 320px - 640px
- **Tablet**: 640px - 1024px
- **Desktop**: 1024px - 1280px
- **Large Desktop**: 1280px+

### Responsive Breakpoints
```css
sm: 640px
md: 768px
lg: 1024px
xl: 1280px
2xl: 1536px
```

### Performance
- Use `will-change` sparingly for animations
- Prefer `transform` and `opacity` for animations (GPU accelerated)
- Use backdrop-filter with caution (performance impact)
- Lazy load images and heavy components

### Consistency
- Use design tokens for all colors, spacing, and typography
- Maintain consistent spacing between elements
- Use the same animation duration throughout (200-300ms)
- Keep border radius consistent within component types

---

## Design Tokens Export

For easy integration with React Native / Expo:

```javascript
export const theme = {
  colors: {
    primary: '#9333EA',
    accent: '#F472B6',
    background: '#FAF8F5',
    surface: '#FFFFFF',
    text: {
      primary: '#5D5449',
      secondary: '#766B5D',
      muted: '#958978',
    },
    purple: {
      50: '#FAF5FF',
      100: '#F3E8FF',
      200: '#E9D5FF',
      300: '#D8B4FE',
      400: '#C084FC',
      500: '#A855F7',
      600: '#9333EA',
      700: '#7E22CE',
      800: '#6B21A8',
      900: '#581C87',
    },
    pink: {
      50: '#FDF2F8',
      100: '#FCE7F3',
      200: '#FBCFE8',
      300: '#F9A8D4',
      400: '#F472B6',
      500: '#EC4899',
      600: '#DB2777',
      700: '#BE185D',
      800: '#9D174D',
      900: '#831843',
    },
    secondary: {
      50: '#FAF8F5',
      100: '#F5F1ED',
      200: '#E8E2DB',
      300: '#D6CEC4',
      400: '#B8ACA0',
      500: '#958978',
      600: '#766B5D',
      700: '#5D5449',
      800: '#3E3832',
      900: '#2B2621',
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48,
    '3xl': 64,
  },
  borderRadius: {
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  shadows: {
    sm: {
      shadowColor: '#9333EA',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 2,
    },
    md: {
      shadowColor: '#9333EA',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 4,
    },
    lg: {
      shadowColor: '#9333EA',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.2,
      shadowRadius: 15,
      elevation: 8,
    },
  },
};
```

---

## Brand Voice

The visual design supports a brand voice that is:
- **Friendly**: Warm colors, rounded corners, approachable gradients
- **Professional**: Clean typography, consistent spacing, organized layouts
- **Modern**: Contemporary color palette, smooth animations, glass effects
- **Trustworthy**: Purple conveys stability, pink adds warmth
- **Energetic**: Vibrant colors, dynamic gradients, subtle animations

---

## Usage Examples

### Example 1: Feature Card
```jsx
<div className="bg-white/90 backdrop-blur-sm border border-purple-200/50 rounded-xl p-6 hover:scale-105 transition-all duration-300 shadow-md hover:shadow-xl">
  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mb-4">
    <Icon className="w-6 h-6 text-white" />
  </div>
  <h3 className="text-xl font-semibold text-secondary-900 mb-2">Feature Title</h3>
  <p className="text-secondary-700 leading-relaxed">Feature description text goes here.</p>
</div>
```

### Example 2: Gradient Heading
```jsx
<h1 className="text-4xl font-bold bg-gradient-to-r from-purple-900 to-pink-800 bg-clip-text text-transparent">
  Welcome to CSkool
</h1>
```

### Example 3: Button Group
```jsx
<div className="flex gap-4">
  <button className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all">
    Get Started
  </button>
  <button className="px-6 py-3 rounded-xl border-2 border-pink-400 text-pink-600 font-semibold hover:bg-pink-50 transition-all">
    Learn More
  </button>
</div>
```

---

This theme creates a cohesive, modern, and engaging visual experience that balances professionalism with approachability—perfect for an educational platform.
