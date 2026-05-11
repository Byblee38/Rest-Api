# Formify — UI Style Guide

## Color Palette

| Token | Hex | Usage |
|---|---|---|
| `bg` | `#0F0F13` | Background utama app |
| `surface` | `#18181F` | Card, navbar, modal |
| `surfaceHover` | `#1E1E28` | State hover pada surface |
| `border` | `#2A2A38` | Border card, input, divider |
| `accent` | `#7B61FF` | Primary action, link, highlight |
| `accentLight` | `#9D87FF` | Teks di atas accent dim |
| `accentDim` | `#7B61FF22` | Background badge, tag chip |
| `success` | `#22D3A5` | Status sukses, tag "limit", user badge |
| `danger` | `#FF5F6D` | Error, required marker, tombol logout |
| `text` | `#E8E8F0` | Teks utama |
| `textMuted` | `#8888AA` | Label, deskripsi, placeholder |
| `textDim` | `#55556A` | Hint, teks tersier |

---

## Typography

### Font Family
```
Primary: 'DM Sans', 'Segoe UI', sans-serif
Monospace: monospace (untuk slug, link URL)
```

### Font Scale

| Role | Size | Weight | Color |
|---|---|---|---|
| Page Title | 22px | 800 | `text` |
| Section Title / Modal Title | 18–20px | 700–800 | `text` |
| Card Title | 15px | 700 | `text` |
| Body / Input | 14px | 400 | `text` |
| Label | 13px | 600 | `textMuted` |
| Caption / Tag / Badge | 11–12px | 600–700 | varies |

### Letter Spacing
- Judul besar: `-0.3px` sampai `-0.5px` (tight)
- Label uppercase: `+0.06em` (airy)

---

## Spacing & Layout

| Token | Value | Usage |
|---|---|---|
| Page padding | `32px` | Padding horizontal main content |
| Card padding | `20–22px` | Inner padding card |
| Modal padding | `30–32px` | Inner padding modal |
| Gap grid | `16px` | Gap antar card di grid |
| Gap komponen | `10–12px` | Gap antar elemen dalam satu baris |
| Border radius card | `14px` | Kartu utama |
| Border radius modal | `18px` | Modal/dialog |
| Border radius input | `10px` | Input, textarea, select |
| Border radius button | `8–10px` | Tombol |
| Border radius badge/tag | `4–6px` | Chip, badge kecil |
| Navbar height | `60px` | Fixed top navbar |

---

## Buttons

### Primary Button
```
Background : linear-gradient(135deg, #7B61FF, #9D6FFF)
Color      : #FFFFFF
Border     : none
Box Shadow : 0 4px 20px #7B61FF40
Padding    : 9px 20px
Font Weight: 600
Border Radius: 10px
```

### Secondary Button
```
Background : #18181F (surface)
Border     : 1px solid #2A2A38
Color      : #E8E8F0
Padding    : 9px 18px
Border Radius: 10px
```

### Danger Button (Logout)
```
Background : transparent
Border     : 1px solid #FF5F6D66
Color      : #FF5F6D
Padding    : 7px 14px
Border Radius: 8px
```

### Icon Button (Delete)
```
Size       : 32x32px
Background : transparent
Border     : 1px solid #2A2A38
Color      : #FF5F6D
Border Radius: 8px
```

---

## Inputs & Form Elements

### Text Input / Textarea / Select
```
Background   : #0F0F13 (bg)
Border       : 1.5px solid #2A2A38
Border Focus : 1.5px solid #7B61FF  ← saat fokus
Border Radius: 10px
Padding      : 10px 14px
Font Size    : 14px
Color        : #E8E8F0
```

### Tag Input (Allowed Domains)
```
Container: flex wrap, padding 8px 10px
Background: #0F0F13
Border    : 1.5px solid #2A2A38
Border Radius: 10px

Chip:
  Background : #7B61FF22
  Border     : 1px solid #7B61FF44
  Color      : #9D87FF
  Border Radius: 6px
  Padding    : 2px 8px
```

### Toggle Switch
```
Track ON  : #7B61FF
Track OFF : #2A2A38
Track size: 42x24px, border-radius 12px

Thumb: white, 18x18px, border-radius 50%
Transition: left 0.2s ease
```

---

## Cards

```
Background     : #18181F
Border         : 1px solid #2A2A38
Border (hover) : 1px solid #7B61FF88
Border Radius  : 14px
Padding        : 20px 22px
Transform hover: translateY(-2px)
Transition     : border-color 0.2s, transform 0.15s
```

---

## Navbar

```
Background  : #18181F
Border Bottom: 1px solid #2A2A38
Height      : 60px
Padding     : 0 32px
Position    : sticky top 0
z-index     : 100
```

### Logo
```
Font Weight : 800
Font Size   : 20px
Color       : #7B61FF
Icon        : 28x28px, border-radius 8px
Icon BG     : linear-gradient(135deg, #7B61FF, #9D87FF)
```

---

## Tabs (Detail Form)

```
Active:
  Color       : #7B61FF
  Font Weight : 700
  Border Bottom: 2px solid #7B61FF

Inactive:
  Color       : #8888AA
  Font Weight : 400
  Border Bottom: 2px solid transparent

Transition: color 0.15s
```

---

## Alerts

### Error
```
Background : #FF5F6D18
Border     : 1px solid #FF5F6D44
Color      : #FF5F6D
Padding    : 12px 16px
Border Radius: 10px
```

### Success
```
Background : #22D3A518
Border     : 1px solid #22D3A544
Color      : #22D3A5
Padding    : 12px 16px
Border Radius: 10px
```

---

## Backgrounds & Visual Atmosphere

Untuk menghindari tampilan flat, gunakan radial gradient tipis sebagai overlay:

```css
/* Layout utama */
background-image: radial-gradient(
  ellipse at 80% 0%,
  #7B61FF1A 0%,
  transparent 50%
);

/* Login page */
background-image: radial-gradient(
  ellipse at 60% 10%,
  #7B61FF18 0%,
  transparent 60%
);
```

---

## Avatars & Badges

### User Avatar
```
Size         : 26px circle
Background   : linear-gradient(135deg, #7B61FF, #B06CFE)
Color        : #FFFFFF
Font Size    : 11px
Font Weight  : 700
```

### User Badge (Navbar)
```
Background   : #7B61FF22
Border       : 1px solid #7B61FF44
Color        : #9D87FF
Padding      : 6px 12px
Border Radius: 8px
Font Size    : 13px
```

---

## Summary Design Tokens (CSS Variables)

```css
:root {
  --bg:            #0F0F13;
  --surface:       #18181F;
  --surface-hover: #1E1E28;
  --border:        #2A2A38;
  --accent:        #7B61FF;
  --accent-light:  #9D87FF;
  --accent-dim:    #7B61FF22;
  --success:       #22D3A5;
  --danger:        #FF5F6D;
  --text:          #E8E8F0;
  --text-muted:    #8888AA;
  --text-dim:      #55556A;

  --font-sans: 'DM Sans', 'Segoe UI', sans-serif;
  --font-mono: monospace;

  --radius-card:   14px;
  --radius-modal:  18px;
  --radius-input:  10px;
  --radius-btn:    10px;
}
```
