# ResQLink - Emergency Response Platform

Emergency response platform that connects patients, hospitals, and ambulances in real-time during medical emergencies.

## ✅ Latest Fixes (March 15, 2026)

**Fixed React Ref Warnings:**
- ✅ All UI components now use `React.forwardRef` properly
- ✅ Button, Dialog, Popover, Select, Accordion triggers fixed
- ✅ No more console warnings
- ✅ Better accessibility and keyboard navigation

See `/FIXES_APPLIED.md` for complete details.

---

## 🚀 VS Code lo Run cheyadam - Complete Guide

### Prerequisites (Install cheyandi)
1. **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
2. **npm** (comes with Node.js) or **pnpm** (recommended)
   ```bash
   # pnpm install cheyali ante:
   npm install -g pnpm
   ```

### Step-by-Step Installation

**1. Terminal open cheyandi VS Code lo:**
   - VS Code lo project folder open cheyandi
   - Top menu: `Terminal` → `New Terminal` (or press `` Ctrl + ` ``)

**2. Dependencies Install cheyandi:**
   ```bash
   # pnpm use chesthe (recommended):
   pnpm install
   
   # OR npm use chesthe:
   npm install
   ```
   
   This will take 2-3 minutes. Wait until you see "Done" message.

**3. Development Server Start cheyandi:**
   ```bash
   # pnpm use chesthe:
   pnpm dev
   
   # OR npm use chesthe:
   npm run dev
   ```

**4. Browser lo Open cheyandi:**
   - Terminal lo message vasthadhi: `Local: http://localhost:5173/`
   - Browser open chesi ee URL lo vellandi:
   ```
   http://localhost:5173
   ```
   - OR Ctrl + Click cheyyandi URL meedha

**5. Stop cheyadam:**
   - Terminal lo `Ctrl + C` press cheyandi

### ⚠️ Common Issues & Solutions

**Issue 1: "command not found: pnpm"**
```bash
# Solution: pnpm install cheyandi
npm install -g pnpm

# Then try again:
pnpm install
```

**Issue 2: "Port 5173 already in use"**
```bash
# Solution: Different port use chesthadi automatically
# OR manually kill the process:
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID_NUMBER> /F

# Mac/Linux:
lsof -ti:5173 | xargs kill -9
```

**Issue 3: "Cannot find module 'react'"**
```bash
# Solution: node_modules delete chesi re-install:
# Windows:
rmdir /s /q node_modules
pnpm install

# Mac/Linux:
rm -rf node_modules
pnpm install
```

**Issue 4: Blank white screen vasthe**
```bash
# Solution: Browser cache clear cheyandi
# Chrome: Ctrl + Shift + R (hard reload)
# Firefox: Ctrl + F5
```

**Issue 5: Dark mode working kaledhu**
```bash
# Already fixed! Just refresh the page
```

### ✅ Verification

Application correctly run aithunda check cheyadam:

1. ✅ Landing page load avthunda?
2. ✅ Dark mode toggle working aa?
3. ✅ Login/Signup buttons click avthunaya?
4. ✅ Animated backgrounds moving aa?
5. ✅ No errors in browser console?

### 📁 Important Files

```
project/
├── index.html           # Entry HTML file
├── package.json         # Dependencies & scripts
├── vite.config.ts      # Vite configuration
├── src/
│   ├── main.tsx        # Entry point
│   ├── app/
│   │   ├── App.tsx     # Main app component
│   │   ├── routes.ts   # All routes
│   │   ├── pages/      # All pages
│   │   └── components/ # Reusable components
│   └── styles/
│       ├── index.css   # Main stylesheet
│       ├── theme.css   # Dark mode styles
│       └── fonts.css   # Font imports
```