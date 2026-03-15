# 🚀 VS Code Setup Guide - ResQLink

## Quick Start (3 Simple Steps)

### Step 1: Open Terminal
VS Code lo Terminal open cheyandi:
- Menu: `Terminal` → `New Terminal`
- Shortcut: `Ctrl + ` ` (backtick key)

### Step 2: Install Dependencies
Terminal lo type cheyandi:

```bash
pnpm install
```

**pnpm lekapothe:**
```bash
npm install -g pnpm
pnpm install
```

**OR direct npm use cheyali ante:**
```bash
npm install
```

⏳ Wait 2-3 minutes...

### Step 3: Run Development Server
```bash
pnpm dev
```

**OR npm use chesthe:**
```bash
npm run dev
```

### Step 4: Open Browser
Browser lo vellandi:
```
http://localhost:5173
```

✅ **Done!** Application run avthundi!

---

## 🎯 What You Should See

1. **Landing Page** with animated background
2. **Logo** top-left corner lo
3. **Dark mode toggle** top-right lo
4. **Login/Signup buttons** header lo
5. **Smooth animations** across the page

---

## ⚠️ Troubleshooting

### Error: "Cannot find module"
```bash
rm -rf node_modules
pnpm install
```

### Error: "Port already in use"
Port automatically change avthadi. Just wait!

### Blank Page Shows
Browser hard reload:
- Chrome: `Ctrl + Shift + R`
- Firefox: `Ctrl + F5`

### Animations Not Working
Already fixed! Just refresh page.

---

## 📝 Commands Reference

| Command | Description |
|---------|-------------|
| `pnpm install` | Install all packages |
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm preview` | Preview production build |

---

## ✅ Files Created/Updated

✅ `index.html` - Entry point
✅ `src/main.tsx` - React entry
✅ `package.json` - Added dev script
✅ All animation errors fixed

---

## 🎨 Features Working

- ✅ React Router (all pages)
- ✅ Dark Mode (next-themes)
- ✅ Animations (Motion)
- ✅ Maps (Leaflet)
- ✅ Charts (Recharts)
- ✅ Icons (Lucide)
- ✅ UI Components (Radix)
- ✅ Tailwind CSS v4

---

## 💡 Pro Tips

1. **Auto Reload**: File save chesthe automatic ga page refresh avthadi
2. **Hot Module Replacement**: Code change chesinappudu page state maintain avthundi
3. **Error Display**: Errors browser lo display avthay (orange overlay)
4. **Console**: Browser DevTools lo errors/warnings chudandi (F12)

---

## 🆘 Still Having Issues?

Check these:

1. ✅ Node.js v18+ installed aa?
   ```bash
   node --version
   ```

2. ✅ Correct folder lo unnara?
   ```bash
   ls package.json
   ```
   (Should show package.json file)

3. ✅ Internet connection active aa?
   (Needed for initial install)

4. ✅ Firewall blocking port 5173?
   (Try different port: `pnpm dev --port 3000`)

---

## 📞 Quick Reference

**Start Server:**
```bash
pnpm dev
```

**Stop Server:**
```
Ctrl + C
```

**Restart Server:**
```
Ctrl + C
pnpm dev
```

**Clean Install:**
```bash
rm -rf node_modules
pnpm install
pnpm dev
```

---

✨ **Happy Coding!** ✨
