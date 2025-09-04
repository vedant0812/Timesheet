# Debugging Saved Timesheet Entries Issue

## Current Status
Saved timesheet entries are still not displaying on browser page refresh despite multiple fixes implemented.

## Debugging Steps

### 1. Check Console Logs
Open browser console and look for these key messages:

```
✅ Expected Messages:
- "Loading saved draft for week: [date]"
- "Found session data: [data]"
- "Session data matches current week, restoring..."
- "Restoring draft data: [data]"
- "WeeklyTimesheet: Component mounted"
- "WeeklyTimesheet ready event dispatched"
- "WeeklyTimesheet ready event received"
- "Time entries loaded: [data]"
- "Input values converted from time entries: [data]"

❌ Error Messages to Look For:
- "WeeklyTimesheet ref not ready"
- "All force load attempts failed"
- "Error restoring draft data"
- "Failed to save to sessionStorage"
```

### 2. Check Component State
In browser console, run:
```javascript
// Check if component is ready
window.checkTimesheetState()

// Expected output:
{
  hasRef: true,
  pendingData: null,
  currentUser: { id: "...", name: "..." },
  weekPeriod: { start: "...", end: "..." }
}
```

### 3. Check Session Storage
In browser console, run:
```javascript
// Check session storage for saved drafts
const currentWeek = new Date().toISOString().split('T')[0];
const sessionKey = `draft_backup_${currentWeek}`;
const sessionData = sessionStorage.getItem(sessionKey);
console.log('Session data:', sessionData);

// Check if data exists
if (sessionData) {
  const parsed = JSON.parse(sessionData);
  console.log('Parsed session data:', parsed);
  console.log('Time entries count:', Object.keys(parsed.timeEntries || {}).length);
  console.log('Input values count:', Object.keys(parsed.inputValues || {}).length);
}
```

### 4. Check Backend Storage
In browser console, run:
```javascript
// Check if backend has drafts
// This requires the invoke function to be available
if (typeof invoke === 'function') {
  invoke('getTimesheetDrafts').then(result => {
    console.log('Backend drafts result:', result);
    if (result?.success && result.drafts) {
      console.log('Total drafts:', result.drafts.length);
      result.drafts.forEach((draft, index) => {
        console.log(`Draft ${index}:`, {
          id: draft.id,
          periodStart: draft.periodStart,
          periodEnd: draft.periodEnd,
          timeEntriesCount: Object.keys(draft.timeEntries || {}).length,
          inputValuesCount: Object.keys(draft.inputValues || {}).length
        });
      });
    }
  }).catch(error => {
    console.error('Error fetching drafts:', error);
  });
}
```

### 5. Manual Data Loading Test
If you have saved draft data, try manually loading it:

```javascript
// Get the draft data from session storage or backend
const draftData = /* your draft data */;

// Force load the data
window.forceLoadTimesheetData(draftData);
```

### 6. Check Component Mounting
Verify that the WeeklyTimesheet component is properly mounting:

```javascript
// Check if component events are firing
window.addEventListener('weeklyTimesheetReady', (event) => {
  console.log('Component ready event received:', event.detail);
});

window.addEventListener('timesheetDataLoaded', (event) => {
  console.log('Data loaded event received:', event.detail);
});
```

## Common Issues and Solutions

### Issue 1: Component Ref Not Ready
**Symptoms**: "WeeklyTimesheet ref not ready" messages
**Solution**: The component is mounting after the data restoration attempt

**Debug**: Check if the component is actually rendering:
```javascript
// Look for the component in the DOM
document.querySelector('[data-testid="weekly-timesheet"]') // if you have test IDs
// or
document.querySelector('.TimesheetContainer') // based on styled component
```

### Issue 2: Data Not Being Saved
**Symptoms**: No session data or backend drafts found
**Solution**: Check if the save functionality is working

**Debug**: 
1. Enter some time entries
2. Wait for auto-save or manually save
3. Check console for save success messages
4. Verify data appears in session storage

### Issue 3: Data Format Mismatch
**Symptoms**: Data exists but doesn't load properly
**Solution**: Verify data structure matches expected format

**Expected Format**:
```javascript
{
  timeEntries: {
    "issue-id-date": 8.0,
    "issue-id-date": 6.5
  },
  inputValues: {
    "issue-id-date": "08:00",
    "issue-id-date": "06:30"
  },
  periodStart: "2024-01-15T00:00:00.000Z",
  periodEnd: "2024-01-21T00:00:00.000Z"
}
```

### Issue 4: Timing Issues
**Symptoms**: Data loads on week change but not on page refresh
**Solution**: The component mounting timing is different between scenarios

**Debug**: 
1. Check if `useEffect` dependencies are correct
2. Verify component lifecycle events
3. Check for race conditions

## Advanced Debugging

### 1. Add More Logging
Add these console.log statements to track the flow:

```javascript
// In TimesheetPage.js, add to loadSavedDraft function
console.log('=== LOAD SAVED DRAFT START ===');
console.log('Current user:', currentUser);
console.log('Week period:', weekPeriod);
console.log('WeeklyTimesheet ref:', weeklyTimesheetRef.current);

// In WeeklyTimesheet.js, add to loadWeekData method
console.log('=== LOAD WEEK DATA START ===');
console.log('Received data:', savedData);
console.log('Current timeEntries:', timeEntries);
console.log('Current inputValues:', inputValues);
```

### 2. Check React DevTools
1. Install React DevTools browser extension
2. Open DevTools and go to Components tab
3. Find WeeklyTimesheet component
4. Check its state and props
5. Verify if data is being passed correctly

### 3. Network Tab
1. Open DevTools Network tab
2. Refresh the page
3. Look for API calls to `getTimesheetDrafts`
4. Check response data and timing

## Testing Scenarios

### Test 1: Fresh Page Load
1. Clear browser cache and cookies
2. Load the page fresh
3. Enter some time entries
4. Save the data
5. Refresh the page
6. Check if data appears

### Test 2: Week Change
1. Load page with saved data
2. Change to a different week
3. Verify data loads correctly
4. Change back to original week
5. Verify data is still there

### Test 3: Browser Restart
1. Save some data
2. Close browser completely
3. Reopen browser and navigate to page
4. Check if data persists

## Next Steps

If the issue persists after following these debugging steps:

1. **Collect Debug Information**:
   - Console logs
   - Component state
   - Session storage data
   - Backend API responses

2. **Identify Root Cause**:
   - Is data being saved?
   - Is data being retrieved?
   - Is component mounting properly?
   - Is data being passed correctly?

3. **Implement Additional Fixes**:
   - Add more robust error handling
   - Implement progressive data loading
   - Add data validation and recovery
   - Consider alternative data loading approaches

## Contact Information

If you need further assistance, please provide:
- Console logs from the debugging steps above
- Screenshots of any error messages
- Steps to reproduce the issue
- Browser and OS information

