@echo off
echo ================================
echo Installing Hananeel Pastry Navbar
echo ================================
echo.

echo Installing Tailwind CSS...
call npm install -D tailwindcss postcss autoprefixer
echo.

echo Installing Lucide React Icons...
call npm install lucide-react
echo.

echo ================================
echo Installation Complete!
echo ================================
echo.
echo Next steps:
echo 1. Restart your dev server (Ctrl+C then npm run dev)
echo 2. Refresh your browser
echo 3. See the beautiful new navbar!
echo.
pause

