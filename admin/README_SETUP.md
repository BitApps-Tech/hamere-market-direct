# React Admin Setup Guide

## Quick Start

1. **Create the admin app:**
```bash
cd hananeel-sweet-retreat
npm create vite@latest admin -- --template react-ts
cd admin
npm install
```

2. **Install all dependencies:**
```bash
npm install react-router-dom @reduxjs/toolkit react-redux @reduxjs/toolkit axios
npm install react-hook-form @hookform/resolvers zod
npm install @tanstack/react-table
npm install @tiptap/react @tiptap/starter-kit @tiptap/extension-image @tiptap/extension-link
npm install react-dropzone
npm install react-i18next i18next
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
npm install @mui/x-date-pickers date-fns
npm install sonner zustand
npm install -D @types/node vitest @testing-library/react @testing-library/jest-dom
```

3. **Create `.env` file:**
```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_APP_NAME=Hananeel Admin
```

4. **Copy the provided files:**
   - All files in `admin/src/` directory structure
   - Update your `vite.config.ts` if needed

5. **Start development server:**
```bash
npm run dev
```

## File Structure

```
admin/
├── src/
│   ├── api/
│   │   ├── apiSlice.ts        # RTK Query API slice
│   │   └── client.ts          # Axios client with interceptors
│   ├── components/
│   │   ├── AuthGuard.tsx      # Route protection & permission gates
│   │   └── layout/            # Layout components (to be created)
│   ├── hooks/
│   │   └── useAuth.ts         # Auth hook
│   ├── pages/                 # Page components (to be created)
│   ├── store/
│   │   ├── store.ts           # Redux store
│   │   └── slices/
│   │       └── authSlice.ts   # Auth state
│   ├── theme/
│   │   └── theme.ts           # MUI theme
│   ├── App.tsx                # Main app component
│   └── main.tsx               # Entry point
├── .env
└── package.json
```

## Key Features Implemented

- ✅ Redux Toolkit + RTK Query setup
- ✅ Axios client with auto-refresh on 401
- ✅ Auth guard and permission gates
- ✅ Login page with form validation
- ✅ Theme configuration (light/dark ready)
- ✅ Route structure with protected routes

## Next Steps

Create the remaining pages and components following the patterns established in:
- Login.tsx
- AuthGuard.tsx
- apiSlice.ts

All API endpoints are already configured in `apiSlice.ts`!

