# 🎨 GlobalModal - Visual Examples

## 📱 How It Looks

### 1️⃣ Active Leave Warning (Current Implementation)

```
╔═══════════════════════════════════╗
║                                   ║
║          ┌─────────┐              ║
║          │   🚫    │  ← Orange bg ║
║          └─────────┘              ║
║                                   ║
║      Active Leave Found           ║  ← Bold title
║                                   ║
║  You already have an approved     ║
║  leave from 01/12/2025 to         ║
║  05/12/2025.                      ║
║                                   ║  ← Detailed message
║  Leave Type: Sick Leave           ║
║  Reason: Medical emergency        ║
║                                   ║
║  You cannot request another       ║
║  leave until your current         ║
║  leave ends.                      ║
║                                   ║
║  ┌─────────────┐ ┌──────────────┐ ║
║  │ 📋 View My  │ │ ✅ OK, Got   │ ║
║  │   Leaves    │ │    It        │ ║
║  └─────────────┘ └──────────────┘ ║
║     Blue           Orange         ║
║                                   ║
╚═══════════════════════════════════╝
```

---

### 2️⃣ Success Modal Example

```
╔═══════════════════════════════════╗
║                                   ║
║          ┌─────────┐              ║
║          │   ✅    │  ← Green bg  ║
║          └─────────┘              ║
║                                   ║
║      Check-In Successful!         ║
║                                   ║
║  You have successfully checked    ║
║  in at 09:00 AM.                  ║
║                                   ║
║  Have a productive day!           ║
║                                   ║
║  ┌───────────────────────────┐   ║
║  │        ✅ Close           │   ║
║  └───────────────────────────┘   ║
║          Green                    ║
║                                   ║
╚═══════════════════════════════════╝
```

---

### 3️⃣ Error Modal Example

```
╔═══════════════════════════════════╗
║                                   ║
║          ┌─────────┐              ║
║          │   ❌    │  ← Red bg    ║
║          └─────────┘              ║
║                                   ║
║      Out of Range                 ║
║                                   ║
║  You must be within 50 meters     ║
║  of the office to check in.       ║
║                                   ║
║  Current distance: 150m           ║
║                                   ║
║  ┌───────────────────────────┐   ║
║  │        ❌ Close           │   ║
║  └───────────────────────────┘   ║
║          Red                      ║
║                                   ║
╚═══════════════════════════════════╝
```

---

### 4️⃣ Confirmation Dialog Example

```
╔═══════════════════════════════════╗
║                                   ║
║          ┌─────────┐              ║
║          │   🗑️    │  ← Red bg   ║
║          └─────────┘              ║
║                                   ║
║      Confirm Delete               ║
║                                   ║
║  Are you sure you want to         ║
║  delete this item?                ║
║                                   ║
║  This action cannot be undone.    ║
║                                   ║
║  ┌─────────────┐ ┌──────────────┐ ║
║  │ ❌ Cancel   │ │ 🗑️ Delete    │ ║
║  └─────────────┘ └──────────────┘ ║
║     Gray            Red           ║
║                                   ║
╚═══════════════════════════════════╝
```

---

### 5️⃣ Info Modal Example

```
╔═══════════════════════════════════╗
║                                   ║
║          ┌─────────┐              ║
║          │   ℹ️    │  ← Blue bg  ║
║          └─────────┘              ║
║                                   ║
║      New Feature Available!       ║
║                                   ║
║  Auto-checkout feature is now     ║
║  enabled. The system will         ║
║  automatically check you out      ║
║  when you leave the office.       ║
║                                   ║
║  ┌───────────────────────────┐   ║
║  │     ℹ️ Got It            │   ║
║  └───────────────────────────┘   ║
║          Blue                     ║
║                                   ║
╚═══════════════════════════════════╝
```

---

## 🎨 Color Schemes

### Success (Green)
- **Icon Background**: `#4CAF5020` (light green)
- **Button**: `#4CAF50` (green)
- **Icon**: ✅
- **Use**: Successful operations

### Error (Red)
- **Icon Background**: `#F4433620` (light red)
- **Button**: `#F44336` (red)
- **Icon**: ❌
- **Use**: Errors, failures, deletions

### Warning (Orange)
- **Icon Background**: `#FF980020` (light orange)
- **Button**: `#FF9800` (orange)
- **Icon**: ⚠️
- **Use**: Warnings, cautions, active states

### Info (Blue)
- **Icon Background**: `#2196F320` (light blue)
- **Button**: `#2196F3` (blue)
- **Icon**: ℹ️
- **Use**: Information, announcements, tips

---

## 📐 Layout Specifications

### Modal Container
- **Width**: Screen width - 60px
- **Max Width**: 400px
- **Padding**: 24px
- **Border Radius**: 20px
- **Shadow**: Elevation 10

### Icon Container
- **Size**: 70x70px
- **Border Radius**: 35px (circular)
- **Icon Font Size**: 40px

### Title
- **Font Size**: 20px
- **Font Weight**: Bold
- **Margin Bottom**: 12px
- **Alignment**: Center

### Message
- **Font Size**: 15px
- **Line Height**: 22px
- **Margin Bottom**: 24px
- **Alignment**: Center

### Buttons
- **Height**: 48px
- **Border Radius**: 12px
- **Font Size**: 15px
- **Font Weight**: 600
- **Gap Between Buttons**: 10px

---

## 🔄 Button Layouts

### Single Button (Full Width)
```
┌─────────────────────────────┐
│     ✅ Action Button        │
└─────────────────────────────┘
```

### Two Buttons (Equal Width)
```
┌──────────────┐ ┌──────────────┐
│ ❌ Cancel    │ │ ✅ Confirm   │
└──────────────┘ └──────────────┘
```

### Three Buttons (Equal Width)
```
┌─────────┐ ┌─────────┐ ┌─────────┐
│ Option1 │ │ Option2 │ │ Option3 │
└─────────┘ └─────────┘ └─────────┘
```

---

## 🎭 Animation Flow

### Opening Animation (Fade)
```
1. Overlay fades in (0 → 60% opacity)
2. Modal scales in (0.9 → 1.0)
3. Duration: 200ms
```

### Closing Animation (Fade)
```
1. Modal scales out (1.0 → 0.9)
2. Overlay fades out (60% → 0 opacity)
3. Duration: 150ms
```

---

## 📱 Responsive Behavior

### Mobile (< 400px width)
- Modal width: Screen width - 60px
- Full padding maintained
- Buttons stack if needed

### Tablet (≥ 400px width)
- Modal width: 400px (max)
- Centered on screen
- Buttons side-by-side

---

## 🎯 User Interaction Flow

### Flow 1: Standard Modal
```
User Action → Show Modal → User Reads → Clicks Close → Modal Closes
```

### Flow 2: Confirmation Modal
```
User Action → Show Modal → User Reads → Makes Choice:
  ├─ Click Confirm → Execute Action → Modal Closes
  └─ Click Cancel → Modal Closes
```

### Flow 3: Multi-Option Modal
```
User Action → Show Modal → User Reads → Selects Option:
  ├─ Option 1 → Action 1 → Modal Closes
  ├─ Option 2 → Action 2 → Modal Closes
  └─ Option 3 → Action 3 → Modal Closes
```

### Flow 4: Active Leave Warning (Current)
```
Click "Request Leave" → Check Active Leaves → Found:
  → Show Warning Modal → User Reads → Makes Choice:
     ├─ "View My Leaves" → Opens Leave List → Modal Stays
     └─ "OK, Got It" → Modal Closes
```

---

## 🌟 Interactive States

### Icon States
```
Normal:   [🚫]  ← Full color
Disabled: [🚫]  ← 50% opacity
```

### Button States
```
Normal:   [Blue Button]       ← Full color
Pressed:  [Darker Blue]       ← 90% opacity
Disabled: [Gray Button]       ← 50% opacity + no touch
```

### Backdrop States
```
Normal:   rgba(0,0,0,0.6)     ← Semi-transparent black
Pressed:  Triggers close      ← If enabled
```

---

## 💡 Best Practices

### DO ✅
- Keep messages concise and clear
- Use appropriate icons for context
- Choose correct type for the situation
- Provide clear action buttons
- Test on different screen sizes

### DON'T ❌
- Don't use long paragraphs
- Don't mix unrelated types
- Don't create ambiguous button labels
- Don't show multiple modals simultaneously
- Don't block critical actions

---

## 🎨 Customization Examples

### Custom Icon with Standard Type
```javascript
icon="🎉"  // Custom celebration icon
type="success"  // Green color scheme
```

### Custom Colors for Buttons
```javascript
buttons={[
  { text: 'Delete', color: '#dc3545' },  // Red
  { text: 'Archive', color: '#6c757d' }, // Gray
  { text: 'Save', color: '#4CAF50' },    // Green
]}
```

### Custom Backdrop Behavior
```javascript
onBackdropPress={() => {
  Alert.alert('Please use buttons to close');
}}
```

---

**Visual Guide Version**: 1.0
**Last Updated**: November 18, 2025
**Created For**: GC-EMS-App GlobalModal Component
