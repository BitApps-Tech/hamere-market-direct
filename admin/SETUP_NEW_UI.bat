@echo off
echo ================================================================
echo   Hananeel Sweet Retreat - Beautiful UI Setup
echo ================================================================
echo.
echo Installing required packages...
echo.

echo [1/2] Installing Tailwind CSS...
call npm install -D tailwindcss postcss autoprefixer

echo.
echo [2/2] Installing Lucide React Icons...
call npm install lucide-react

echo.
echo ================================================================
echo   Installation Complete!
echo ================================================================
echo.
echo Next steps:
echo.
echo 1. Update src/App.tsx to use new pages (see HOW_TO_USE_NEW_PAGES.md)
echo 2. Restart dev server: npm run dev
echo 3. Refresh your browser
echo 4. Enjoy the beautiful new UI!
echo.
echo Created pages:
echo   - DashboardNew.tsx
echo   - MenuCategoriesNew.tsx
echo   - MenuItemsNew.tsx
echo   - OrdersNew.tsx
echo   - MessagesNew.tsx
echo   - SpecialtiesNew.tsx
echo   - GalleryNew.tsx
echo.
pause

