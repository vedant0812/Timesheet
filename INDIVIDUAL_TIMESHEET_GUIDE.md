# Individual Timesheet Entry Guide

## Overview

The Individual Timesheet Entry feature allows you to enter time for specific tasks on specific days. This guide will walk you through the process step by step.

## Getting Started

### 1. Access the Timesheet Entry

1. Open the Whizible Timesheet application
2. Click on the **"Timesheet Entry"** tab
3. You'll see a weekly grid with projects and tasks

### 2. Understanding the Interface

The timesheet interface consists of:

- **Project List**: Shows all your assigned projects
- **Task List**: Shows tasks within each project
- **Weekly Grid**: 7 columns for each day of the week
- **Time Input Fields**: Individual cells for entering time
- **Quick Entry**: Tool for bulk time entry
- **Save/Submit Buttons**: For saving and submitting your timesheet

## Step-by-Step Individual Time Entry

### Step 1: Select Tasks

**Option A: Using Search**
1. Use the search bar at the top
2. Type project name or task name
3. Select from the dropdown results

**Option B: Using Checkboxes**
1. Find your project in the list
2. Check the boxes next to tasks you want to work on
3. Selected tasks will be highlighted

### Step 2: Enter Time Individually

1. **Click on a time input field** for a weekday (Monday-Friday)
2. **Type the time** in HH:MM format:
   - `08:00` = 8 hours
   - `08:30` = 8 hours 30 minutes
   - `12:45` = 12 hours 45 minutes
3. **Press Enter** or click outside the field to save
4. **Repeat** for each day and task combination

### Step 3: Use Quick Entry (Optional)

If you want to enter the same time for multiple cells:

1. **Select tasks** you want to fill
2. **Enter time** in the Quick Entry field (top-left)
3. **Click the checkmark** button
4. **Time will be applied** to all empty cells for selected tasks

**Note**: Quick entry only fills empty cells and preserves existing entries.

### Step 4: Save Your Work

1. **Save Draft**: Click "Save Draft" to save your progress
2. **Auto-save**: Your work is automatically saved every 30 seconds
3. **Submit**: Click "Submit Timesheet" when complete

## Time Entry Rules

### Valid Time Formats

✅ **Correct Examples**:
- `08:00` - 8 hours
- `12:30` - 12 hours 30 minutes
- `16:45` - 16 hours 45 minutes
- `00:00` - No time
- `23:59` - 23 hours 59 minutes

❌ **Incorrect Examples**:
- `8:30` - Missing leading zero
- `25:00` - Hours exceed 24
- `12:60` - Minutes exceed 59
- `abc` - Invalid characters

### Auto-Completion Features

The system helps you enter time correctly:

- **Type "8"** → Auto-completes to "08:00"
- **Type "8:"** → Auto-completes to "08:00"
- **Type "8:3"** → Auto-completes to "08:30"
- **Press Enter** → Saves the entry
- **Click outside** → Saves the entry

### Day Restrictions

- **Weekdays (Mon-Fri)**: Time entry allowed
- **Weekends (Sat-Sun)**: Time entry disabled
- **Holidays**: Time entry disabled (shown in blue)

## Advanced Features

### 1. Task Selection Modes

**Single Task Selection**:
- Click checkbox next to one task
- Enter time for that specific task

**Multiple Task Selection**:
- Check multiple task boxes
- Enter time for all selected tasks

**Project Filtering**:
- Use search to filter by project
- Only tasks from that project will show

### 2. Data Persistence

Your timesheet data is saved in multiple places:

- **Auto-save**: Every 30 seconds
- **Manual save**: When you click "Save Draft"
- **Page unload**: When you close the tab
- **Cross-device**: Available on different devices

### 3. Data Recovery

If you lose your data:

1. **Refresh the page** - Data often restores automatically
2. **Check different weeks** - Data might be saved for a different week
3. **Look for draft notifications** - App will offer to restore drafts
4. **Check browser storage** - Data is stored locally

## Troubleshooting Common Issues

### Issue: Can't Click on Time Fields

**Possible Causes**:
- Day is a weekend (Saturday/Sunday)
- Day is a holiday
- No tasks are selected
- Browser compatibility issue

**Solutions**:
- Select at least one task
- Try a weekday (Monday-Friday)
- Check if the day is marked as a holiday
- Try a different browser

### Issue: Time Entry Not Saving

**Possible Causes**:
- Invalid time format
- Browser storage full
- Network connectivity issues

**Solutions**:
- Use HH:MM format (e.g., "08:30")
- Clear browser cache and cookies
- Check internet connection
- Try "Save Draft" button

### Issue: No Projects or Tasks Visible

**Possible Causes**:
- No assigned tasks in Jira
- Data loading error
- Network connectivity issues

**Solutions**:
- Refresh the page (F5)
- Check your Jira assignments
- Try switching weeks
- Contact your administrator

### Issue: Quick Entry Not Working

**Possible Causes**:
- No tasks selected
- Invalid time format
- All cells already have entries

**Solutions**:
- Select at least one task
- Use HH:MM format in quick entry
- Quick entry only fills empty cells

## Best Practices

### 1. Regular Saving
- Use "Save Draft" frequently
- Don't rely only on auto-save
- Save before switching weeks

### 2. Time Entry
- Use consistent time format (HH:MM)
- Enter time as you work (don't wait until end of week)
- Double-check your entries before submitting

### 3. Task Selection
- Select tasks before entering time
- Use search for large project lists
- Review selected tasks before bulk operations

### 4. Browser Usage
- Use supported browsers (Chrome, Firefox, Safari, Edge)
- Don't open multiple tabs of the timesheet
- Keep browser updated

## Keyboard Shortcuts

- **Enter**: Save time entry and move to next cell
- **Tab**: Move to next cell
- **Arrow Keys**: Navigate between cells
- **Escape**: Cancel current entry

## Support and Help

### Debug Information

If you need help, collect this information:

1. **Run debug commands** in browser console:
   ```javascript
   window.debugWeeklyTimesheet();
   window.testIndividualTimesheet();
   ```

2. **Check browser console** for error messages

3. **Note your browser** and version

### Getting Help

1. **Check this guide** for common solutions
2. **Review troubleshooting guide** (`TROUBLESHOOTING.md`)
3. **Contact support** with:
   - Screenshots of the issue
   - Browser console errors
   - Debug information
   - Steps to reproduce the problem

## Tips for Success

1. **Start early**: Don't wait until Friday to enter your time
2. **Be consistent**: Use the same time format throughout
3. **Save frequently**: Use "Save Draft" regularly
4. **Review before submit**: Double-check all entries
5. **Use quick entry**: For repetitive time entries
6. **Keep browser open**: Don't close the tab while working

---

**Remember**: The individual timesheet entry feature is designed to be flexible and user-friendly. Take your time to learn the interface, and don't hesitate to use the save features frequently.

