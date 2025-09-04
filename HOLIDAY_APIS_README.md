# Enhanced Holiday APIs Documentation

## Overview

The new Enhanced Holiday APIs provide a comprehensive solution for managing holidays in the Whizible Timesheet application. These APIs are designed to properly integrate with Calendar and Timesheet components with proper color coding for the Jira logged-in user.

## Key Features

### 🎯 User Location Detection
- Automatically detects user's country and timezone from Jira preferences
- Supports multiple locale formats (en-US, en_US, etc.)
- Fallback mechanisms for when location detection fails

### 🎨 Enhanced Color Coding
- Consistent color scheme across all components
- Holiday-specific styling with blue theme (#4c9aff)
- Proper contrast and accessibility considerations

### 📅 Calendar Integration
- Holidays displayed as background events in calendar
- All-day event formatting
- Tooltip support with holiday details

### ⏰ Timesheet Integration
- Week-based holiday filtering
- Non-working day indicators
- Time entry restrictions on holidays

## API Endpoints

### 1. getUserLocationInfo
**Purpose**: Get current user's location and timezone information

**Response**:
```json
{
  "success": true,
  "userInfo": {
    "displayName": "John Doe",
    "accountId": "123456",
    "email": "john@example.com",
    "timezone": "America/New_York",
    "country": "US",
    "region": "NY",
    "locale": "en-US"
  }
}
```

### 2. getUserHolidays
**Purpose**: Get holidays for the current user based on their location

**Response**:
```json
{
  "success": true,
  "holidays": [
    {
      "id": "1",
      "date": "2024-01-01",
      "holidayName": "New Year's Day",
      "country": "United States",
      "region": "California",
      "isActive": true,
      "type": "holiday",
      "color": "#4c9aff",
      "backgroundColor": "#e6f3ff",
      "borderColor": "#4c9aff",
      "icon": "🎉",
      "tooltip": "New Year's Day (United States - California)"
    }
  ],
  "userInfo": { ... },
  "summary": {
    "totalHolidays": 10,
    "userCountry": "US",
    "userCountryName": "United States",
    "userTimezone": "America/New_York"
  }
}
```

### 3. getHolidaysForCalendar
**Purpose**: Get holidays formatted specifically for calendar display

**Response**:
```json
{
  "success": true,
  "holidays": [
    {
      "id": "1",
      "date": "2024-01-01",
      "holidayName": "New Year's Day",
      "isAllDay": true,
      "display": "background",
      "className": "holiday-event",
      "color": "#4c9aff",
      "backgroundColor": "#e6f3ff",
      "borderColor": "#4c9aff"
    }
  ],
  "userInfo": { ... },
  "summary": { ... }
}
```

### 4. getHolidaysForTimesheet
**Purpose**: Get holidays for timesheet display with week filtering

**Parameters**:
- `weekStart`: Start date of the week (ISO string)
- `weekEnd`: End date of the week (ISO string)

**Response**:
```json
{
  "success": true,
  "holidays": [
    {
      "id": "1",
      "date": "2024-01-01",
      "holidayName": "New Year's Day",
      "status": "Holiday",
      "statusColor": "#4c9aff",
      "statusBackground": "#e6f3ff",
      "statusBorder": "#4c9aff",
      "isNonWorkingDay": true,
      "allowTimeEntry": false
    }
  ],
  "weekHolidays": [...],
  "allUserHolidays": [...],
  "userInfo": { ... },
  "summary": { ... }
}
```

### 5. getHolidayStatusLegends
**Purpose**: Get holiday status legends for UI display

**Response**:
```json
{
  "success": true,
  "legends": [
    {
      "id": "working",
      "label": "Working Day",
      "color": "#ff8b00",
      "backgroundColor": "#fff3e0",
      "borderColor": "#ff8b00",
      "icon": "💼",
      "description": "Regular working day"
    },
    {
      "id": "holiday",
      "label": "Holiday",
      "color": "#4c9aff",
      "backgroundColor": "#e6f3ff",
      "borderColor": "#4c9aff",
      "icon": "🎉",
      "description": "Public holiday or company holiday"
    }
  ]
}
```

### 6. getHolidaysByDateRange
**Purpose**: Get holidays within a specific date range

**Parameters**:
- `startDate`: Start date (ISO string)
- `endDate`: End date (ISO string)
- `countryCode`: Optional country code filter

**Response**:
```json
{
  "success": true,
  "holidays": [...],
  "holidaysByDate": {
    "2024-01-01": [
      {
        "id": "1",
        "holidayName": "New Year's Day",
        "color": "#4c9aff",
        "backgroundColor": "#e6f3ff",
        "borderColor": "#4c9aff"
      }
    ]
  },
  "dateRange": {
    "start": "2024-01-01",
    "end": "2024-12-31"
  },
  "userInfo": { ... },
  "summary": { ... }
}
```

### 7. saveHoliday
**Purpose**: Create a new holiday

**Parameters**:
```json
{
  "holiday": {
    "country": "United States",
    "region": "California",
    "date": "2024-01-01",
    "holidayName": "New Year's Day",
    "isActive": true
  }
}
```

### 8. updateHoliday
**Purpose**: Update an existing holiday

**Parameters**:
```json
{
  "holidayId": "1",
  "updatedHoliday": {
    "holidayName": "Updated Holiday Name",
    "isActive": false
  }
}
```

### 9. deleteHoliday
**Purpose**: Delete a holiday

**Parameters**:
```json
{
  "holidayId": "1"
}
```

### 10. getHolidaySummary
**Purpose**: Get summary statistics for holidays

**Response**:
```json
{
  "success": true,
  "summary": {
    "totalHolidays": 43,
    "activeHolidays": 40,
    "countries": ["India", "United States", "United Kingdom"],
    "regions": ["Maharashtra", "California", "England"],
    "years": ["2024", "2025"],
    "holidaysByCountry": { ... },
    "holidaysByYear": { ... }
  }
}
```

### 11. initializeHolidayData
**Purpose**: Initialize comprehensive holiday data for multiple countries

**Response**:
```json
{
  "success": true,
  "message": "Holiday data initialized successfully",
  "totalHolidays": 43,
  "countries": ["India", "United States", "United Kingdom", "Germany", "Australia", "Canada"],
  "years": ["2024", "2025"],
  "holidays": [...]
}
```

## Color Scheme

### Holiday Colors
- **Primary Color**: `#4c9aff` (Blue)
- **Background Color**: `#e6f3ff` (Light Blue)
- **Border Color**: `#4c9aff` (Blue)

### Status Colors
- **Working Day**: `#ff8b00` (Orange)
- **Holiday**: `#4c9aff` (Blue)
- **Leave**: `#0052cc` (Dark Blue)
- **Weekly Off**: `#6b778c` (Gray)
- **Today**: `#ff5630` (Red)

## Integration Examples

### Calendar Integration
```javascript
// Get holidays for calendar
const result = await invoke('getHolidaysForCalendar');
if (result.success) {
  const calendarEvents = result.holidays.map(holiday => ({
    title: holiday.holidayName,
    start: holiday.date,
    end: holiday.date,
    allDay: true,
    display: 'background',
    className: 'holiday-event',
    backgroundColor: holiday.backgroundColor,
    borderColor: holiday.borderColor
  }));
}
```

### Timesheet Integration
```javascript
// Get holidays for timesheet
const result = await invoke('getHolidaysForTimesheet', {
  payload: {
    weekStart: weekPeriod.start.toISOString(),
    weekEnd: weekPeriod.end.toISOString()
  }
});

if (result.success) {
  const weekHolidays = result.holidays;
  // Use weekHolidays to disable time entry on holiday dates
}
```

### User Location Detection
```javascript
// Get user location info
const result = await invoke('getUserLocationInfo');
if (result.success) {
  const { country, timezone, locale } = result.userInfo;
  console.log(`User is in ${country} with timezone ${timezone}`);
}
```

## Error Handling

All APIs return consistent error responses:

```json
{
  "success": false,
  "error": "Error message description",
  "holidays": [],
  "userInfo": null
}
```

## Testing

Use the provided test script to verify API functionality:

```javascript
import { testHolidayAPIs } from './test-holiday-apis.js';

// Run tests
await testHolidayAPIs();
```

## Migration Notes

### From Old APIs
- `getHolidays` → `getAllHolidays` (admin function)
- `getUserHolidays` → Enhanced version with better location detection
- New APIs: `getHolidaysForCalendar`, `getHolidaysForTimesheet`, `getHolidayStatusLegends`

### Breaking Changes
- Response format changed to include `success` field
- Enhanced error handling with consistent error responses
- New required fields in holiday objects

## Support

For issues or questions regarding the Holiday APIs, please refer to:
- API documentation in this README
- Test script for verification
- Console logs for debugging information
