# Whizible Timesheet App

A comprehensive timesheet management application for Jira that allows users to track their work hours, manage projects, and submit timesheets for approval.

## Features

### Enhanced Save Draft Functionality

The Save Draft feature has been significantly enhanced to ensure **strict data persistence** and **exact state restoration**:

#### Key Features:

1. **Complete State Preservation**
   - Saves all time entries, input values, selected issues, and project selections
   - Preserves exact UI state including active tabs and error states
   - Maintains data integrity with validation and sanitization

2. **Multiple Storage Layers**
   - **Primary**: Backend storage via Forge API
   - **Secondary**: Browser localStorage for offline access
   - **Tertiary**: SessionStorage for immediate recovery

3. **Automatic Save Mechanisms**
   - **Auto-save every 30 seconds** when data is present
   - **Auto-save on page visibility change** (when user navigates away)
   - **Auto-save on page unload** (when user closes tab/browser)
   - **Manual save** via "Save Draft" button

4. **Intelligent Recovery**
   - **Immediate recovery** from sessionStorage on page reload
   - **Backend recovery** for cross-device access
   - **Fallback recovery** from localStorage if backend fails
   - **Draft recovery notifications** with user choice to restore

5. **Data Validation & Integrity**
   - Validates time entry formats (HH:MM)
   - Sanitizes input values to prevent corruption
   - Maintains data consistency across storage layers
   - Version tracking for future compatibility

6. **User Experience Enhancements**
   - **Visual auto-save indicators** showing save status
   - **Comprehensive notifications** for save/load events
   - **Draft recovery prompts** with action buttons
   - **Enhanced save button** with loading states and icons

#### How It Works:

1. **When you click "Save Draft":**
   - Creates a complete snapshot of your current state
   - Validates and sanitizes all data
   - Saves to backend storage (primary)
   - Creates local backup in sessionStorage
   - Shows success notification with details

2. **When you navigate away or close the page:**
   - Automatically saves your current work
   - Stores backup in sessionStorage for immediate recovery
   - Attempts to save to backend (silently)

3. **When you return to the app:**
   - Checks for available drafts
   - Offers to restore your previous work
   - Loads exact state as it was when saved
   - Preserves all selections and time entries

4. **Data Persistence Guarantees:**
   - **Never lose work**: Multiple backup layers ensure data safety
   - **Exact restoration**: State is restored exactly as it was saved
   - **Cross-device access**: Backend storage allows access from any device
   - **Offline capability**: Local storage works even without internet

#### Technical Implementation:

- **Frontend**: React with enhanced state management
- **Backend**: Forge API with robust storage functions
- **Storage**: Multi-layer approach with validation
- **Recovery**: Intelligent fallback mechanisms
- **UI**: Real-time status indicators and notifications

## Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Configure Forge app settings
4. Deploy to your Jira instance

## Usage

### Individual Timesheet Entry

1. **Navigate to Timesheet Entry**: Click on the "Timesheet Entry" tab
2. **Select Tasks**: 
   - Use the search bar to find specific projects or tasks
   - Or check the boxes next to tasks you want to work on
3. **Enter Time Individually**:
   - Click on any time input field for a weekday
   - Type time in HH:MM format (e.g., "08:30" for 8 hours 30 minutes)
   - Press Enter or click outside to save
   - Repeat for each day and task combination
4. **Quick Entry (Optional)**:
   - Use the "Quick Entry" feature to fill multiple cells at once
   - Enter time in HH:MM format and click the checkmark
   - Quick entry only fills empty cells (preserves existing entries)
5. **Save Your Work**:
   - Click "Save Draft" to save your progress
   - Your data is automatically saved every 30 seconds
   - Click "Submit Timesheet" when complete

### Time Entry Format

- **Format**: HH:MM (24-hour format)
- **Examples**: "08:00", "12:30", "16:45", "00:00"
- **Validation**: Hours 0-23, Minutes 0-59
- **Auto-completion**: Type "8" and it will auto-complete to "08:00"

### Troubleshooting

If you encounter issues with individual timesheet entry:

1. **Check the troubleshooting guide**: See `TROUBLESHOOTING.md`
2. **Run diagnostic tests**: Use `test-individual-timesheet.js` in browser console
3. **Debug the application**: Use debug functions in browser console
4. **Contact support**: If issues persist

### Debug Commands

Run these in the browser console for debugging:

```javascript
// Check WeeklyTimesheet component state
window.debugWeeklyTimesheet();

// Check MyTimesheet component state  
window.debugRefreshMyTimesheet();
window.debugCheckLocalStorage();

// Run comprehensive tests
window.testIndividualTimesheet();
```

## Support

For issues or questions about the Save Draft functionality, please check the console logs for detailed debugging information.

