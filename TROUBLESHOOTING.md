# Timesheet Troubleshooting Guide

## Issue: Cannot Fill Timesheet Individually

If you're having trouble filling timesheets individually, follow these troubleshooting steps:

### 1. Check Browser Console for Errors

1. Open your browser's Developer Tools (F12 or right-click → Inspect)
2. Go to the Console tab
3. Look for any red error messages
4. If you see errors, note them down for support

### 2. Debug the Application

Run these debug commands in the browser console to check the application state:

```javascript
// Check WeeklyTimesheet component state
window.debugWeeklyTimesheet();

// Check MyTimesheet component state
window.debugRefreshMyTimesheet();
window.debugCheckLocalStorage();
window.debugCheckSavedEntries();

// Check overall timesheet data
window.debugTimesheetData();
```

### 3. Common Issues and Solutions

#### Issue: Time input fields are disabled
**Symptoms**: Time entry boxes appear grayed out or you can't click on them
**Solution**: 
- Check if the day is a weekend (Saturday/Sunday) - these are disabled by default
- Check if the day is a holiday - holidays are also disabled
- Make sure you have selected at least one task/issue

#### Issue: Time input validation errors
**Symptoms**: Red border around time input fields or error messages
**Solution**:
- Enter time in HH:MM format (e.g., "08:30" for 8 hours 30 minutes)
- Use numbers 0-23 for hours and 0-59 for minutes
- Examples: "08:00", "12:30", "16:45"

#### Issue: No projects or tasks visible
**Symptoms**: Empty project list or no tasks shown
**Solution**:
- Refresh the page (F5 or Ctrl+R)
- Check your internet connection
- Make sure you have assigned tasks in Jira
- Try switching between different weeks

#### Issue: Time entries not saving
**Symptoms**: Time entries disappear after page refresh
**Solution**:
- Click "Save Draft" button to save your work
- Check if you have sufficient browser storage space
- Try using a different browser
- Clear browser cache and cookies

#### Issue: Quick entry not working
**Symptoms**: Quick entry button doesn't apply time to all cells
**Solution**:
- Make sure you have selected at least one task
- Enter time in HH:MM format in the quick entry field
- Quick entry only fills empty cells (preserves existing entries)

### 4. Step-by-Step Individual Timesheet Entry

1. **Select Tasks**: 
   - Use the search bar to find projects or tasks
   - Or check the boxes next to tasks you want to work on

2. **Enter Time**:
   - Click on any time input field for a weekday
   - Type time in HH:MM format (e.g., "08:30")
   - Press Enter or click outside to save
   - Repeat for each day and task

3. **Save Your Work**:
   - Click "Save Draft" to save your progress
   - Or click "Submit Timesheet" when complete

### 5. Browser Compatibility

The application works best with:
- Chrome (recommended)
- Firefox
- Safari
- Edge

### 6. Data Recovery

If you lose your timesheet data:

1. **Check for Drafts**: The app automatically saves drafts every 30 seconds
2. **Refresh Page**: Sometimes data is restored on page refresh
3. **Check Different Weeks**: Your data might be saved for a different week
4. **Browser Storage**: Check if browser storage is full or disabled

### 7. Getting Help

If the above steps don't resolve your issue:

1. **Collect Debug Information**:
   ```javascript
   // Run this in browser console and copy the output
   console.log('Debug Info:', {
     userAgent: navigator.userAgent,
     localStorage: localStorage.length,
     sessionStorage: sessionStorage.length,
     timestamp: new Date().toISOString()
   });
   ```

2. **Contact Support** with:
   - Screenshots of the issue
   - Browser console errors
   - Debug information from step 1
   - Steps to reproduce the issue

### 8. Prevention Tips

- **Save Frequently**: Use "Save Draft" button regularly
- **Use Supported Browsers**: Stick to Chrome, Firefox, Safari, or Edge
- **Check Task Selection**: Make sure tasks are selected before entering time
- **Validate Time Format**: Always use HH:MM format for time entries
- **Avoid Multiple Tabs**: Don't open the timesheet in multiple browser tabs

### 9. Performance Tips

- **Close Other Tabs**: Free up browser memory
- **Clear Cache**: Regularly clear browser cache
- **Use Wired Connection**: Avoid WiFi for better stability
- **Restart Browser**: If the app becomes slow or unresponsive

---

**Note**: This troubleshooting guide covers the most common issues. If your problem persists, please contact support with detailed information about your specific issue.

