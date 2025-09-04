import Resolver from '@forge/resolver';
import api, { route, storage } from '@forge/api';
import { formatDateToDDMMYYYY } from './utils/dateUtils';

// HolidayAPIs Module Implementation
const HolidayAPIs = {
  // Get all holidays (admin function)
  async getAllHolidays() {
    try {
      const holidays = await storage.get('holidays') || [];
      const validHolidays = holidays.filter(h => h && typeof h === 'object');
      
      return { 
        success: true,
        holidays: validHolidays,
        totalCount: validHolidays.length
      };
    } catch (error) {
      return { 
        success: false,
        holidays: [], 
        error: error.message 
      };
    }
  },

  // Get user location information
  async getUserLocationInfo() {
    try {
      const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
      const user = await myselfRes.json();
      
      // Get user preferences for timezone and locale
      let userTimezone = 'UTC';
      let userCountry = null;
      let userLocale = null;
      
      try {
        const userPrefsRes = await api.asUser().requestJira(route`/rest/api/3/myself/preferences`);
        const userPrefs = await userPrefsRes.json();

        if (userPrefs && userPrefs.timeZone) {
          userTimezone = userPrefs.timeZone;
        }

        const prefsLocale = userPrefs?.locale || userPrefs?.userLocale || userPrefs?.defaultLocale;
        const localeCandidate = prefsLocale || user?.locale;
        userLocale = localeCandidate || null;
        
        // Extract region from locale
        if (localeCandidate) {
          const normalized = localeCandidate.replace(/_/g, '-');
          const parts = normalized.split('-');
          for (const part of parts) {
            if (/^[A-Z]{2}$/.test(part)) {
              userCountry = part;
              break;
            }
          }
        }
      } catch (error) {
        // Fallback to profile locale
        const fallbackRegion = extractRegionFromLocale(user?.locale);
        if (fallbackRegion) {
          userCountry = fallbackRegion;
        }
        userLocale = user?.locale || userLocale;
      }

      return {
        success: true,
        userInfo: {
          displayName: user.displayName,
          accountId: user.accountId,
          email: user.emailAddress,
          timezone: userTimezone,
          country: userCountry,
          locale: userLocale
        }
      };
    } catch (error) {
      return {
        success: false,
        userInfo: null,
        error: error.message
      };
    }
  },

  // Get user holidays based on location
  async getUserHolidays() {
    try {
      const locationInfo = await this.getUserLocationInfo();
      const allHolidays = await storage.get('holidays') || [];
      const countries = await storage.get('countries') || [];
      
      let userHolidays = [];
      
      if (locationInfo.success && locationInfo.userInfo.country) {
        const userCountryInfo = countries.find(country => 
          country && country.code && 
          country.code.toUpperCase() === locationInfo.userInfo.country.toUpperCase()
        );
        
        if (userCountryInfo) {
          userHolidays = allHolidays.filter(holiday => 
            holiday && holiday.country && 
            holiday.country.toLowerCase() === userCountryInfo.name.toLowerCase() &&
            holiday.isActive !== false
          );
        }
      } else {
        userHolidays = allHolidays.filter(holiday => holiday && holiday.isActive !== false);
      }

      return {
        success: true,
        holidays: userHolidays,
        userInfo: locationInfo.userInfo,
        summary: {
          totalHolidays: userHolidays.length,
          userCountry: locationInfo.userInfo?.country,
          userTimezone: locationInfo.userInfo?.timezone
        }
      };
    } catch (error) {
      return {
        success: false,
        holidays: [],
        userInfo: null,
        error: error.message
      };
    }
  },

  // Get holidays for calendar display
  async getHolidaysForCalendar() {
    try {
      const userHolidaysResult = await this.getUserHolidays();
      
      if (!userHolidaysResult.success) {
        return userHolidaysResult;
      }

      const calendarHolidays = userHolidaysResult.holidays.map(holiday => ({
        id: holiday.id,
        date: holiday.date,
        holidayName: holiday.holidayName,
        isAllDay: true,
        display: 'background',
        className: 'holiday-event',
        color: '#4c9aff',
        backgroundColor: '#e6f3ff',
        borderColor: '#4c9aff'
      }));

      return {
        success: true,
        holidays: calendarHolidays,
        userInfo: userHolidaysResult.userInfo,
        summary: userHolidaysResult.summary
      };
    } catch (error) {
      return {
        success: false,
        holidays: [],
        error: error.message
      };
    }
  },

  // Get holidays for timesheet display
  async getHolidaysForTimesheet(weekStart, weekEnd) {
    try {
      const userHolidaysResult = await this.getUserHolidays();
      
      if (!userHolidaysResult.success) {
        return userHolidaysResult;
      }

      let weekHolidays = userHolidaysResult.holidays;
      
      // Filter by week if dates provided
      if (weekStart && weekEnd) {
        const startDate = new Date(weekStart);
        const endDate = new Date(weekEnd);
        
        weekHolidays = userHolidaysResult.holidays.filter(holiday => {
          const holidayDate = new Date(holiday.date);
          return holidayDate >= startDate && holidayDate <= endDate;
        });
      }

      const timesheetHolidays = weekHolidays.map(holiday => ({
        id: holiday.id,
        date: holiday.date,
        holidayName: holiday.holidayName,
        status: 'Holiday',
        statusColor: '#4c9aff',
        statusBackground: '#e6f3ff',
        statusBorder: '#4c9aff',
        isNonWorkingDay: true,
        allowTimeEntry: false
      }));

      return {
        success: true,
        holidays: timesheetHolidays,
        weekHolidays: timesheetHolidays,
        allUserHolidays: userHolidaysResult.holidays,
        userInfo: userHolidaysResult.userInfo,
        summary: {
          ...userHolidaysResult.summary,
          weekHolidaysCount: timesheetHolidays.length
        }
      };
    } catch (error) {
      return {
        success: false,
        holidays: [],
        error: error.message
      };
    }
  },

  // Get holiday status legends
  async getHolidayStatusLegends() {
    try {
      const legends = [
        {
          id: 'working',
          label: 'Working Day',
          color: '#ff8b00',
          backgroundColor: '#fff3e0',
          borderColor: '#ff8b00',
          icon: '💼',
          description: 'Regular working day'
        },
        {
          id: 'holiday',
          label: 'Holiday',
          color: '#4c9aff',
          backgroundColor: '#e6f3ff',
          borderColor: '#4c9aff',
          icon: '🎉',
          description: 'Public holiday or company holiday'
        },
        {
          id: 'weekend',
          label: 'Weekend',
          color: '#6b778c',
          backgroundColor: '#f8f9fa',
          borderColor: '#6b778c',
          icon: '🏠',
          description: 'Weekend day'
        }
      ];

      return {
        success: true,
        legends: legends
      };
    } catch (error) {
      return {
        success: false,
        legends: [],
        error: error.message
      };
    }
  },

  // Get holidays by date range
  async getHolidaysByDateRange(startDate, endDate, countryCode) {
    try {
      const allHolidays = await storage.get('holidays') || [];
      let filteredHolidays = allHolidays.filter(holiday => holiday && holiday.isActive !== false);
      
      if (startDate && endDate) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        
        filteredHolidays = filteredHolidays.filter(holiday => {
          const holidayDate = new Date(holiday.date);
          return holidayDate >= start && holidayDate <= end;
        });
      }

      if (countryCode) {
        const countries = await storage.get('countries') || [];
        const countryInfo = countries.find(c => c.code === countryCode);
        
        if (countryInfo) {
          filteredHolidays = filteredHolidays.filter(holiday => 
            holiday.country && holiday.country.toLowerCase() === countryInfo.name.toLowerCase()
          );
        }
      }

      const holidaysByDate = {};
      filteredHolidays.forEach(holiday => {
        if (!holidaysByDate[holiday.date]) {
          holidaysByDate[holiday.date] = [];
        }
        holidaysByDate[holiday.date].push({
          id: holiday.id,
          holidayName: holiday.holidayName,
          color: '#4c9aff',
          backgroundColor: '#e6f3ff',
          borderColor: '#4c9aff'
        });
      });

      return {
        success: true,
        holidays: filteredHolidays,
        holidaysByDate: holidaysByDate,
        dateRange: { start: startDate, end: endDate }
      };
    } catch (error) {
      return {
        success: false,
        holidays: [],
        error: error.message
      };
    }
  },

  // Get holiday summary
  async getHolidaySummary() {
    try {
      const holidays = await storage.get('holidays') || [];
      
      const holidaysByCountry = holidays.reduce((acc, holiday) => {
        if (!acc[holiday.country]) {
          acc[holiday.country] = [];
        }
        acc[holiday.country].push(holiday);
        return acc;
      }, {});
      
      const holidaysByYear = holidays.reduce((acc, holiday) => {
        const year = holiday.date.split('-')[0];
        if (!acc[year]) {
          acc[year] = [];
        }
        acc[year].push(holiday);
        return acc;
      }, {});
      
      const regions = [...new Set(holidays.map(h => h.region))];
      
      return {
        success: true,
        summary: {
          totalHolidays: holidays.length,
          activeHolidays: holidays.filter(h => h.isActive !== false).length,
          countries: Object.keys(holidaysByCountry),
          regions: regions,
          years: Object.keys(holidaysByYear),
          holidaysByCountry: holidaysByCountry,
          holidaysByYear: holidaysByYear
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  },

  // Save holiday
  async saveHoliday(holiday) {
    try {
      if (!holiday || !holiday.holidayName || !holiday.country || !holiday.date) {
        return { success: false, error: 'Missing required fields' };
      }

      const holidays = await storage.get('holidays') || [];
      
      const newHoliday = {
        id: Date.now().toString(),
        ...holiday,
        createdAt: new Date().toISOString()
      };
      
      holidays.push(newHoliday);
      await storage.set('holidays', holidays);
      
      return { success: true, holiday: newHoliday };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Update holiday
  async updateHoliday(holidayId, updatedHoliday) {
    try {
      const holidays = await storage.get('holidays') || [];
      const updatedHolidays = holidays.map(holiday => 
        holiday.id === holidayId ? { ...holiday, ...updatedHoliday } : holiday
      );
      
      await storage.set('holidays', updatedHolidays);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Delete holiday
  async deleteHoliday(holidayId) {
    try {
      const holidays = await storage.get('holidays') || [];
      const updatedHolidays = holidays.filter(holiday => holiday.id !== holidayId);
      
      await storage.set('holidays', updatedHolidays);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  // Initialize holiday data
  async initializeHolidayData() {
    try {
      const currentYear = new Date().getFullYear();
      const nextYear = currentYear + 1;
      
      const seedHolidays = [
        // India Holidays
        { id: '1', country: 'India', region: 'Maharashtra', date: `${currentYear}-01-26`, holidayName: 'Republic Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '2', country: 'India', region: 'Maharashtra', date: `${currentYear}-08-15`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '3', country: 'India', region: 'Maharashtra', date: `${currentYear}-10-02`, holidayName: 'Gandhi Jayanti', isActive: true, createdAt: new Date().toISOString() },
        
        // United States Holidays
        { id: '4', country: 'United States', region: 'California', date: `${currentYear}-07-04`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '5', country: 'United States', region: 'California', date: `${currentYear}-11-28`, holidayName: 'Thanksgiving Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '6', country: 'United States', region: 'California', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString() }
      ];
      
      await storage.set('holidays', seedHolidays);
      
      return {
        success: true,
        message: 'Holiday data initialized successfully',
        totalHolidays: seedHolidays.length,
        countries: [...new Set(seedHolidays.map(h => h.country))],
        years: [...new Set(seedHolidays.map(h => h.date.split('-')[0]))]
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};

const resolver = new Resolver();

// Simple test function
resolver.define('testFunction', async () => {
  return { message: 'Backend is working!' };
});

// Helper: extract region (country) code from a locale string
// Supports formats like "en-US", "en_US", "zh-Hans-CN", and numeric regions
function extractRegionFromLocale(locale) {
  try {
    if (!locale || typeof locale !== 'string') return null;
    const normalized = locale.replace(/_/g, '-');
    const parts = normalized.split('-');
    // Try to find a 2-letter region code (e.g., US) or 3-digit code
    for (const part of parts) {
      if (/^[A-Z]{2}$/.test(part)) return part;
      if (/^[0-9]{3}$/.test(part)) return part;
    }
    // Fallback: use second segment uppercased if present
    if (parts.length > 1) return parts[1].toUpperCase();
    return null;
  } catch (e) {
    return null;
  }
}

// Enhanced Holiday Management Functions
// =================================

// Get all holidays (admin function)
resolver.define('getHolidays', async () => {
  try {
    const result = await HolidayAPIs.getAllHolidays();
    return result;
  } catch (error) {
    return { holidays: [], error: error.message };
  }
});

// Check if user is site admin (organization admin)
resolver.define('checkAdmin', async (req) => {
  try {
    // Get current user
    const meRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const me = await meRes.json();

    // Check groups
    const groupsRes = await api.asUser().requestJira(
      route`/rest/api/3/user/groups?accountId=${me.accountId}`
    );
    const groups = await groupsRes.json();

    const isAdmin = groups.some(
      (g) =>
        g.name === 'site-admins' ||
        g.name === 'jira-administrators' ||
        g.name === 'administrators' ||
        g.name === 'org-admins'
    );

    return { isAdmin };
  } catch (err) {
    return { isAdmin: false, error: err.message };
  }
});

// Working Options (Org Settings)
resolver.define('getWorkingOptions', async () => {
  try {
    const options = await storage.get('workingOptions') || null;
    return { options };
  } catch (error) {
    return { options: null, error: error.message };
  }
});

resolver.define('getWorkingOptionsHistory', async () => {
  try {
    const history = await storage.get('workingOptionsHistory') || [];
    // Sort by timestamp (newest first)
    const sortedHistory = history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return { history: sortedHistory };
  } catch (error) {
    return { history: [], error: error.message };
  }
});

resolver.define('saveWorkingOptions', async (event) => {
  // Server-side enforcement: only Jira admins/site-admins can save
  try {
    const meRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const me = await meRes.json();
    const groupsRes = await api
      .asUser()
      .requestJira(route`/rest/api/3/user/groups?accountId=${me.accountId}`);
    const groups = await groupsRes.json();
    const isAdmin = Array.isArray(groups) && groups.some(
      (g) =>
        g?.name === 'site-admins' ||
        g?.name === 'jira-administrators' ||
        g?.name === 'administrators'||
        g?.name === 'org-admins'
    );

    if (!isAdmin) {
      return { success: false, error: 'Only Jira administrators can save working options' };
    }

    const options = event?.payload?.options;
    if (!options || typeof options !== 'object') {
      return { success: false, error: 'Options object is required.' };
    }

    // Optional: attach audit info
    let currentUserDisplayName = 'Unknown User';
    try {
      const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
      const user = await myselfRes.json();
      if (user && user.displayName) {
        currentUserDisplayName = user.displayName;
      }
    } catch (e) {
      // Could not fetch current Jira user for working options audit
    }

    const nowIso = new Date().toISOString();
    const dateOnly = nowIso.split('T')[0];
    const existing = await storage.get('workingOptions');
    
    // Track which fields were modified
    let modifiedFields = [];
    if (existing) {
      modifiedFields = Object.keys(options).filter(key => 
        existing[key] !== options[key]
      );
    }
    
    const toSave = {
      ...options,
      modifiedDate: dateOnly,
      modifiedBy: currentUserDisplayName,
      ...(modifiedFields.length > 0 ? { modifiedFields } : {}),
      ...(existing ? {} : { 
        createdDate: dateOnly, 
        createdBy: currentUserDisplayName 
      })
    };

    await storage.set('workingOptions', toSave);

    // Store in history with complete snapshot
    const historyEntry = {
      id: Date.now().toString(),
      timestamp: nowIso,
      date: dateOnly,
      modifiedBy: currentUserDisplayName,
      modifiedFields: modifiedFields,
      previousData: existing ? { ...existing } : null, // Store complete previous state
      newData: { ...toSave }, // Store complete new state
      changeType: existing ? 'update' : 'create'
    };

    const history = await storage.get('workingOptionsHistory') || [];
    history.push(historyEntry);
    
    // Keep only last 50 history entries to prevent storage bloat
    if (history.length > 50) {
      history.splice(0, history.length - 50);
    }
    
    await storage.set('workingOptionsHistory', history);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Minimal user list for Admin dropdown
resolver.define('getAdminsOrUsers', async () => {
  try {
    const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const user = await myselfRes.json();
    const users = [{
      accountId: user?.accountId,
      displayName: user?.displayName,
      name: user?.displayName
    }];
    return { users };
  } catch (error) {
    return { users: [], error: error.message };
  }
});

resolver.define('saveHoliday', async (event) => {
  try {
    const holiday = event?.payload?.holiday;
    const result = await HolidayAPIs.saveHoliday(holiday);
    return result;
  } catch (error) {
    return { success: false, error: error.message };
  }
});

resolver.define('deleteHoliday', async (event) => {
  try {
    const { holidayId } = event?.payload || {};
    const result = await HolidayAPIs.deleteHoliday(holidayId);
    return result;
  } catch (error) {
    return { success: false, error: error.message };
  }
});

resolver.define('updateHoliday', async (event) => {
  try {
    const { holidayId, updatedHoliday } = event?.payload || {};
    const result = await HolidayAPIs.updateHoliday(holidayId, updatedHoliday);
    return result;
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Countries Management Functions
resolver.define('getCountries', async () => {
  try {
    const countries = await storage.get('countries') || [];
    // Filter out any invalid country objects
    const validCountries = countries.filter(c => c && typeof c === 'object');
    return { countries: validCountries };
  } catch (error) {
    return { countries: [], error: error.message };
  }
});

resolver.define('saveCountry', async (event) => {
  try {
    const { country } = event?.payload || {};
    
    // Validate country object
    if (!country) {
      return { success: false, error: 'Country data is required.' };
    }
    
    // Validate required fields
    if (!country.code || !country.name) {
      return { success: false, error: 'Country code and name are required.' };
    }
    
    const countries = await storage.get('countries') || [];
    
    // Check for duplicates with null safety
    const isDuplicate = countries.some(c => 
      c && (c.code === country.code || 
           (c.name && country.name && c.name.toLowerCase() === country.name.toLowerCase()))
    );
    
    if (isDuplicate) {
      return { success: false, error: 'This country already exists.' };
    }
    
    const newCountry = {
      ...country,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    
    countries.push(newCountry);
    await storage.set('countries', countries);
    
    return { success: true, country: newCountry };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

resolver.define('deleteCountry', async (event) => {
  try {
    const { countryId } = event?.payload || {};
    
    if (!countryId) {
      return { success: false, error: 'Country ID is required.' };
    }
    
    const countries = await storage.get('countries') || [];
    const updatedCountries = countries.filter(c => c && c.id !== countryId);
    await storage.set('countries', updatedCountries);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Regions Management Functions
resolver.define('getRegions', async () => {
  try {
    const regions = await storage.get('regions') || [];
    // Filter out any invalid region objects
    const validRegions = regions.filter(r => r && typeof r === 'object');
    return { regions: validRegions };
  } catch (error) {
    return { regions: [], error: error.message };
  }
});

resolver.define('saveRegion', async (event) => {
  try {
    const { region } = event?.payload || {};
    
    // Validate region object
    if (!region) {
      return { success: false, error: 'Region data is required.' };
    }
    
    // Validate required fields
    if (!region.countryId || !region.name) {
      return { success: false, error: 'Country ID and region name are required.' };
    }
    
    const regions = await storage.get('regions') || [];
    
    // Check for duplicates within the same country with null safety
    const isDuplicate = regions.some(r => 
      r && r.countryId === region.countryId && 
      r.name && region.name &&
      r.name.toLowerCase() === region.name.toLowerCase()
    );
    
    if (isDuplicate) {
      return { success: false, error: 'This region already exists for this country.' };
    }
    
    const newRegion = {
      ...region,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    
    regions.push(newRegion);
    await storage.set('regions', regions);
    
    return { success: true, region: newRegion };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

resolver.define('deleteRegion', async (event) => {
  try {
    const { regionId } = event?.payload || {};
    
    if (!regionId) {
      return { success: false, error: 'Region ID is required.' };
    }
    
    const regions = await storage.get('regions') || [];
    const updatedRegions = regions.filter(r => r && r.id !== regionId);
    await storage.set('regions', updatedRegions);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Force reinitialize data (for fixing existing data)
resolver.define('forceReinitializeData', async () => {
  try {

    // Clear existing data and reinitialize
    const defaultCountries = [
      { id: '1', code: 'IN', name: 'India', createdAt: new Date().toISOString() },
      { id: '2', code: 'US', name: 'United States', createdAt: new Date().toISOString() },
      { id: '3', code: 'UK', name: 'United Kingdom', createdAt: new Date().toISOString() },
      { id: '4', code: 'DE', name: 'Germany', createdAt: new Date().toISOString() },
      { id: '5', code: 'CA', name: 'Canada', createdAt: new Date().toISOString() },
      { id: '6', code: 'AU', name: 'Australia', createdAt: new Date().toISOString() }
    ];
    await storage.set('countries', defaultCountries);

    const defaultRegions = [
      { id: '1', countryId: 'IN', name: 'Maharashtra', createdAt: new Date().toISOString() },
      { id: '2', countryId: 'IN', name: 'Karnataka', createdAt: new Date().toISOString() },
      { id: '3', countryId: 'IN', name: 'Delhi', createdAt: new Date().toISOString() },
      { id: '4', countryId: 'US', name: 'California', createdAt: new Date().toISOString() },
      { id: '5', countryId: 'US', name: 'Texas', createdAt: new Date().toISOString() },
      { id: '6', countryId: 'US', name: 'New York', createdAt: new Date().toISOString() },
      { id: '7', countryId: 'UK', name: 'England', createdAt: new Date().toISOString() },
      { id: '8', countryId: 'UK', name: 'Scotland', createdAt: new Date().toISOString() },
      { id: '9', countryId: 'UK', name: 'Wales', createdAt: new Date().toISOString() },
      { id: '10', countryId: 'DE', name: 'Bavaria', createdAt: new Date().toISOString() },
      { id: '11', countryId: 'DE', name: 'Berlin', createdAt: new Date().toISOString() },
      { id: '12', countryId: 'DE', name: 'Hamburg', createdAt: new Date().toISOString() }
    ];
    await storage.set('regions', defaultRegions);

    // Initialize sample holidays if empty
    const existingHolidays = await storage.get('holidays');
    if (!existingHolidays || existingHolidays.length === 0) {
      const currentYear = new Date().getFullYear();
      const defaultHolidays = [
        { id: '1', country: 'India', region: 'Maharashtra', date: `${currentYear}-01-26`, holidayName: 'Republic Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '2', country: 'India', region: 'Maharashtra', date: `${currentYear}-08-15`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '3', country: 'India', region: 'Maharashtra', date: `${currentYear}-10-02`, holidayName: 'Gandhi Jayanti', isActive: true, createdAt: new Date().toISOString() },
        { id: '4', country: 'United States', region: 'California', date: `${currentYear}-07-04`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '5', country: 'United States', region: 'California', date: `${currentYear}-11-28`, holidayName: 'Thanksgiving Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '6', country: 'United States', region: 'California', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '7', country: 'United Kingdom', region: 'England', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '8', country: 'United Kingdom', region: 'England', date: `${currentYear}-12-26`, holidayName: 'Boxing Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '9', country: 'Germany', region: 'Berlin', date: `${currentYear}-10-03`, holidayName: 'German Unity Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '10', country: 'Germany', region: 'Berlin', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString() }
      ];
      await storage.set('holidays', defaultHolidays);
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Save comprehensive seed data for holidays
resolver.define('saveHolidaySeedData', async () => {
  try {
    const currentYear = new Date().getFullYear();
    const nextYear = currentYear + 1;
    
    // Comprehensive holiday seed data for multiple countries and years
    const seedHolidays = [
      // India Holidays
      { id: '1', country: 'India', region: 'Maharashtra', date: `${currentYear}-01-26`, holidayName: 'Republic Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '2', country: 'India', region: 'Maharashtra', date: `${currentYear}-08-15`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '3', country: 'India', region: 'Maharashtra', date: `${currentYear}-10-02`, holidayName: 'Gandhi Jayanti', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '4', country: 'India', region: 'Maharashtra', date: `${currentYear}-11-14`, holidayName: 'Children\'s Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '5', country: 'India', region: 'Maharashtra', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      
      // Next year India holidays
      { id: '6', country: 'India', region: 'Maharashtra', date: `${nextYear}-01-26`, holidayName: 'Republic Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '7', country: 'India', region: 'Maharashtra', date: `${nextYear}-08-15`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '8', country: 'India', region: 'Maharashtra', date: `${nextYear}-10-02`, holidayName: 'Gandhi Jayanti', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      
      // United States Holidays
      { id: '9', country: 'United States', region: 'California', date: `${currentYear}-01-01`, holidayName: 'New Year\'s Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '10', country: 'United States', region: 'California', date: `${currentYear}-01-15`, holidayName: 'Martin Luther King Jr. Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '11', country: 'United States', region: 'California', date: `${currentYear}-02-19`, holidayName: 'Presidents\' Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '12', country: 'United States', region: 'California', date: `${currentYear}-05-27`, holidayName: 'Memorial Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '13', country: 'United States', region: 'California', date: `${currentYear}-07-04`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '14', country: 'United States', region: 'California', date: `${currentYear}-09-02`, holidayName: 'Labor Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '15', country: 'United States', region: 'California', date: `${currentYear}-10-14`, holidayName: 'Columbus Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '16', country: 'United States', region: 'California', date: `${currentYear}-11-11`, holidayName: 'Veterans Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '17', country: 'United States', region: 'California', date: `${currentYear}-11-28`, holidayName: 'Thanksgiving Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '18', country: 'United States', region: 'California', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      
      // Next year US holidays
      { id: '19', country: 'United States', region: 'California', date: `${nextYear}-01-01`, holidayName: 'New Year\'s Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '20', country: 'United States', region: 'California', date: `${nextYear}-07-04`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '21', country: 'United States', region: 'California', date: `${nextYear}-11-27`, holidayName: 'Thanksgiving Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '22', country: 'United States', region: 'California', date: `${nextYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      
      // United Kingdom Holidays
      { id: '23', country: 'United Kingdom', region: 'England', date: `${currentYear}-01-01`, holidayName: 'New Year\'s Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '24', country: 'United Kingdom', region: 'England', date: `${currentYear}-04-01`, holidayName: 'Easter Monday', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '25', country: 'United Kingdom', region: 'England', date: `${currentYear}-05-06`, holidayName: 'Early May Bank Holiday', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '26', country: 'United Kingdom', region: 'England', date: `${currentYear}-05-27`, holidayName: 'Spring Bank Holiday', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '27', country: 'United Kingdom', region: 'England', date: `${currentYear}-08-26`, holidayName: 'Summer Bank Holiday', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '28', country: 'United Kingdom', region: 'England', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '29', country: 'United Kingdom', region: 'England', date: `${currentYear}-12-26`, holidayName: 'Boxing Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      
      // Germany Holidays
      { id: '30', country: 'Germany', region: 'Berlin', date: `${currentYear}-01-01`, holidayName: 'New Year\'s Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '31', country: 'Germany', region: 'Berlin', date: `${currentYear}-05-01`, holidayName: 'Labour Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '32', country: 'Germany', region: 'Berlin', date: `${currentYear}-10-03`, holidayName: 'German Unity Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '33', country: 'Germany', region: 'Berlin', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '34', country: 'Germany', region: 'Berlin', date: `${currentYear}-12-26`, holidayName: 'Boxing Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      
      // Australia Holidays
      { id: '35', country: 'Australia', region: 'New South Wales', date: `${currentYear}-01-01`, holidayName: 'New Year\'s Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '36', country: 'Australia', region: 'New South Wales', date: `${currentYear}-01-26`, holidayName: 'Australia Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '37', country: 'Australia', region: 'New South Wales', date: `${currentYear}-04-25`, holidayName: 'ANZAC Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '38', country: 'Australia', region: 'New South Wales', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '39', country: 'Australia', region: 'New South Wales', date: `${currentYear}-12-26`, holidayName: 'Boxing Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      
      // Canada Holidays
      { id: '40', country: 'Canada', region: 'Ontario', date: `${currentYear}-01-01`, holidayName: 'New Year\'s Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '41', country: 'Canada', region: 'Ontario', date: `${currentYear}-07-01`, holidayName: 'Canada Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '42', country: 'Canada', region: 'Ontario', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' },
      { id: '43', country: 'Canada', region: 'Ontario', date: `${currentYear}-12-26`, holidayName: 'Boxing Day', isActive: true, createdAt: new Date().toISOString(), createdBy: 'System' }
    ];
    
    // Save to Forge storage
    await storage.set('holidays', seedHolidays);
    
    console.log('=== HOLIDAY SEED DATA SAVED ===');
    console.log('Total holidays saved:', seedHolidays.length);
    console.log('Countries covered:', [...new Set(seedHolidays.map(h => h.country))]);
    console.log('Years covered:', [...new Set(seedHolidays.map(h => h.date.split('-')[0]))]);
    console.log('=== END HOLIDAY SEED DATA ===');
    
    return { 
      success: true, 
      message: 'Holiday seed data saved successfully',
      totalHolidays: seedHolidays.length,
      countries: [...new Set(seedHolidays.map(h => h.country))],
      years: [...new Set(seedHolidays.map(h => h.date.split('-')[0]))],
      holidays: seedHolidays
    };
  } catch (error) {
    console.error('Error saving holiday seed data:', error);
    return { success: false, error: error.message };
  }
});

// Test function to verify holiday filtering
resolver.define('testHolidayFiltering', async () => {
  try {
    const allHolidays = await storage.get('holidays') || [];
    const countries = await storage.get('countries') || [];
    
    // Test for different countries
    const testResults = {};
    
    ['IN', 'US', 'UK', 'DE'].forEach(countryCode => {
      const countryInfo = countries.find(c => c.code === countryCode);
      if (countryInfo) {
        const filteredHolidays = allHolidays.filter(holiday => 
          holiday && holiday.country && 
          holiday.country.toLowerCase() === countryInfo.name.toLowerCase() &&
          holiday.isActive !== false
        );
        
        testResults[countryCode] = {
          countryName: countryInfo.name,
          holidaysFound: filteredHolidays.length,
          holidays: filteredHolidays.map(h => h.holidayName)
        };
      }
    });
    
    return { testResults, allHolidays: allHolidays.map(h => ({ name: h.holidayName, country: h.country })) };
  } catch (error) {
    return { error: error.message };
  }
});

// Clear existing holidays and reset with seed data
resolver.define('resetHolidayData', async () => {
  try {
    // Clear existing holidays
    await storage.set('holidays', []);
    
    // Call the seed data function
    const seedResult = await resolver.invoke('saveHolidaySeedData');
    
    return {
      success: true,
      message: 'Holiday data reset and seed data loaded successfully',
      seedResult: seedResult
    };
  } catch (error) {
    console.error('Error resetting holiday data:', error);
    return { success: false, error: error.message };
  }
});

// Get summary of saved holidays
resolver.define('getHolidaySummary', async () => {
  try {
    const holidays = await storage.get('holidays') || [];
    
    // Group holidays by country
    const holidaysByCountry = holidays.reduce((acc, holiday) => {
      if (!acc[holiday.country]) {
        acc[holiday.country] = [];
      }
      acc[holiday.country].push(holiday);
      return acc;
    }, {});
    
    // Group holidays by year
    const holidaysByYear = holidays.reduce((acc, holiday) => {
      const year = holiday.date.split('-')[0];
      if (!acc[year]) {
        acc[year] = [];
      }
      acc[year].push(holiday);
      return acc;
    }, {});
    
    // Get unique regions
    const regions = [...new Set(holidays.map(h => h.region))];
    
    return {
      success: true,
      summary: {
        totalHolidays: holidays.length,
        activeHolidays: holidays.filter(h => h.isActive !== false).length,
        countries: Object.keys(holidaysByCountry),
        regions: regions,
        years: Object.keys(holidaysByYear),
        holidaysByCountry: holidaysByCountry,
        holidaysByYear: holidaysByYear
      }
    };
  } catch (error) {
    console.error('Error getting holiday summary:', error);
    return { success: false, error: error.message };
  }
});

// Get user holidays based on timezone/country
resolver.define('getUserHolidays', async () => {
  try {
    const result = await HolidayAPIs.getUserHolidays();
    return result;
  } catch (error) {
    console.error('Error in getUserHolidays:', error);
    return { 
      userHolidays: [], 
      userTimezone: 'UTC',
      userCountry: null,
      error: error.message 
    };
  }
});

// Enhanced Holiday APIs for Calendar and Timesheet Integration
// ===========================================================

// Get holidays for calendar display with enhanced features
resolver.define('getHolidaysForCalendar', async () => {
  try {
    const result = await HolidayAPIs.getHolidaysForCalendar();
    return result;
  } catch (error) {
    console.error('Error in getHolidaysForCalendar:', error);
    return {
      success: false,
      holidays: [],
      error: error.message
    };
  }
});

// Get holidays for timesheet display with week filtering
resolver.define('getHolidaysForTimesheet', async (event) => {
  try {
    const { weekStart, weekEnd } = event?.payload || {};
    const result = await HolidayAPIs.getHolidaysForTimesheet(weekStart, weekEnd);
    return result;
  } catch (error) {
    console.error('Error in getHolidaysForTimesheet:', error);
    return {
      success: false,
      holidays: [],
      error: error.message
    };
  }
});

// Get holiday status legends with enhanced styling
resolver.define('getHolidayStatusLegends', async () => {
  try {
    const result = await HolidayAPIs.getHolidayStatusLegends();
    return result;
  } catch (error) {
    return {
      success: false,
      legends: [],
      error: error.message
    };
  }
});

// Get holidays by date range with enhanced filtering
resolver.define('getHolidaysByDateRange', async (event) => {
  try {
    const { startDate, endDate, countryCode } = event?.payload || {};
    const result = await HolidayAPIs.getHolidaysByDateRange(startDate, endDate, countryCode);
    return result;
  } catch (error) {
    console.error('Error in getHolidaysByDateRange:', error);
    return {
      success: false,
      holidays: [],
      error: error.message
    };
  }
});

// Get holiday summary statistics via HolidayAPIs
resolver.define('getHolidaySummaryViaAPI', async () => {
  try {
    const result = await HolidayAPIs.getHolidaySummary();
    return result;
  } catch (error) {
    console.error('Error getting holiday summary via API:', error);
    return { success: false, error: error.message };
  }
});

// Initialize comprehensive holiday data
resolver.define('initializeHolidayData', async () => {
  try {
    const result = await HolidayAPIs.initializeHolidayData();
    return result;
  } catch (error) {
    console.error('Error initializing holiday data:', error);
    return { success: false, error: error.message };
  }
});

// Get user location information
resolver.define('getUserLocationInfo', async () => {
  try {
    const result = await HolidayAPIs.getUserLocationInfo();
    return result;
  } catch (error) {
    console.error('Error getting user location info:', error);
    return {
      success: false,
      userInfo: null,
      error: error.message
    };
  }
});

// Initialize countries if they don't exist
resolver.define('initializeCountries', async () => {
  try {
    const existingCountries = await storage.get('countries');
    
    if (!existingCountries || existingCountries.length === 0) {
      console.log('No countries found, initializing default countries...');
      
      const defaultCountries = [
        { id: '1', code: 'IN', name: 'India', createdAt: new Date().toISOString() },
        { id: '2', code: 'US', name: 'United States', createdAt: new Date().toISOString() },
        { id: '3', code: 'UK', name: 'United Kingdom', createdAt: new Date().toISOString() },
        { id: '4', code: 'DE', name: 'Germany', createdAt: new Date().toISOString() },
        { id: '5', code: 'AU', name: 'Australia', createdAt: new Date().toISOString() },
        { id: '6', code: 'CA', name: 'Canada', createdAt: new Date().toISOString() }
      ];
      
      await storage.set('countries', defaultCountries);
      console.log('Default countries initialized:', defaultCountries);
      
      return {
        success: true,
        message: 'Countries initialized successfully',
        countries: defaultCountries
      };
    } else {
      console.log('Countries already exist:', existingCountries);
      return {
        success: true,
        message: 'Countries already exist',
        countries: existingCountries
      };
    }
  } catch (error) {
    console.error('Error initializing countries:', error);
    return {
      success: false,
      error: error.message
    };
  }
});

// Role Management Functions
resolver.define('getRoles', async () => {
  try {
    const roles = await storage.get('roles') || [];
    // Filter out any invalid role objects
    const validRoles = roles.filter(r => r && typeof r === 'object');
    return { roles: validRoles };
  } catch (error) {
    return { roles: [], error: error.message };
  }
});

// Location Management Functions
resolver.define('getLocations', async () => {
  try {
    const locations = await storage.get('locations') || [];
    const validLocations = locations.filter(l => l && typeof l === 'object');
    return { locations: validLocations };
  } catch (error) {
    return { locations: [], error: error.message };
  }
});

resolver.define('saveLocation', async (event) => {
  try {
    const location = event?.payload?.location;
    if (!location) {
      return { success: false, error: 'Location data is required.' };
    }

    const shortName = (location.shortName || '').trim();
    const name = (location.name || '').trim();
    if (!shortName || !name) {
      return { success: false, error: 'Location short name and name are required.' };
    }
    if (name.length > 100) {
      return { success: false, error: 'Location name must be at most 100 characters.' };
    }

    const locations = await storage.get('locations') || [];
    const isDuplicate = locations.some(l =>
      l && l.shortName && shortName && l.shortName.toLowerCase() === shortName.toLowerCase()
    );
    if (isDuplicate) {
      return { success: false, error: 'A location with this short name already exists.' };
    }

    // Fetch current Jira user to populate audit fields
    let currentUserDisplayName = 'Unknown User';
    try {
      const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
      const user = await myselfRes.json();
      if (user && user.displayName) {
        currentUserDisplayName = user.displayName;
      }
    } catch (e) {
      // Could not fetch current Jira user for createdBy
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const dateOnly = nowIso.split('T')[0];

    const newLocation = {
      id: Date.now().toString(),
      shortName,
      name,
      isActive: location.isActive !== false,
      workingHour: (location.workingHour || '').trim(),
      workingDays: Array.isArray(location.workingDays) ? location.workingDays : [],
      startOfWeek: location.startOfWeek || '',
      createdAt: nowIso,
      createdDate: dateOnly,
      createdBy: currentUserDisplayName
    };

    locations.push(newLocation);
    await storage.set('locations', locations);
    return { success: true, location: newLocation };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

resolver.define('updateLocation', async (event) => {
  try {
    const { locationId, updatedLocation } = event?.payload || {};
    if (!locationId) {
      return { success: false, error: 'Location ID is required.' };
    }
    if (!updatedLocation || typeof updatedLocation !== 'object') {
      return { success: false, error: 'Updated location data is required.' };
    }

    // Validate fields if provided
    if (updatedLocation.name && updatedLocation.name.length > 100) {
      return { success: false, error: 'Location name must be at most 100 characters.' };
    }

    const locations = await storage.get('locations') || [];

    // Ensure shortName uniqueness if changed
    const nextShortName = updatedLocation.shortName && updatedLocation.shortName.trim();
    if (nextShortName) {
      const duplicate = locations.some(l => l && l.id !== locationId && l.shortName && l.shortName.toLowerCase() === nextShortName.toLowerCase());
      if (duplicate) {
        return { success: false, error: 'A location with this short name already exists.' };
      }
    }

    // Fetch current Jira user to populate audit fields
    let currentUserDisplayName = 'Unknown User';
    try {
      const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
      const user = await myselfRes.json();
      if (user && user.displayName) {
        currentUserDisplayName = user.displayName;
      }
    } catch (e) {
      // Could not fetch current Jira user for modifiedBy
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const dateOnly = nowIso.split('T')[0];

    const updatedLocations = locations.map(l => {
      if (l && l.id === locationId) {
        const normalized = {
          ...(nextShortName ? { shortName: nextShortName } : {}),
          ...(updatedLocation.name !== undefined ? { name: (updatedLocation.name || '').trim() } : {}),
          ...(updatedLocation.isActive !== undefined ? { isActive: !!updatedLocation.isActive } : {}),
          ...(updatedLocation.workingHour !== undefined ? { workingHour: (updatedLocation.workingHour || '').trim() } : {}),
          ...(updatedLocation.workingDays !== undefined ? { workingDays: Array.isArray(updatedLocation.workingDays) ? updatedLocation.workingDays : [] } : {}),
          ...(updatedLocation.startOfWeek !== undefined ? { startOfWeek: updatedLocation.startOfWeek || '' } : {}),
        };
        return {
          ...l,
          ...normalized,
          updatedAt: nowIso,
          modifiedDate: dateOnly,
          modifiedBy: currentUserDisplayName
        };
      }
      return l;
    });

    await storage.set('locations', updatedLocations);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

resolver.define('saveRole', async (event) => {
  try {
    // Extract role from the correct location in Forge event structure
    const role = event?.payload?.role;
    
    // Validate role object
    if (!role) {
      return { success: false, error: 'Role data is required.' };
    }
    
    // Coerce numeric fields and validate required fields
    const standardBillingRateNum = Number(role.standardBillingRate);
    const costPerHourNum = Number(role.costPerHour);
    if (!role.roleName || !standardBillingRateNum || !role.currency || !role.effectiveDate || !costPerHourNum) {
      return { success: false, error: 'Role name, standard billing rate, currency, effective date, and cost per hour are required.' };
    }
    if (standardBillingRateNum <= 0 || costPerHourNum <= 0) {
      return { success: false, error: 'Rates must be greater than 0.' };
    }
    
    // Validate level field
    if (role.level && !['high', 'medium', 'low'].includes(role.level)) {
      return { success: false, error: 'Level must be one of: high, medium, low.' };
    }
    
    const roles = await storage.get('roles') || [];
    
    // Check for duplicates with null safety
    const isDuplicate = roles.some(r => 
      r && r.roleName && role.roleName &&
      r.roleName.toLowerCase() === role.roleName.toLowerCase()
    );
    
    if (isDuplicate) {
      return { success: false, error: 'This role already exists.' };
    }
    
    // Fetch current Jira user to populate audit fields
    let currentUserDisplayName = 'Unknown User';
    try {
      const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
      const user = await myselfRes.json();
      if (user && user.displayName) {
        currentUserDisplayName = user.displayName;
      }
    } catch (e) {
      // Could not fetch current Jira user for createdBy
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const dateOnly = nowIso.split('T')[0];

    // Add unique ID and audit timestamps
    const newRole = {
      ...role,
      id: Date.now().toString(),
      createdAt: nowIso,
      createdDate: dateOnly,
      createdBy: currentUserDisplayName,
      level: role.level || 'medium', // Default to medium if not specified
      isActive: role.isActive !== false // Default to true if not specified
    };

    // Seed initial histories for billing and cost when creating a role
    try {
      const billingEntry = {
        id: Date.now().toString() + '-b',
        standardBillingRate: standardBillingRateNum,
        effectiveDate: role.billingEffectiveDate || role.effectiveDate,
        currency: role.currency,
        createdAt: nowIso,
        createdBy: currentUserDisplayName
      };
      const costEntry = {
        id: Date.now().toString() + '-c',
        costPerHour: costPerHourNum,
        effectiveDate: role.costEffectiveDate || role.effectiveDate,
        currency: role.currency,
        createdAt: nowIso,
        createdBy: currentUserDisplayName
      };

      newRole.billingHistory = [billingEntry];
      newRole.costHistory = [costEntry];
    } catch (e) {
      // Could not seed initial histories for role
    }
    
    roles.push(newRole);
    await storage.set('roles', roles);
    
    return { success: true, role: newRole };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// resolver.define('deleteRole', async (event) => {
//   try {
//     const { roleId } = event?.payload || {};
//     
//     if (!roleId) {
//       return { success: false, error: 'Role ID is required.' };
//     }
//     
//     const roles = await storage.get('roles') || [];
//     const updatedRoles = roles.filter(r => r && r.id !== roleId);
//     await storage.set('roles', updatedRoles);
//     
//     return { success: true };
//   } catch (error) {
//     console.error('Error deleting role:', error);
//     return { success: false, error: error.message };
//   }
// });

resolver.define('updateRole', async (event) => {
  try {
    const { roleId, updatedRole } = event?.payload || {};
    
    if (!roleId) {
      return { success: false, error: 'Role ID is required.' };
    }
    
    if (!updatedRole || typeof updatedRole !== 'object') {
      return { success: false, error: 'Updated role data is required.' };
    }
    
    // Fetch current Jira user to populate audit fields
    let currentUserDisplayName = 'Unknown User';
    try {
      const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
      const user = await myselfRes.json();
      if (user && user.displayName) {
        currentUserDisplayName = user.displayName;
      }
    } catch (e) {
      // Could not fetch current Jira user for modifiedBy
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const dateOnly = nowIso.split('T')[0];

    const roles = await storage.get('roles') || [];
    const updatedRoles = roles.map(r => {
      if (r && r.id === roleId) {
        return {
          ...r,
          ...updatedRole,
          updatedAt: nowIso,
          modifiedDate: dateOnly,
          modifiedBy: currentUserDisplayName
        };
      }
      return r;
    });
    await storage.set('roles', updatedRoles);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Add new cost per hour with effective date
resolver.define('addCostPerHour', async (event) => {
  try {
    const { roleId, costPerHour, effectiveDate, currency } = event?.payload || {};
    
    if (!roleId || !costPerHour || !effectiveDate) {
      return { success: false, error: 'Role ID, cost per hour, and effective date are required.' };
    }
    
    if (costPerHour <= 0) {
      return { success: false, error: 'Cost per hour must be greater than 0.' };
    }
    
    // Fetch current Jira user
    let currentUserDisplayName = 'Unknown User';
    try {
      const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
      const user = await myselfRes.json();
      if (user && user.displayName) {
        currentUserDisplayName = user.displayName;
      }
    } catch (e) {
      // Could not fetch current Jira user
    }

    const roles = await storage.get('roles') || [];
    const roleIndex = roles.findIndex(r => r && r.id === roleId);
    
    if (roleIndex === -1) {
      return { success: false, error: 'Role not found.' };
    }
    
    const role = roles[roleIndex];
    
    // Initialize costHistory if it doesn't exist
    if (!role.costHistory) {
      role.costHistory = [];
    }
    
    // Add new cost entry
    const now = new Date().toISOString();
    const newCostEntry = {
      id: Date.now().toString(),
      costPerHour: parseFloat(costPerHour),
      effectiveDate: effectiveDate,
      currency: currency || role.currency,
      createdAt: now,
      createdBy: currentUserDisplayName
    };
    
    role.costHistory.push(newCostEntry);
    
    // Update current cost per hour if the effective date is today or in the past
    const today = new Date().toISOString().split('T')[0];
    if (effectiveDate <= today) {
      role.costPerHour = parseFloat(costPerHour);
      role.updatedAt = now;
      role.modifiedDate = today;
      role.modifiedBy = currentUserDisplayName;
    }
    
    // Sort cost history by effective date (newest first)
    role.costHistory.sort((a, b) => new Date(b.effectiveDate) - new Date(a.effectiveDate));
    
    roles[roleIndex] = role;
    await storage.set('roles', roles);
    
    return { success: true, costEntry: newCostEntry };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Add new billing rate with effective date
resolver.define('addBillingRate', async (event) => {
  try {
    const { roleId, standardBillingRate, effectiveDate, currency } = event?.payload || {};
    
    if (!roleId || !standardBillingRate || !effectiveDate) {
      return { success: false, error: 'Role ID, billing rate, and effective date are required.' };
    }
    
    if (standardBillingRate <= 0) {
      return { success: false, error: 'Billing rate must be greater than 0.' };
    }
    
    // Fetch current Jira user
    let currentUserDisplayName = 'Unknown User';
    try {
      const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
      const user = await myselfRes.json();
      if (user && user.displayName) {
        currentUserDisplayName = user.displayName;
      }
    } catch (e) {
      // Could not fetch current Jira user
    }

    const roles = await storage.get('roles') || [];
    const roleIndex = roles.findIndex(r => r && r.id === roleId);
    
    if (roleIndex === -1) {
      return { success: false, error: 'Role not found.' };
    }
    
    const role = roles[roleIndex];
    
    // Initialize billingHistory if it doesn't exist
    if (!role.billingHistory) {
      role.billingHistory = [];
    }
    
    // Add new billing rate entry
    const now = new Date().toISOString();
    const newBillingEntry = {
      id: Date.now().toString(),
      standardBillingRate: parseFloat(standardBillingRate),
      effectiveDate: effectiveDate,
      currency: currency || role.currency,
      createdAt: now,
      createdBy: currentUserDisplayName
    };
    
    role.billingHistory.push(newBillingEntry);
    
    // Update current billing rate if the effective date is today or in the past
    const today = new Date().toISOString().split('T')[0];
    if (effectiveDate <= today) {
      role.standardBillingRate = parseFloat(standardBillingRate);
      role.updatedAt = now;
      role.modifiedDate = today;
      role.modifiedBy = currentUserDisplayName;
    }
    
    // Sort billing history by effective date (newest first)
    role.billingHistory.sort((a, b) => new Date(b.effectiveDate) - new Date(a.effectiveDate));
    
    roles[roleIndex] = role;
    await storage.set('roles', roles);
    
    return { success: true, billingEntry: newBillingEntry };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Initialize default data if storage is empty
resolver.define('initializeDefaultData', async () => {
  try {

    // Initialize countries if empty
    const existingCountries = await storage.get('countries');
    if (!existingCountries || existingCountries.length === 0) {
      const defaultCountries = [
        { id: '1', code: 'IN', name: 'India', createdAt: new Date().toISOString() },
        { id: '2', code: 'US', name: 'United States', createdAt: new Date().toISOString() },
        { id: '3', code: 'UK', name: 'United Kingdom', createdAt: new Date().toISOString() },
        { id: '4', code: 'DE', name: 'Germany', createdAt: new Date().toISOString() },
        { id: '5', code: 'CA', name: 'Canada', createdAt: new Date().toISOString() },
        { id: '6', code: 'AU', name: 'Australia', createdAt: new Date().toISOString() }
      ];
      await storage.set('countries', defaultCountries);
    }
    
    // Initialize regions if empty
    const existingRegions = await storage.get('regions');
    if (!existingRegions || existingRegions.length === 0) {
      const defaultRegions = [
        { id: '1', countryId: 'IN', name: 'Maharashtra', createdAt: new Date().toISOString() },
        { id: '2', countryId: 'IN', name: 'Karnataka', createdAt: new Date().toISOString() },
        { id: '3', countryId: 'IN', name: 'Delhi', createdAt: new Date().toISOString() },
        { id: '4', countryId: 'US', name: 'California', createdAt: new Date().toISOString() },
        { id: '5', countryId: 'US', name: 'Texas', createdAt: new Date().toISOString() },
        { id: '6', countryId: 'US', name: 'New York', createdAt: new Date().toISOString() },
        { id: '7', countryId: 'UK', name: 'England', createdAt: new Date().toISOString() },
        { id: '8', countryId: 'UK', name: 'Scotland', createdAt: new Date().toISOString() },
        { id: '9', countryId: 'UK', name: 'Wales', createdAt: new Date().toISOString() },
        { id: '10', countryId: 'DE', name: 'Bavaria', createdAt: new Date().toISOString() },
        { id: '11', countryId: 'DE', name: 'Berlin', createdAt: new Date().toISOString() },
        { id: '12', countryId: 'DE', name: 'Hamburg', createdAt: new Date().toISOString() }
      ];
      await storage.set('regions', defaultRegions);
    }
    
    // Initialize sample holidays if empty
    const existingHolidays = await storage.get('holidays');
    if (!existingHolidays || existingHolidays.length === 0) {
      const currentYear = new Date().getFullYear();
      const defaultHolidays = [
        { id: '1', country: 'India', region: 'Maharashtra', date: `${currentYear}-01-26`, holidayName: 'Republic Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '2', country: 'India', region: 'Maharashtra', date: `${currentYear}-08-15`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '3', country: 'India', region: 'Maharashtra', date: `${currentYear}-10-02`, holidayName: 'Gandhi Jayanti', isActive: true, createdAt: new Date().toISOString() },
        { id: '4', country: 'United States', region: 'California', date: `${currentYear}-07-04`, holidayName: 'Independence Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '5', country: 'United States', region: 'California', date: `${currentYear}-11-28`, holidayName: 'Thanksgiving Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '6', country: 'United States', region: 'California', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '7', country: 'United Kingdom', region: 'England', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '8', country: 'United Kingdom', region: 'England', date: `${currentYear}-12-26`, holidayName: 'Boxing Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '9', country: 'Germany', region: 'Berlin', date: `${currentYear}-10-03`, holidayName: 'German Unity Day', isActive: true, createdAt: new Date().toISOString() },
        { id: '10', country: 'Germany', region: 'Berlin', date: `${currentYear}-12-25`, holidayName: 'Christmas Day', isActive: true, createdAt: new Date().toISOString() }
      ];
      await storage.set('holidays', defaultHolidays);
    }
    
    // Initialize sample roles if empty
    const existingRoles = await storage.get('roles');
    if (!existingRoles || existingRoles.length === 0) {
      const defaultRoles = [
        { 
          id: '1', 
          roleName: 'Software Engineer', 
          roleDescription: 'Develops and maintains software applications', 
          standardBillingRate: 75, 
          currency: 'USD', 
          effectiveDate: new Date().toISOString().split('T')[0], 
          costPerHour: 60, 
          level: 'medium',
          isActive: true, 
          createdAt: new Date().toISOString(),
          createdBy: 'System'
        },
        { 
          id: '2', 
          roleName: 'Senior Software Engineer', 
          roleDescription: 'Senior developer with advanced technical skills', 
          standardBillingRate: 95, 
          currency: 'USD', 
          effectiveDate: new Date().toISOString().split('T')[0], 
          costPerHour: 80, 
          level: 'high',
          isActive: true, 
          createdAt: new Date().toISOString(),
          createdBy: 'System'
        },
        { 
          id: '3', 
          roleName: 'Project Manager', 
          roleDescription: 'Manages project timelines, resources, and deliverables', 
          standardBillingRate: 85, 
          currency: 'USD', 
          effectiveDate: new Date().toISOString().split('T')[0], 
          costPerHour: 70, 
          level: 'high',
          isActive: true, 
          createdAt: new Date().toISOString(),
          createdBy: 'System'
        },
        { 
          id: '4', 
          roleName: 'Business Analyst', 
          roleDescription: 'Analyzes business requirements and processes', 
          standardBillingRate: 70, 
          currency: 'USD', 
          effectiveDate: new Date().toISOString().split('T')[0], 
          costPerHour: 55, 
          level: 'medium',
          isActive: true, 
          createdAt: new Date().toISOString(),
          createdBy: 'System'
        },
        { 
          id: '5', 
          roleName: 'QA Engineer', 
          roleDescription: 'Tests software applications for quality assurance', 
          standardBillingRate: 65, 
          currency: 'USD', 
          effectiveDate: new Date().toISOString().split('T')[0], 
          costPerHour: 50, 
          level: 'low',
          isActive: true, 
          createdAt: new Date().toISOString(),
          createdBy: 'System'
        } ,{
          roleDescription: 'Tests software applications for quality assurance', 
          standardBillingRate: 60, 
          currency: 'USD', 
          effectiveDate: new Date().toISOString().split('T')[0], 
          costPerHour: 45, 
          isActive: true, 
          createdAt: new Date().toISOString(),
          createdBy: 'System'
        }
      ];
      await storage.set('roles', defaultRoles);
    }
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});


resolver.define('getUserData', async (event) => {
  try {
    const nowDate = new Date();
    const getWeekNumber = (date) => {
      const firstJan = new Date(date.getFullYear(), 0, 1);
      const days = Math.floor((date - firstJan) / (24 * 60 * 60 * 1000));
      return Math.ceil((days + firstJan.getDay() + 1) / 7);
    };

    const getWeekKey = (date) => {
      const week = getWeekNumber(date);
      const year = date.getFullYear();
      return `${year}-W${week}`;
    };

    const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const user = await myselfRes.json();

    // Get user's timezone and locale information
    let userTimezone = 'UTC';
    let userCountry = null; // 2-letter region code like US, IN
    let userLocale = null;  // full locale string like en-US
    
    try {
      // Get user preferences for timezone and possibly locale
      const userPrefsRes = await api.asUser().requestJira(route`/rest/api/3/myself/preferences`);
      const userPrefs = await userPrefsRes.json();

      if (userPrefs && userPrefs.timeZone) {
        userTimezone = userPrefs.timeZone;
      }

      // Prefer explicit locale fields if present in preferences; fall back to profile locale
      const prefsLocale = userPrefs?.locale || userPrefs?.userLocale || userPrefs?.defaultLocale;
      const localeCandidate = prefsLocale || user?.locale;
      userLocale = localeCandidate || null;
      const regionFromLocale = extractRegionFromLocale(localeCandidate);
      if (regionFromLocale) {
        userCountry = regionFromLocale;
      }
    } catch (error) {
      // Could not fetch user timezone/locale preferences, using defaults
      // Fallback: try deriving from profile locale only
      const fallbackRegion = extractRegionFromLocale(user?.locale);
      if (fallbackRegion) {
        userCountry = fallbackRegion;
      }
      userLocale = user?.locale || userLocale;
    }

    const isLightweight = !!(event && event.payload && event.payload.lightweight);
    const jql = `assignee=${user.accountId} ORDER BY created ASC`;
    const issuesRes = await api.asUser().requestJira(
      isLightweight
        ? route`/rest/api/3/search?jql=${jql}&maxResults=100&fields=summary,project,status,priority,assignee,reporter,duedate,created,timetracking,resolutiondate`
        : route`/rest/api/3/search?jql=${jql}&maxResults=100`
    );
    const issues = await issuesRes.json();
    // Skip fetching projects list in lightweight mode; frontend derives from issues
    let projects = [];
    if (!isLightweight) {
      const projectsRes = await api.asUser().requestJira(route`/rest/api/3/project/search`);
      const projectsData = await projectsRes.json();
      projects = (projectsData.values || []).map((project) => ({
        name: project.name,
        status: project.projectCategory?.name || "Active",
        statusColor: "cyan",
        startDate: "-",
        endDate: "-",
        duration: "-",
        allocation: "-",
        planned: "-",
        actual: "-",
        billable: "-",
        nonBillable: "-",
      }));
    }

    const now = new Date().toISOString().split('T')[0];

    const alerts = issues.issues
      .filter((issue) => {
        const status = issue.fields.status?.name || '';
        const endDate = issue.fields.duedate;
        return (
          (status === 'To Do' || status === 'In Progress') &&
          endDate &&
          endDate < now
        );
      })
      .map((issue) => ({
        message: `Task is delayed`,
        detail: `Task - ${issue.fields.summary} | ${issue.fields.duedate ? `End Date - ${issue.fields.duedate}` : `${issue.fields.created?.split('T')[0] || 'Created Date - NA'} - NA`}`,
      }));

    const tasks = issues.issues.map((issue) => {
      const fields = issue.fields || {};
      return {
        task: fields.summary || "-",
        project: fields.project?.name || "-",
        startDate: fields.created?.split('T')[0] || "-",
        endDate: fields.duedate || "-",
        baselineStart: "-",
        baselineEnd: "-",
        actualStart: fields.created?.split('T')[0] || "-",
        actualEnd: fields.resolutiondate?.split('T')[0] || "-",
        workHours: "-",
        actualWork: fields.timetracking?.timeSpent || "-",
        status: fields.status?.name || "-"
      };
    });
 
    const nowDateObj = new Date();
    nowDateObj.setHours(0, 0, 0, 0); // Reset time to 00:00:00 for comparison

    const currentTasks = issues.issues
    .filter((issue) => {
      const due = issue.fields.duedate;
      if (!due) return false;

      const dueDate = new Date(due);
      dueDate.setHours(0, 0, 0, 0); // Ensure due date is also time-zeroed

      return dueDate >= nowDateObj;
    })
    .map((issue) => {
      const fields = issue.fields || {};
      return {
        name: fields.summary || "-",
        project: fields.project?.name || "-",
        startDate: fields.created?.split('T')[0] || "-",  // fallback start
        dueDate: fields.duedate || "-",
        status: fields.status?.name || "-"
      };
    });



    const worklogs = [];
    if (!isLightweight) {
      for (const issue of issues.issues) {
        const res = await api.asUser().requestJira(
          route`/rest/api/3/issue/${issue.id}/worklog`
        );
        const data = await res.json();
  
        data.worklogs.forEach((log) => {
          if (log.author.accountId === user.accountId) {
            worklogs.push({
              submittedDate: log.created.split("T")[0],
              timeSpentSeconds: log.timeSpentSeconds,
              started: log.started.split("T")[0],
              comment: log.comment || "",
            });
          }
        });
      }
    }

    const timesheets = worklogs
    .filter((entry) => entry.started && entry.timeSpentSeconds != null)
    .map((entry) => {
      const hours = Math.floor(entry.timeSpentSeconds / 3600)
        .toString()
        .padStart(2, "0");
      const minutes = Math.floor((entry.timeSpentSeconds % 3600) / 60)
        .toString()
        .padStart(2, "0");

      return {
        submittedDate: entry.submittedDate || "-",
        timeRange: formatDateToDDMMYYYY(entry.started),
        hours: `${hours}:${minutes}`,
        status: "Submitted",
        comment: entry.comment || "",
      };
    });

    const worklogsByWeek = {};

    for (const log of worklogs) {
      const logDate = new Date(log.started);
      const key = getWeekKey(logDate);

      if (!worklogsByWeek[key]) {
        worklogsByWeek[key] = [];
      }
      worklogsByWeek[key].push(log.timeSpentSeconds);
    }

    const weeklyUtilizationMap = {};
    Object.entries(worklogsByWeek).forEach(([weekKey, secondsArray]) => {
      const totalSeconds = secondsArray.reduce((a, b) => a + b, 0);
      weeklyUtilizationMap[weekKey] = {
        hours: totalSeconds / 3600,
        target: 40,
      };
    });

    const monthlyTarget = 180;
    const monthlyIdeal = 200;
    let monthlySeconds = 0;
    for (const log of worklogs) {
      const logDate = new Date(log.started);
      if (
        logDate.getFullYear() === nowDate.getFullYear() &&
        logDate.getMonth() === nowDate.getMonth()
      ) {
        monthlySeconds += log.timeSpentSeconds;
      }
    }
    const monthlyHours = monthlySeconds / 3600;

    // Get holidays filtered by user's timezone/country
    const allHolidays = await storage.get('holidays') || [];
    let userHolidays = [];
    
    if (userCountry) {
      // Get countries from storage to match country codes with names
      const countries = await storage.get('countries') || [];
      
      // Find the country name that matches the user's country code
      const userCountryInfo = countries.find(country => 
        country && country.code && 
        country.code.toUpperCase() === userCountry.toUpperCase()
      );
      
      if (userCountryInfo) {
        // Filter holidays by user's country name - show all holidays for the user's country
        // This includes holidays for all regions within that country
        userHolidays = allHolidays.filter(holiday => 
          holiday && holiday.country && 
          holiday.country.toLowerCase() === userCountryInfo.name.toLowerCase() &&
          holiday.isActive !== false // Only show active holidays
        );
        console.log('Holidays filtered by country name:', userHolidays);
      } else {
        // Fallback: try direct matching with country code
        userHolidays = allHolidays.filter(holiday => 
          holiday && holiday.country && 
          (holiday.country.toUpperCase() === userCountry.toUpperCase() ||
           holiday.country.toLowerCase() === userCountry.toLowerCase()) &&
          holiday.isActive !== false
        );
        console.log('Holidays filtered by direct country code matching:', userHolidays);
      }
    } else {
      // If no country info, show all active holidays
      console.log('No user country detected, showing all active holidays');
      userHolidays = allHolidays.filter(holiday => holiday && holiday.isActive !== false);
      console.log('All active holidays:', userHolidays);
    }

    const delayedTasks = issues.issues
      .filter((issue) => {
        const due = issue.fields.duedate;
        if (!due) return false;

        const dueDate = new Date(due);
        dueDate.setHours(0, 0, 0, 0); // Ensure due date is also time-zeroed

        return dueDate < nowDateObj;
      })
      .map((issue) => ({
        message: `Task is delayed`,
        detail: `Task - ${issue.fields.summary} | ${issue.fields.duedate ? `End Date - ${issue.fields.duedate}` : `${issue.fields.created?.split('T')[0] || 'Created Date - NA'} - NA`}`,
      }));

    return {
      user,
      userTimezone,
      userCountry,
      userLocale,
      issues: issues.issues,
      tasks,
      currentTasks,
      projects,
      timesheets,
      alerts,
      userHolidays,
      utilization: {
        weekly: weeklyUtilizationMap,
        monthly: {
          hours: monthlyHours,
          target: monthlyTarget,
        },
        install: {
          hours: monthlyHours,
          target: monthlyIdeal,
        },
      },
      availableWeeks: Object.keys(weeklyUtilizationMap).sort(),
      delayedTasks,
    };
  } catch (error) {
    return {
      tasks: [],
      issues: [],
      projects: [],
      timesheets: [],
      user: null,
      alerts: [],
      utilization: { weekly: { hours: 0, target: 40 } },
      error: error.message,
    };
  }
});

// Enhanced Timesheet Draft Management Functions
resolver.define('saveTimesheetDraft', async (event) => {
  try {
    const timesheetData = event?.payload?.timesheetData;
    
    if (!timesheetData) {
      return { success: false, error: 'Timesheet data is required.' };
    }
    
    // Get current user with enhanced error handling
    let user;
    try {
      const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
      user = await myselfRes.json();
      
      if (!user || !user.accountId) {
        return { success: false, error: 'Failed to get user information.' };
      }
    } catch (userError) {
      console.error('Error fetching user data:', userError);
      return { success: false, error: 'Failed to authenticate user.' };
    }
    
    const now = new Date();
    const nowIso = now.toISOString();
    const dateOnly = nowIso.split('T')[0];
    
    // Enhanced validation and sanitization with better error handling
    const validatedTimeEntries = {};
    if (timesheetData.timeEntries && typeof timesheetData.timeEntries === 'object') {
      Object.entries(timesheetData.timeEntries).forEach(([key, value]) => {
        if (key && typeof value === 'number' && !isNaN(value) && value >= 0 && value <= 24) {
          validatedTimeEntries[key] = Math.round(value * 100) / 100; // Round to 2 decimal places
        }
      });
    }
    
    const validatedInputValues = {};
    if (timesheetData.inputValues && typeof timesheetData.inputValues === 'object') {
      Object.entries(timesheetData.inputValues).forEach(([key, value]) => {
        if (key && typeof value === 'string') {
          // Accept empty string or valid HH:MM format
          if (value === '' || /^([0-9]|0[0-9]|1[0-9]|2[0-3]):([0-5][0-9])$/.test(value)) {
            validatedInputValues[key] = value;
          }
        }
      });
    }
    
    // Create timesheet draft entry with enhanced metadata
    const timesheetDraft = {
      id: Date.now().toString(),
      userId: user.accountId,
      userDisplayName: user.displayName,
      periodStart: timesheetData.periodStart,
      periodEnd: timesheetData.periodEnd,
      totalHours: timesheetData.totalHours || 0,
      timeEntries: validatedTimeEntries,
      inputValues: validatedInputValues,
      weekData: timesheetData.weekData || {},
      selectedIssues: Array.isArray(timesheetData.selectedIssues) ? timesheetData.selectedIssues : [],
      selectedProject: timesheetData.selectedProject || null,
      status: 'Draft',
      savedDate: dateOnly,
      savedAt: nowIso,
      isDraft: true,
      // Enhanced metadata for better tracking and restoration
      metadata: {
        version: '2.0', // Version for future compatibility
        savedAt: nowIso,
        savedBy: user.accountId,
        userDisplayName: user.displayName,
        weekPeriod: {
          start: timesheetData.periodStart,
          end: timesheetData.periodEnd
        },
        uiState: timesheetData.uiState || {},
        dataIntegrity: {
          timeEntriesCount: Object.keys(validatedTimeEntries).length,
          inputValuesCount: Object.keys(validatedInputValues).length,
          selectedIssuesCount: Array.isArray(timesheetData.selectedIssues) ? timesheetData.selectedIssues.length : 0,
          hasSelectedProject: !!timesheetData.selectedProject
        }
      }
    };
    
    // Validate and normalize date fields
    if (timesheetDraft.periodStart) {
      try {
        const startDate = new Date(timesheetDraft.periodStart);
        if (!isNaN(startDate.getTime())) {
          timesheetDraft.periodStart = startDate.toISOString();
        } else {
          return { success: false, error: 'Invalid period start date.' };
        }
      } catch (error) {
        return { success: false, error: 'Error parsing period start date.' };
      }
    }
    
    if (timesheetDraft.periodEnd) {
      try {
        const endDate = new Date(timesheetDraft.periodEnd);
        if (!isNaN(endDate.getTime())) {
          timesheetDraft.periodEnd = endDate.toISOString();
        } else {
          return { success: false, error: 'Invalid period end date.' };
        }
      } catch (error) {
        return { success: false, error: 'Error parsing period end date.' };
      }
    }
    
    // Enhanced storage management with better error handling
    try {
      // Get existing timesheet drafts with error handling
      let existingDrafts;
      try {
        existingDrafts = await storage.get('timesheetDrafts') || [];
        if (!Array.isArray(existingDrafts)) {
          console.warn('Invalid drafts data found, resetting to empty array');
          existingDrafts = [];
        }
      } catch (storageError) {
        console.error('Error reading existing drafts:', storageError);
        existingDrafts = [];
      }
      
      // Check if a draft already exists for this week and user
      const existingDraftIndex = existingDrafts.findIndex(draft => 
        draft && draft.userId === user.accountId && 
        draft.periodStart === timesheetDraft.periodStart &&
        draft.periodEnd === timesheetDraft.periodEnd
      );
      
      if (existingDraftIndex !== -1) {
        // Update existing draft with enhanced tracking
        const originalDraft = existingDrafts[existingDraftIndex];
        existingDrafts[existingDraftIndex] = {
          ...originalDraft,
          ...timesheetDraft,
          id: originalDraft.id, // Keep original ID
          updatedAt: nowIso,
          updatedDate: dateOnly,
          metadata: {
            ...timesheetDraft.metadata,
            originalSavedAt: originalDraft.savedAt,
            updateCount: (originalDraft.metadata?.updateCount || 0) + 1,
            lastUpdatedAt: nowIso,
            version: '3.0' // Updated version
          }
        };
        console.log(`Updated existing draft for user ${user.accountId}, week ${dateOnly}`);
      } else {
        // Add new draft
        existingDrafts.push(timesheetDraft);
        console.log(`Created new draft for user ${user.accountId}, week ${dateOnly}`);
      }
      
      // Limit storage to prevent bloat (keep only last 50 drafts per user)
      const userDrafts = existingDrafts.filter(draft => draft.userId === user.accountId);
      if (userDrafts.length > 50) {
        // Remove oldest drafts, keeping only the most recent 50
        const sortedUserDrafts = userDrafts.sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
        const draftsToKeep = sortedUserDrafts.slice(0, 50);
        const draftsToRemove = sortedUserDrafts.slice(50);
        
        // Remove old drafts from the main array
        draftsToRemove.forEach(draftToRemove => {
          const removeIndex = existingDrafts.findIndex(draft => draft.id === draftToRemove.id);
          if (removeIndex !== -1) {
            existingDrafts.splice(removeIndex, 1);
          }
        });
        
        console.log(`Cleaned up ${draftsToRemove.length} old drafts for user ${user.accountId}`);
      }
      
      // Save to storage with retry logic
      let saveAttempts = 0;
      const maxAttempts = 3;
      
      while (saveAttempts < maxAttempts) {
        try {
          await storage.set('timesheetDrafts', existingDrafts);
          console.log(`Successfully saved draft to storage (attempt ${saveAttempts + 1})`);
          break;
        } catch (saveError) {
          saveAttempts++;
          console.error(`Storage save attempt ${saveAttempts} failed:`, saveError);
          
          if (saveAttempts >= maxAttempts) {
            throw new Error(`Failed to save draft after ${maxAttempts} attempts: ${saveError.message}`);
          }
          
          // Wait before retry (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, 1000 * saveAttempts));
        }
      }
      
      return { 
        success: true, 
        timesheetDraft,
        storageInfo: {
          totalDrafts: existingDrafts.length,
          userDrafts: existingDrafts.filter(d => d.userId === user.accountId).length,
          savedAt: nowIso
        }
      };
      
    } catch (storageError) {
      console.error('Critical storage error:', storageError);
      return { 
        success: false, 
        error: `Storage operation failed: ${storageError.message}`,
        timesheetDraft: null
      };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
});

resolver.define('getTimesheetDrafts', async () => {
  try {
    // Get current user
    const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const user = await myselfRes.json();
    
    // Get all timesheet drafts
    const allDrafts = await storage.get('timesheetDrafts') || [];
    
    // Filter drafts for current user
    const userDrafts = allDrafts.filter(draft => {
      // Must be valid draft
      if (!draft || !draft.userId) return false;
      
      // Must belong to current user
      if (draft.userId !== user.accountId) return false;
      
      return true;
    });
    
    // Sort by saved timestamp (newest first)
    const sortedDrafts = userDrafts.sort((a, b) => {
      if (a.savedAt && b.savedAt) {
        return new Date(b.savedAt) - new Date(a.savedAt);
      }
      if (a.savedDate && b.savedDate) {
        return new Date(b.savedDate) - new Date(a.savedDate);
      }
      return parseInt(b.id) - parseInt(a.id);
    });
    
    // Backend visibility: log which draft periods are being returned to the UI
    try {
      console.log('[getTimesheetDrafts] User:', user?.accountId, '-', user?.displayName);
      console.log('[getTimesheetDrafts] Returning drafts count:', sortedDrafts.length);
      if (sortedDrafts.length > 0) {
        const preview = sortedDrafts.slice(0, 10).map(d => ({
          id: d.id,
          periodStart: d.periodStart,
          periodEnd: d.periodEnd,
          savedAt: d.savedAt || d.savedDate,
          timeEntriesCount: d.timeEntries ? Object.keys(d.timeEntries).length : 0,
          inputValuesCount: d.inputValues ? Object.keys(d.inputValues).length : 0,
          status: d.status
        }));
        console.log('[getTimesheetDrafts] Drafts preview (up to 10):', preview);
      }
    } catch (logErr) {
      // Do not fail the resolver due to logging issues
    }
    
    return { success: true, drafts: sortedDrafts };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Timesheet Entry Management Functions
resolver.define('saveTimesheetEntry', async (event) => {
  try {
    const timesheetData = event?.payload?.timesheetData;
    
    if (!timesheetData) {
      return { success: false, error: 'Timesheet data is required.' };
    }
    
    // Get current user
    const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const user = await myselfRes.json();
    
    const now = new Date();
    const nowIso = now.toISOString();
    const dateOnly = nowIso.split('T')[0];
    
    // Create timesheet entry
    const timesheetEntry = {
      id: Date.now().toString(),
      userId: user.accountId,
      userDisplayName: user.displayName,
      periodStart: timesheetData.periodStart,
      periodEnd: timesheetData.periodEnd,
      totalHours: timesheetData.totalHours,
      timeEntries: timesheetData.timeEntries,
      projects: timesheetData.projects,
      issues: timesheetData.issues,
      weekData: timesheetData.weekData,
      status: 'Submitted',
      submittedDate: dateOnly,
      submittedAt: nowIso,
      approvedBy: null,
      approvedAt: null,
      approvedRemark: null,
      rejectedBy: null,
      rejectedAt: null,
      rejectedRemark: null
    };
    
    // Validate and normalize date fields
    if (timesheetEntry.periodStart) {
      try {
        const startDate = new Date(timesheetEntry.periodStart);
        if (!isNaN(startDate.getTime())) {
          timesheetEntry.periodStart = startDate.toISOString();
        }
      } catch (error) {
        // Error parsing periodStart date
      }
    }
    
    if (timesheetEntry.periodEnd) {
      try {
        const endDate = new Date(timesheetEntry.periodEnd);
        if (!isNaN(endDate.getTime())) {
          timesheetEntry.periodEnd = endDate.toISOString();
        }
      } catch (error) {
        // Error parsing periodEnd date
      }
    }
    
    // Get existing timesheet entries
    const existingEntries = await storage.get('timesheetEntries') || [];
    existingEntries.push(timesheetEntry);
    
    // Save to storage
    await storage.set('timesheetEntries', existingEntries);
    
    return { success: true, timesheetEntry };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

resolver.define('getTimesheetEntries', async () => {
  try {
    // Get current user
    const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const user = await myselfRes.json();
    
    // Get all timesheet entries
    const allEntries = await storage.get('timesheetEntries') || [];
    
    // Filter entries for current user AND remove any hard-coded/sample data
    const userEntries = allEntries.filter(entry => {
      // Must be valid entry
      if (!entry || !entry.userId) return false;
      
      // Must belong to current user
      if (entry.userId !== user.accountId) return false;
      
      // Remove entries with hard-coded generic remarks
      if (entry.approvedRemark && (
        entry.approvedRemark.toLowerCase().includes('approved') ||
        entry.approvedRemark.toLowerCase().includes('approved by')
      )) {
        return false;
      }
      
      if (entry.rejectedRemark && (
        entry.rejectedRemark.toLowerCase().includes('rejected') ||
        entry.rejectedRemark.toLowerCase().includes('rejected by')
      )) {
        return false;
      }
      
      // Remove entries with suspicious data patterns (likely test data)
      if (entry.totalHours && entry.totalHours > 100) return false; // Unrealistic hours
      if (entry.userDisplayName && entry.userDisplayName.includes('Test')) return false;
      
      return true;
    });
    
    // Sort by submitted timestamp (newest first), with fallback to ID
    const sortedEntries = userEntries.sort((a, b) => {
      // First try to sort by submittedAt timestamp (more precise)
      if (a.submittedAt && b.submittedAt) {
        return new Date(b.submittedAt) - new Date(a.submittedAt);
      }
      // Fallback to submittedDate
      if (a.submittedDate && b.submittedDate) {
        return new Date(b.submittedDate) - new Date(a.submittedDate);
      }
      // Final fallback to ID (newer entries have higher IDs)
      return parseInt(b.id) - parseInt(a.id);
    });
    
    // Normalize date fields for all entries to ensure consistent format
    const normalizedEntries = sortedEntries.map(entry => {
      const normalizedEntry = { ...entry };
      
      // Normalize periodStart
      if (normalizedEntry.periodStart) {
        try {
          const startDate = new Date(normalizedEntry.periodStart);
          if (!isNaN(startDate.getTime())) {
            normalizedEntry.periodStart = startDate.toISOString();
          }
        } catch (error) {
          // Error normalizing periodStart
        }
      }
      
      // Normalize periodEnd
      if (normalizedEntry.periodEnd) {
        try {
          const endDate = new Date(normalizedEntry.periodEnd);
          if (!isNaN(endDate.getTime())) {
            normalizedEntry.periodEnd = endDate.toISOString();
          }
        } catch (error) {
          // Error normalizing periodEnd
        }
      }
      
      return normalizedEntry;
    });
    
    return { 
      success: true, 
      entries: normalizedEntries 
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

resolver.define('updateTimesheetEntry', async (event) => {
  try {
    const { entryId, updatedData } = event?.payload || {};
    
    if (!entryId) {
      return { success: false, error: 'Entry ID is required.' };
    }
    
    // Get current user
    const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const user = await myselfRes.json();
    
    const now = new Date();
    const nowIso = now.toISOString();
    const dateOnly = nowIso.split('T')[0];
    
    // Get all entries
    const allEntries = await storage.get('timesheetEntries') || [];
    
    // Find and update the specific entry
    const updatedEntries = allEntries.map(entry => {
      if (entry && entry.id === entryId && entry.userId === user.accountId) {
        return {
          ...entry,
          ...updatedData,
          updatedAt: nowIso,
          updatedDate: dateOnly
        };
      }
      return entry;
    });
    
    // Save updated entries
    await storage.set('timesheetEntries', updatedEntries);
    
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Function to clear all hard-coded/sample data
resolver.define('clearSampleData', async () => {
  try {
    // Get current user
    const myselfRes = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const user = await myselfRes.json();
    
    // Get all entries
    const allEntries = await storage.get('timesheetEntries') || [];
    
    // Keep only real user submissions (remove all hard-coded/sample data)
    const realEntries = allEntries.filter(entry => {
      if (!entry || !entry.userId) return false;
      
      // Remove entries with hard-coded generic remarks
      if (entry.approvedRemark && (
        entry.approvedRemark.toLowerCase().includes('approved') ||
        entry.approvedRemark.toLowerCase().includes('approved by')
      )) {
        return false;
      }
      
      if (entry.rejectedRemark && (
        entry.rejectedRemark.toLowerCase().includes('rejected') ||
        entry.rejectedRemark.toLowerCase().includes('rejected by')
      )) {
        return false;
      }
      
      // Remove entries with suspicious data patterns
      if (entry.totalHours && entry.totalHours > 100) return false;
      if (entry.userDisplayName && entry.userDisplayName.includes('Test')) return false;
      
      return true;
    });
    
    // Save cleaned data
    await storage.set('timesheetEntries', realEntries);
    
    return { 
      success: true, 
      message: 'Sample data cleared successfully',
      remainingEntries: realEntries.length
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

export const handler = resolver.getDefinitions();