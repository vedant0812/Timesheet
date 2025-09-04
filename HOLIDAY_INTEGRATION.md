# Holiday API Integration for Calendar and Timesheet Cards

## Overview

This document describes the comprehensive Holiday API system that has been integrated into the Whizible Timesheet application. The system provides automatic holiday detection and display based on the logged-in Jira user's location, with seamless integration into both Calendar and Timesheet Cards.

## Features

### 🎯 Core Features
- **Automatic User Location Detection**: Detects user's country based on Jira preferences and locale
- **Multi-Country Holiday Support**: Supports holidays for all countries with region-specific options
- **Calendar Integration**: Blue-colored holiday indicators in the calendar view
- **Timesheet Card Integration**: Holiday status reflected in timesheet input fields
- **Status Legends**: Comprehensive status indicators for different day types
- **Real-time Updates**: Holidays are refreshed when week periods change

### 🎨 Visual Indicators
- **Consistent Calendar Styling**: All day types follow the same pattern - background color, text color, and font weight
- **Working Days**: Orange background (#fff3e0) with orange text (#ff8b00)
- **Holidays**: Light blue background (#e6f3ff) with blue text (#4c9aff)
- **Weekends**: Light gray background (#f8f9fa) with gray text (#6b778c)
- **Selected Days**: White text on colored background with subtle shadow and scale effect

## API Endpoints

### Backend APIs (Forge Resolvers)

#### 1. `getHolidaysForCalendar`
- **Purpose**: Retrieves holidays formatted for calendar display
- **Returns**: Holidays with calendar-specific formatting and user location info
- **Usage**: Used by TimesheetHeader component for calendar display

#### 2. `getHolidaysForTimesheet`
- **Purpose**: Retrieves holidays for specific week periods
- **Parameters**: `weekStart`, `weekEnd` (optional)
- **Returns**: Week-specific holidays with timesheet formatting
- **Usage**: Used by WeeklyTimesheet component for timesheet cards

#### 3. `getHolidayStatusLegends`
- **Purpose**: Provides status legend definitions
- **Returns**: Array of legend items with colors and descriptions
- **Usage**: Used by both Calendar and Timesheet components

#### 4. `getHolidaysByDateRange`
- **Purpose**: Retrieves holidays for specific date ranges
- **Parameters**: `startDate`, `endDate`, `countryCode` (optional)
- **Returns**: Filtered holidays grouped by date
- **Usage**: For advanced holiday queries

### Frontend Integration

#### Calendar Integration (TimesheetHeader.js)
```javascript
// Holiday detection
const isHoliday = (date) => {
  const dateString = date.toISOString().split('T')[0];
  return holidays.some(holiday => 
    holiday && holiday.date === dateString && holiday.isActive !== false
  );
};

// Holiday display with blue color
<CalendarDay
  isHoliday={isHolidayDay}
  // ... other props
>
  {day.getDate()}
  {isHolidayDay && (
    <HolidayIndicator>
      🎉
    </HolidayIndicator>
  )}
</CalendarDay>
```

#### Timesheet Card Integration (WeeklyTimesheet.js)
```javascript
// Holiday status in timesheet cards
<Input
  disabled={isHolidayDay || isWeekendDay}
  className={isHolidayDay ? 'holiday-disabled' : ''}
  title={isHolidayDay ? `${holidayInfo?.name} - Holiday` : 'Enter hours'}
/>

// Holiday indicators
{isHolidayDay && holidayInfo && (
  <HolidayIndicator 
    style={{ 
      backgroundColor: holidayInfo.backgroundColor,
      color: holidayInfo.color,
      borderColor: holidayInfo.borderColor
    }}
    title={`${holidayInfo.name} (${holidayInfo.country}${holidayInfo.region ? ` - ${holidayInfo.region}` : ''})`}
  >
    {holidayInfo.icon}
  </HolidayIndicator>
)}
```

## User Location Detection

### Automatic Detection Process
1. **Jira Preferences**: Attempts to get user's timezone and locale from Jira preferences
2. **Profile Locale**: Falls back to user profile locale if preferences unavailable
3. **Region Extraction**: Extracts country code from locale strings (e.g., "en-US" → "US")
4. **Country Mapping**: Maps country codes to country names using stored country data
5. **Holiday Filtering**: Filters holidays based on user's detected country

### Supported Locale Formats
- `en-US` → Country: US
- `en_GB` → Country: GB
- `zh-Hans-CN` → Country: CN
- `de-DE` → Country: DE
- Numeric regions: `123` → Country: 123

## Status Legends

### Legend Types
1. **Working** 💼
   - Color: #ff8b00 (Orange)
   - Background: #fff3e0
   - Description: Regular working day

2. **Holiday** 🎉
   - Color: #4c9aff (Blue)
   - Background: #e6f3ff (Light Blue)
   - Description: Public holiday or company holiday

3. **Leave** 🏖️
   - Color: #0052cc (Dark Blue)
   - Background: #e6f3ff
   - Description: Personal leave or vacation

4. **Weekly Off** 📅
   - Color: #6b778c (Gray)
   - Background: #f8f9fa
   - Description: Saturday or Sunday

5. **Today** 📍
   - Color: #ff5630 (Orange)
   - Background: #ffebe6
   - Description: Current date

## Holiday Management

### HolidayManager Component
A comprehensive holiday management interface that provides:
- **Add/Edit Holidays**: Form-based holiday creation and editing
- **Country/Region Selection**: Dropdown selection for countries and regions
- **Status Management**: Active/inactive holiday status
- **Bulk Operations**: View all holidays in a table format
- **Integration Status**: Real-time status of calendar and timesheet integration

### Holiday Data Structure
```javascript
{
  id: "unique-id",
  holidayName: "Independence Day",
  country: "United States",
  region: "California", // Optional
  date: "2024-07-04",
  isActive: true,
  createdAt: "2024-01-01T00:00:00.000Z",
  createdBy: "User Name",
  // Additional metadata for display
  type: "holiday",
  color: "#4c9aff",
  backgroundColor: "#e6f3ff",
  borderColor: "#4c9aff",
  icon: "🎉",
  tooltip: "Independence Day (United States - California)"
}
```

## Integration Points

### 1. Calendar Display (TimesheetHeader)
- **Location**: `static/hello-world/src/components/TimesheetHeader.js`
- **Features**:
  - Blue holiday indicators on calendar days
  - Holiday tooltips on hover
  - Status legends display
  - Automatic holiday detection based on user location

### 2. Timesheet Cards (WeeklyTimesheet)
- **Location**: `static/hello-world/src/components/WeeklyTimesheet.js`
- **Features**:
  - Disabled input fields for holidays
  - Holiday status indicators
  - Blue color scheme for holiday cells
  - Holiday tooltips and badges

### 3. Holiday Management (HolidayManager)
- **Location**: `static/hello-world/src/components/HolidayManager.js`
- **Features**:
  - Complete holiday CRUD operations
  - Country and region management
  - Integration status monitoring
  - Bulk holiday operations

### 4. Backend APIs (Forge Resolvers)
- **Location**: `src/index.js`
- **Features**:
  - Enhanced holiday retrieval APIs
  - User location detection
  - Holiday formatting for different use cases
  - Status legend definitions

## Usage Examples

### Adding a New Holiday
```javascript
// Using the HolidayManager component
const newHoliday = {
  holidayName: "Republic Day",
  country: "India",
  region: "Maharashtra",
  date: "2024-01-26",
  isActive: true
};

await invoke('saveHoliday', {
  payload: { holiday: newHoliday }
});
```

### Retrieving User's Holidays
```javascript
// Get holidays for calendar
const calendarHolidays = await invoke('getHolidaysForCalendar');

// Get holidays for specific week
const weekHolidays = await invoke('getHolidaysForTimesheet', {
  payload: {
    weekStart: '2024-01-01',
    weekEnd: '2024-01-07'
  }
});
```

### Checking Holiday Status
```javascript
const isHoliday = (date) => {
  const dateString = date.toISOString().split('T')[0];
  return holidays.some(holiday => 
    holiday && holiday.date === dateString && holiday.isActive !== false
  );
};
```

## Configuration

### Environment Setup
1. **Countries**: Ensure countries are initialized using `initializeCountries`
2. **Regions**: Add regions for countries using `saveRegion`
3. **Holidays**: Add holidays using `saveHoliday` or `saveHolidaySeedData`

### User Preferences
- **Timezone**: Set in Jira user preferences
- **Locale**: Set in Jira user preferences or profile
- **Country Detection**: Automatic based on locale

## Troubleshooting

### Common Issues

1. **Holidays Not Displaying**
   - Check if countries are initialized
   - Verify user location detection
   - Ensure holidays are marked as active

2. **Wrong Country Detection**
   - Check Jira user preferences
   - Verify locale format
   - Check country mapping in storage

3. **Calendar Not Updating**
   - Refresh the page
   - Check browser console for errors
   - Verify API responses

### Debug Information
The system provides comprehensive logging:
- Holiday API responses
- User location detection
- Country mapping results
- Integration status

## Future Enhancements

### Planned Features
1. **Holiday Templates**: Pre-defined holiday sets for common countries
2. **Recurring Holidays**: Support for annual recurring holidays
3. **Holiday Categories**: Different types of holidays (public, company, personal)
4. **Advanced Filtering**: Filter holidays by date range, country, or type
5. **Bulk Import**: Import holidays from CSV or external APIs

### API Extensions
1. **Holiday Validation**: Validate holiday dates and conflicts
2. **Holiday Statistics**: Analytics on holiday usage
3. **Holiday Notifications**: Notify users of upcoming holidays
4. **Holiday Synchronization**: Sync with external holiday calendars

## Conclusion

The Holiday API integration provides a comprehensive solution for managing and displaying holidays in the Whizible Timesheet application. The system automatically detects user location, displays holidays with appropriate visual indicators, and integrates seamlessly with both Calendar and Timesheet Cards. The blue color scheme and status legends provide clear visual feedback to users about holiday status throughout the application.
