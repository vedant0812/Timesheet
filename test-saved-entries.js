// Test file to verify saved timesheet entries functionality
// This file tests the key functions that handle saving and loading timesheet data

// Mock data structure for testing
const mockSavedDraft = {
  id: "1234567890",
  userId: "test-user-123",
  userDisplayName: "Test User",
  periodStart: "2024-01-15T00:00:00.000Z",
  periodEnd: "2024-01-21T00:00:00.000Z",
  totalHours: 40,
  timeEntries: {
    "issue-1-2024-01-15": 8,
    "issue-1-2024-01-16": 8,
    "issue-1-2024-01-17": 8,
    "issue-1-2024-01-18": 8,
    "issue-1-2024-01-19": 8,
    "issue-2-2024-01-15": 2,
    "issue-2-2024-01-16": 2
  },
  inputValues: {
    "issue-1-2024-01-15": "08:00",
    "issue-1-2024-01-16": "08:00",
    "issue-1-2024-01-17": "08:00",
    "issue-1-2024-01-18": "08:00",
    "issue-1-2024-01-19": "08:00",
    "issue-2-2024-01-15": "02:00",
    "issue-2-2024-01-16": "02:00"
  },
  weekData: {
    MON: 8,
    TUE: 8,
    WED: 8,
    THU: 8,
    FRI: 8,
    SAT: 0,
    SUN: 0
  },
  selectedIssues: [
    { id: "issue-1", summary: "Test Issue 1", projectKey: "TEST" },
    { id: "issue-2", summary: "Test Issue 2", projectKey: "TEST" }
  ],
  selectedProject: { key: "TEST", name: "Test Project" },
  status: "Draft",
  savedDate: "2024-01-15",
  savedAt: "2024-01-15T10:00:00.000Z",
  isDraft: true
};

// Test function to simulate formatTimeInput
function formatTimeInput(hours) {
  if (!hours || hours === 0) return '00:00';
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  return `${wholeHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// Test function to simulate the loadWeekData logic
function testLoadWeekData(savedData) {
  console.log('Testing loadWeekData with:', savedData);
  
  const validatedTimeEntries = {};
  const validatedInputValues = {};
  
  if (savedData && savedData.timeEntries) {
    Object.entries(savedData.timeEntries).forEach(([key, value]) => {
      if (key && typeof value === 'number' && !isNaN(value) && value >= 0) {
        validatedTimeEntries[key] = value;
        validatedInputValues[key] = formatTimeInput(value);
      } else {
        console.warn('Invalid time entry found:', key, value);
      }
    });
  }
  
  console.log('Validated time entries:', validatedTimeEntries);
  console.log('Validated input values:', validatedInputValues);
  
  return { validatedTimeEntries, validatedInputValues };
}

// Test function to simulate the restoreDraftData logic
function testRestoreDraftData(draftData) {
  console.log('Testing restoreDraftData with:', draftData);
  
  // Simulate restoring week data
  if (draftData.weekData && typeof draftData.weekData === 'object') {
    const validatedWeekData = {};
    Object.entries(draftData.weekData).forEach(([day, hours]) => {
      const parsedHours = parseFloat(hours);
      if (!isNaN(parsedHours) && parsedHours >= 0) {
        validatedWeekData[day] = parsedHours;
      }
    });
    console.log('Week data restored:', validatedWeekData);
  }
  
  // Simulate restoring selected issues
  if (draftData.selectedIssues && Array.isArray(draftData.selectedIssues)) {
    console.log('Selected issues restored:', draftData.selectedIssues);
  }
  
  // Simulate restoring selected project
  if (draftData.selectedProject && draftData.selectedProject.key) {
    console.log('Selected project restored:', draftData.selectedProject);
  }
  
  // Simulate restoring time entries
  if (draftData.timeEntries) {
    const { validatedTimeEntries, validatedInputValues } = testLoadWeekData(draftData);
    console.log('Time entries restoration completed');
  }
}

// Run tests
console.log('=== Testing Saved Timesheet Entries ===\n');

console.log('1. Testing formatTimeInput function:');
console.log('8 hours ->', formatTimeInput(8));
console.log('8.5 hours ->', formatTimeInput(8.5));
console.log('0 hours ->', formatTimeInput(0));
console.log('');

console.log('2. Testing loadWeekData function:');
const loadResult = testLoadWeekData(mockSavedDraft);
console.log('');

console.log('3. Testing restoreDraftData function:');
testRestoreDraftData(mockSavedDraft);
console.log('');

console.log('4. Verifying data integrity:');
console.log('Total time entries:', Object.keys(mockSavedDraft.timeEntries).length);
console.log('Total input values:', Object.keys(mockSavedDraft.inputValues).length);
console.log('Selected issues count:', mockSavedDraft.selectedIssues.length);
console.log('Has selected project:', !!mockSavedDraft.selectedProject);

console.log('\n=== Test completed ===');
console.log('If all tests pass, the saved timesheet entries should display correctly in the UI.');

