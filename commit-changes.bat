@echo off
echo ========================================
echo Committing Changes to Git
echo ========================================
echo.

echo Step 1: Staging all changes...
git add .
echo.

echo Step 2: Creating commit...
git commit -m "Fixed Admin Dashboard stats, SMS system, and added support staff count

- Fixed Admin Dashboard to show real data (students, teachers, support staff)
- Fixed SMS Management recipient loading and selection
- Configured Africa's Talking SMS integration (sandbox mode)
- Fixed sender ID issue for sandbox mode
- Enhanced error handling in SMS components
- Added comprehensive logging and debugging
- Updated dashboard statistics cards with new design
- Fixed React warnings in SMSManagement component
- Database settings updated for SMS functionality"
echo.

echo Step 3: Checking status...
git status
echo.

echo ========================================
echo Commit Complete!
echo ========================================
echo.
echo The 'M' (Modified) markers should now be gone.
echo.
echo If you want to push to remote repository, run:
echo   git push
echo.
pause
