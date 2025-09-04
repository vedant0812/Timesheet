import React, { useState, useEffect, useRef, useMemo } from 'react';
import styled from 'styled-components';
import { invoke } from '@forge/bridge';
import TimesheetHeader from '../components/TimesheetHeader';
import SearchBar from '../components/SearchBar';
import WeeklyTimesheet from '../components/WeeklyTimesheet';
import MyTimesheet from '../components/MyTimesheet';

const AppContainer = styled.div`
  min-height: 100vh;
  background-color: #f4f5f7;
  width: 100%;
  overflow-x: auto;
  display: flex;
  flex-direction: column;
`;

const HeaderSection = styled.div`
  background: white;
  border-bottom: 1px solid #e1e5e9;
  width: 100%;
  z-index: 100;
`;

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  box-sizing: border-box;
  flex: 1;
  min-height: 0;
`;



const CenterPanel = styled.div`
  flex: 1;
  min-width: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
`;



function TimesheetPage() {
  const [currentUser, setCurrentUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [allIssues, setAllIssues] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const weeklyTimesheetRef = useRef(null);
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [weekData, setWeekData] = useState({
    MON: 8,
    TUE: 8,
    WED: 8,
    THU: 8,
    FRI: 8,
    SAT: 0,
    SUN: 0
  });
  const [activeTab, setActiveTab] = useState('timesheet-entry');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isWeekChanging, setIsWeekChanging] = useState(false);
  const [weekChangeError, setWeekChangeError] = useState(null);
  const [refreshError, setRefreshError] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [pendingDraftData, setPendingDraftData] = useState(null);
  const weekChangeTimeoutRef = useRef(null);
  const holidayFetchTimeoutRef = useRef(null);
  const [weekPeriod, setWeekPeriod] = useState(() => {
    // Get current week (Monday to Sunday)
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // 0 = Sunday, 1 = Monday
    const monday = new Date(today);
    monday.setDate(today.getDate() - daysToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    return {
      start: monday,
      end: sunday
    };
  });

  // Transform Jira API data into the shapes used by UI components
  const transformIssues = (jiraIssues = []) => {
    return jiraIssues.map((issue) => ({
      id: issue.id,
      key: issue.key,
      summary: issue.fields?.summary || '-',
      description: issue.fields?.description || '',
      projectKey: issue.fields?.project?.key || '',
      projectName: issue.fields?.project?.name || '',
      status: issue.fields?.status?.name || '-',
      priority: issue.fields?.priority?.name || '-',
      assignee: issue.fields?.assignee?.displayName || '-',
      reporter: issue.fields?.reporter?.displayName || '-',
      startDate: issue.fields?.created?.split('T')[0] || '',
      endDate: issue.fields?.duedate || ''
    }));
  };

  const buildProjectsFromIssues = (issuesList = []) => {
    const map = new Map();
    issuesList.forEach((issue) => {
      if (!issue.projectKey) return;
      if (!map.has(issue.projectKey)) {
        map.set(issue.projectKey, {
          id: issue.projectKey, // fallback id as key
          key: issue.projectKey,
          name: issue.projectName || issue.projectKey,
          description: '',
          avatarUrl: ''
        });
      }
    });
    return Array.from(map.values());
  };

  // Cleanup all timeout refs on unmount
  useEffect(() => {
    return () => {
      [weekChangeTimeoutRef, holidayFetchTimeoutRef].forEach(ref => {
        if (ref.current) {
          clearTimeout(ref.current);
          ref.current = null;
        }
      });
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setFetchError('');

        const result = await invoke('getUserData');

        // Current user
        if (result?.user) {
          setCurrentUser({
            id: result.user.accountId,
            name: result.user.displayName,
            email: '',
            avatarUrl: ''
          });
        }

        // Issues -> transform
        const transformed = transformIssues(result?.issues || []);
        setAllIssues(transformed);
        setIssues(transformed);

        // Projects -> prefer building from issues to ensure key alignment
        const projectsDerived = buildProjectsFromIssues(transformed);
        setProjects(projectsDerived);

        // Enhanced Holiday Integration
        try {
          console.log('=== ENHANCED HOLIDAY INTEGRATION ===');
          
          // Initialize countries if needed
          console.log('Initializing countries...');
          const countriesResult = await invoke('initializeCountries');
          console.log('Countries initialization result:', countriesResult);
          
          // Get holidays for calendar display
          const calendarHolidaysResult = await invoke('getHolidaysForCalendar');
          console.log('Calendar holidays result:', calendarHolidaysResult);
          
          // Get holidays for timesheet display
          const timesheetHolidaysResult = await invoke('getHolidaysForTimesheet', {
            payload: {
              weekStart: weekPeriod.start.toISOString(),
              weekEnd: weekPeriod.end.toISOString()
            }
          });
          console.log('Timesheet holidays result:', timesheetHolidaysResult);
          
          // Get holiday status legends
          const legendsResult = await invoke('getHolidayStatusLegends');
          console.log('Holiday legends result:', legendsResult);
          
          // Get comprehensive holiday summary
          const summaryResult = await invoke('getHolidaySummary');
          console.log('Holiday summary result:', summaryResult);
          
          if (calendarHolidaysResult?.success) {
            console.log('Calendar holidays loaded successfully:', {
              totalHolidays: calendarHolidaysResult.summary.totalHolidays,
              userCountry: calendarHolidaysResult.summary.userCountry,
              userCountryName: calendarHolidaysResult.summary.userCountryName
            });
          }
          
          if (timesheetHolidaysResult?.success) {
            console.log('Timesheet holidays loaded successfully:', {
              weekHolidaysCount: timesheetHolidaysResult.summary.weekHolidaysCount,
              totalUserHolidays: timesheetHolidaysResult.summary.totalUserHolidays,
              userCountry: timesheetHolidaysResult.summary.userCountry
            });
          }
          
          console.log('=== END ENHANCED HOLIDAY INTEGRATION ===');
        } catch (holidayError) {
          console.error('Error in enhanced holiday integration:', holidayError);
        }
      } catch (e) {
        setFetchError(e?.message || 'Failed to load Jira data');
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Load saved drafts when component mounts or week changes
  useEffect(() => {
    const loadSavedDraft = async () => {
      try {
        console.log('Loading saved draft for week:', weekPeriod.start.toISOString().split('T')[0]);
        
        // First, try to load from sessionStorage for immediate recovery
        const sessionKey = `draft_backup_${weekPeriod.start.toISOString().split('T')[0]}`;
        const sessionData = sessionStorage.getItem(sessionKey);
        
        if (sessionData) {
          try {
            const parsedData = JSON.parse(sessionData);
            console.log('Found session data:', parsedData);
            
            // Validate session data
            if (parsedData && parsedData.periodStart && parsedData.periodEnd) {
              // Check if the session data is for the current week
              const sessionStart = new Date(parsedData.periodStart);
              const sessionEnd = new Date(parsedData.periodEnd);
              const currentStart = new Date(weekPeriod.start);
              const currentEnd = new Date(weekPeriod.end);
              
              if (sessionStart.getTime() === currentStart.getTime() && 
                  sessionEnd.getTime() === currentEnd.getTime()) {
                console.log('Session data matches current week, restoring...');
                
                // Use a longer delay for page refresh to ensure component is fully mounted
                setTimeout(() => {
                  restoreDraftData(parsedData);
                }, 500);
                
                return; // Exit early if session data is valid
              }
            }
          } catch (error) {
            console.warn('Error parsing session data:', error);
            sessionStorage.removeItem(sessionKey); // Clean up invalid data
          }
        }
        
        // If no valid session data, try to load from backend
        console.log('Attempting to load draft from backend...');
        const result = await invoke('getTimesheetDrafts');
        
        if (result?.success && result.drafts) {
          // Find draft for current week
          const currentWeekStart = weekPeriod.start.toISOString().split('T')[0];
          const currentWeekEnd = weekPeriod.end.toISOString().split('T')[0];
          
          const matchingDraft = result.drafts.find(draft => {
            if (!draft.periodStart || !draft.periodEnd) return false;
            
            const draftStart = new Date(draft.periodStart).toISOString().split('T')[0];
            const draftEnd = new Date(draft.periodEnd).toISOString().split('T')[0];
            
            return draftStart === currentWeekStart && draftEnd === currentWeekEnd;
          });
          
          if (matchingDraft) {
            console.log('Found matching draft from backend:', matchingDraft);
            
            // Use a longer delay for page refresh to ensure component is fully mounted
            setTimeout(() => {
              restoreDraftData(matchingDraft);
            }, 500);
            
            // Also save to sessionStorage for immediate access
            sessionStorage.setItem(sessionKey, JSON.stringify(matchingDraft));
          } else {
            console.log('No matching draft found for current week');
          }
        } else {
          console.log('No drafts found or error loading drafts:', result);
        }
      } catch (error) {
        console.error('Error loading saved draft:', error);
        // Don't show error to user for draft loading failures
      }
    };
    
    // Only load drafts when we have a current user and week period
    if (currentUser && weekPeriod.start && weekPeriod.end) {
      loadSavedDraft();
    }
  }, [currentUser, weekPeriod.start, weekPeriod.end]);

  // Handle pending draft data when WeeklyTimesheet component is ready
  useEffect(() => {
    if (pendingDraftData && weeklyTimesheetRef.current) {
      console.log('WeeklyTimesheet component ready, processing pending draft data...');
      weeklyTimesheetRef.current.loadWeekData(pendingDraftData);
      setPendingDraftData(null); // Clear pending data
    }
  }, [pendingDraftData, weeklyTimesheetRef.current]);

  // Listen for WeeklyTimesheet component events
  useEffect(() => {
    const handleWeeklyTimesheetReady = (event) => {
      console.log('WeeklyTimesheet ready event received:', event.detail);
      
      // If we have pending data, try to load it now
      if (pendingDraftData && weeklyTimesheetRef.current) {
        console.log('Processing pending data after component ready event...');
        weeklyTimesheetRef.current.loadWeekData(pendingDraftData);
        setPendingDraftData(null);
      }
    };

    const handleTimesheetDataLoaded = (event) => {
      console.log('Timesheet data loaded event received:', event.detail);
      if (event.detail.success) {
        console.log('Data loading completed successfully');
      }
    };

    const handleTimesheetDataChanged = (event) => {
      console.log('Timesheet data changed event received:', event.detail);
      
      // Update weekData with new calculations
      if (event.detail.overallEfforts !== undefined) {
        // Calculate new week data based on time entries
        const newWeekData = { ...weekData };
        const weekStart = weekPeriod.start;
        
        // Calculate totals for each day of the week
        for (let i = 0; i < 7; i++) {
          const currentDate = new Date(weekStart);
          currentDate.setDate(weekStart.getDate() + i);
          const dateString = currentDate.toISOString().split('T')[0];
          
          let dayTotal = 0;
          Object.entries(event.detail.timeEntries).forEach(([key, hours]) => {
            if (key.includes(dateString)) {
              dayTotal += parseFloat(hours) || 0;
            }
          });
          
          // Map to day abbreviation
          const dayAbbr = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'][i];
          if (dayAbbr) {
            newWeekData[dayAbbr] = dayTotal;
          }
        }
        
        // Only update if there are actual changes
        if (JSON.stringify(newWeekData) !== JSON.stringify(weekData)) {
          setWeekData(newWeekData);
          console.log('Week data updated from timesheet changes:', newWeekData);
        }
      }
    };

    window.addEventListener('weeklyTimesheetReady', handleWeeklyTimesheetReady);
    window.addEventListener('timesheetDataLoaded', handleTimesheetDataLoaded);
    window.addEventListener('timesheetDataChanged', handleTimesheetDataChanged);
    
    return () => {
      window.removeEventListener('weeklyTimesheetReady', handleWeeklyTimesheetReady);
      window.removeEventListener('timesheetDataLoaded', handleTimesheetDataLoaded);
      window.removeEventListener('timesheetDataChanged', handleTimesheetDataChanged);
    };
  }, [pendingDraftData, weekData, weekPeriod.start]);

  // Force data loading function - can be called from anywhere
  const forceLoadDraftData = (draftData) => {
    if (!draftData) return;
    
    console.log('Force loading draft data:', draftData);
    
    // Try immediate load
    if (weeklyTimesheetRef.current) {
      weeklyTimesheetRef.current.loadWeekData(draftData);
      return;
    }
    
    // Store for later processing
    setPendingDraftData(draftData);
    
    // Try multiple times with increasing delays
    const attempts = [100, 500, 1000, 2000, 5000];
    
    attempts.forEach((delay, index) => {
      setTimeout(() => {
        if (weeklyTimesheetRef.current && draftData) {
          console.log(`Force load attempt ${index + 1} successful after ${delay}ms`);
          weeklyTimesheetRef.current.loadWeekData(draftData);
          setPendingDraftData(null);
        } else if (index === attempts.length - 1) {
          console.error('All force load attempts failed');
        }
      }, delay);
    });
  };

  // Global function for debugging and manual data loading
  useEffect(() => {
    // Expose function globally for debugging
    window.forceLoadTimesheetData = (draftData) => {
      console.log('Global force load called with:', draftData);
      forceLoadDraftData(draftData);
    };
    
    // Expose function to check component state
    window.checkTimesheetState = () => {
      return {
        hasRef: !!weeklyTimesheetRef.current,
        pendingData: pendingDraftData,
        currentUser: currentUser,
        weekPeriod: weekPeriod
      };
    };
    
    return () => {
      delete window.forceLoadTimesheetData;
      delete window.checkTimesheetState;
    };
  }, [pendingDraftData, currentUser, weekPeriod]);

  // Function to restore draft data
  const restoreDraftData = (draftData) => {
    try {
      console.log('Restoring draft data:', draftData);
      
      // Restore week data
      if (draftData.weekData && typeof draftData.weekData === 'object') {
        const validatedWeekData = {};
        Object.entries(draftData.weekData).forEach(([day, hours]) => {
          const parsedHours = parseFloat(hours);
          if (!isNaN(parsedHours) && parsedHours >= 0) {
            validatedWeekData[day] = parsedHours;
          }
        });
        
        if (Object.keys(validatedWeekData).length > 0) {
          setWeekData(validatedWeekData);
          console.log('Week data restored:', validatedWeekData);
        }
      }
      
      // Restore selected issues
      if (draftData.selectedIssues && Array.isArray(draftData.selectedIssues)) {
        setSelectedIssues([...draftData.selectedIssues]);
        console.log('Selected issues restored:', draftData.selectedIssues);
      }
      
      // Restore selected project
      if (draftData.selectedProject && draftData.selectedProject.key) {
        setSelectedProject(draftData.selectedProject);
        console.log('Selected project restored:', draftData.selectedProject);
      }
      
      // Use the force loading approach for more reliable data restoration
      forceLoadDraftData(draftData);
      
      console.log('Draft data restoration completed successfully');
      
    } catch (error) {
      console.error('Error restoring draft data:', error);
    }
  };

  // Load data for a specific week period
  const loadDataForWeek = async (startDate, endDate) => {
    try {
      console.log('📅 Loading data for week:', startDate.toISOString().split('T')[0], 'to', endDate.toISOString().split('T')[0]);
      
      // Store the target week period for validation
      const targetWeekPeriod = { start: startDate, end: endDate };
      
      // Load holidays for the new week
      try {
        const timesheetHolidaysResult = await invoke('getHolidaysForTimesheet', {
          payload: {
            weekStart: startDate.toISOString(),
            weekEnd: endDate.toISOString()
          }
        });
        
        if (timesheetHolidaysResult?.success) {
          console.log('🎉 Holidays loaded for new week:', timesheetHolidaysResult.summary);
        }
      } catch (holidayError) {
        console.warn('⚠️ Failed to load holidays for new week:', holidayError);
      }
      
      // Load any saved data for this week
      console.log('📂 Loading saved draft for new week...');
      // Pass the target week period to ensure we only load data for the correct week
      await loadSavedDraftForWeek(targetWeekPeriod);
      
      console.log('✅ Week data loaded successfully');
    } catch (error) {
      console.error('❌ Error loading week data:', error);
      throw error;
    }
  };

  // Handle week change with proper cleanup and data preservation
  const handleWeekChange = async (newWeekPeriod) => {
    console.log('🔍 handleWeekChange called with:', newWeekPeriod);
    console.log('🔍 Current isWeekChanging state:', isWeekChanging);
    console.log('🔍 newWeekPeriod.start type:', typeof newWeekPeriod.start);
    console.log('🔍 newWeekPeriod.start:', newWeekPeriod.start);
    console.log('🔍 newWeekPeriod.end type:', typeof newWeekPeriod.end);
    console.log('🔍 newWeekPeriod.end:', newWeekPeriod.end);
    
    if (isWeekChanging) {
      console.log('❌ Week change already in progress, skipping...');
      return;
    }

    setIsWeekChanging(true);
    console.log('🚀 Week change started to:', newWeekPeriod);

    try {
      // Clear any existing timeouts
      if (weekChangeTimeoutRef.current) {
        clearTimeout(weekChangeTimeoutRef.current);
        weekChangeTimeoutRef.current = null;
      }

      // Set a timeout for the week change operation
      weekChangeTimeoutRef.current = setTimeout(async () => {
        try {
          console.log('⏰ Week change timeout executing...');
          
          // Step 1: Clear current data
          console.log('🧹 Clearing current data...');
          setWeekData({});
          setSelectedIssues([]);
          setSelectedProject(null);
          setWeekChangeError(null);
          setIsLocked(false);

          // Step 2: Update week period
          console.log('📅 Updating week period to:', newWeekPeriod.start.toISOString().split('T')[0], 'to', newWeekPeriod.end.toISOString().split('T')[0]);
          console.log('📅 Before setWeekPeriod - newWeekPeriod.start:', newWeekPeriod.start);
          console.log('📅 Before setWeekPeriod - newWeekPeriod.end:', newWeekPeriod.end);
          setWeekPeriod(newWeekPeriod);
          console.log('✅ TimesheetPage: setWeekPeriod called with new dates');

          // Step 3: Clear WeeklyTimesheet component data
          if (weeklyTimesheetRef.current) {
            console.log('🧹 Clearing WeeklyTimesheet data...');
            weeklyTimesheetRef.current.clearWeekData();
          }
          
          // Step 3.5: Clear all week-specific localStorage data
          console.log('🧹 Clearing week-specific localStorage data...');
          try {
            // Clear any cached data for the old week
            const oldWeekStart = weekPeriod.start.toISOString().split('T')[0];
            const oldWeekEnd = weekPeriod.end.toISOString().split('T')[0];
            
            // Clear week data
            localStorage.removeItem(`weekData_${oldWeekStart}`);
            localStorage.removeItem(`selections_${oldWeekStart}`);
            localStorage.removeItem(`weeklyTimesheet_${oldWeekStart}`);
            
            // Clear session storage for old week
            sessionStorage.removeItem(`draft_backup_${oldWeekStart}`);
            
            console.log('✅ Cleared localStorage data for old week:', oldWeekStart);
          } catch (error) {
            console.warn('⚠️ Error clearing localStorage data:', error);
          }

          // Step 4: Load data for new week
          console.log('📊 Loading data for new week...');
          // Use the new week period directly instead of the state variable
          await loadDataForWeek(newWeekPeriod.start, newWeekPeriod.end);
          
          console.log('✅ Week change completed successfully');
        } catch (error) {
          console.error('❌ Error during week change:', error);
          setWeekChangeError('Failed to load data for the new week');
        } finally {
          console.log('🏁 Setting isWeekChanging to false');
          setIsWeekChanging(false);
        }
      }, 100);
    } catch (error) {
      console.error('Error in handleWeekChange:', error);
      setIsWeekChanging(false);
    }
  };

  const handleTimeEntry = (day, hours) => {
    setWeekData(prev => ({
      ...prev,
      [day]: hours
    }));
  };

  const handleQuickEntry = (hours) => {
    // Apply quick entry only to weekdays that don't already have time entries
    const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
    const newWeekData = { ...weekData };
    weekdays.forEach(day => {
      // Only fill if the day is empty (0 or undefined) or if it's the default 8 hours
      const currentHours = parseFloat(newWeekData[day]) || 0;
      if (currentHours === 0 || currentHours === 8) {
        newWeekData[day] = hours;
      }
      // If the day already has a custom entry (not 0 or 8), preserve it
    });
    setWeekData(newWeekData);
  };

  const handleSearchSelect = (item, type) => {
    console.log('handleSearchSelect called:', { item, type });
    
    if (type === 'project') {
      console.log('Setting selected project:', item);
      setSelectedProject(item);
      // Filter issues for the selected project
      const filteredIssues = allIssues.filter(issue => issue.projectKey === item.key);
      console.log('Filtered issues for project:', filteredIssues);
      setIssues(filteredIssues);
      setSelectedIssues([]); // Reset selected issues when project changes
    } else if (type === 'issue') {
      console.log('Setting selected issue:', item);
      setSelectedIssues([item]); // For search selection, just select one
      // Set the project for the selected issue
      const project = projects.find(p => p.key === item.projectKey);
      if (project) {
        console.log('Setting project for issue:', project);
        setSelectedProject(project);
      }
    }
    
    console.log('State after search select:', {
      selectedProject: item.type === 'project' ? item : null,
      selectedIssues: item.type === 'issue' ? [item] : [],
      issues: item.type === 'project' ? allIssues.filter(issue => issue.projectKey === item.key) : allIssues
    });
  };

  const handleProjectSelect = (project) => {
    setSelectedProject(project);
    // Filter issues for the selected project
    const filteredIssues = allIssues.filter(issue => issue.projectKey === project.key);
    setIssues(filteredIssues);
    setSelectedIssues([]); // Reset selected issues when project changes
  };

  const handleIssueSelect = (issue) => {
    setSelectedIssues(prev => {
      const isSelected = prev.find(selected => selected.id === issue.id);
      if (isSelected) {
        // Remove from selection
        return prev.filter(selected => selected.id !== issue.id);
      } else {
        // Add to selection
        return [...prev, issue];
      }
    });
  };

  const handleClearFilters = () => {
    setSelectedProject(null);
    setIssues(allIssues); // Reset to show all issues
  };

  const handleClearTaskSelections = () => {
    setSelectedIssues([]);
  };

  const handleSaveTimesheet = async () => {
    try {
      setIsSaving(true);
      
      // Get time entries and input values from WeeklyTimesheet component
      const timeEntries = weeklyTimesheetRef.current?.getTimeEntries() || {};
      const inputValues = weeklyTimesheetRef.current?.getInputValues() || {};
      
      // Calculate total hours for the week (prefer detailed entries if available)
      let detailedTotal = 0;
      if (weeklyTimesheetRef.current) {
        const timeEntries = weeklyTimesheetRef.current.getTimeEntries();
        detailedTotal = Object.values(timeEntries).reduce((total, hours) => total + (parseFloat(hours) || 0), 0);
      }
      const totalHours = Math.max(weekTotal, detailedTotal);
      
      // Check if user has entered time for the week
      if (totalHours === 0) {
        if (window.showNotification) {
          window.showNotification({
            type: 'warning',
            title: 'No Time Entries',
            message: 'Please enter time entries before saving your timesheet.',
            duration: 5000
          });
        }
        return;
      }
      
      // Create a comprehensive snapshot of the current state for permanent storage
      const timesheetData = {
        id: Date.now().toString(), // Generate unique ID
        periodStart: weekPeriod.start.toISOString(),
        periodEnd: weekPeriod.end.toISOString(),
        totalHours: totalHours,
        weekData: { ...weekData }, // Deep copy to preserve exact state
        timeEntries: { ...timeEntries }, // Deep copy time entries
        inputValues: { ...inputValues }, // Deep copy input values
        selectedIssues: [...selectedIssues], // Deep copy selected issues
        selectedProject: selectedProject ? { ...selectedProject } : null, // Deep copy selected project
        savedDate: new Date().toISOString(),
        status: 'Saved', // Changed from 'Draft' to 'Saved' for permanent storage
        userDisplayName: currentUser?.name || 'Current User',
        isPermanent: true, // Mark as permanent save
        // Add metadata for better tracking
        savedAt: new Date().toISOString(),
        weekPeriod: {
          start: weekPeriod.start.toISOString(),
          end: weekPeriod.end.toISOString()
        },
        // Add comprehensive metadata
        metadata: {
          version: '2.0',
          savedAt: new Date().toISOString(),
          savedBy: currentUser?.id || 'unknown',
          userDisplayName: currentUser?.name || 'Current User',
          weekPeriod: {
            start: weekPeriod.start.toISOString(),
            end: weekPeriod.end.toISOString()
          },
          dataIntegrity: {
            timeEntriesCount: Object.keys(timeEntries).length,
            inputValuesCount: Object.keys(inputValues).length,
            selectedIssuesCount: selectedIssues.length,
            hasSelectedProject: !!selectedProject,
            weekDataKeys: Object.keys(weekData)
          },
          manualSave: true,
          saveTimestamp: new Date().toISOString()
        }
      };

      // Show immediate feedback to user
      if (window.showNotification) {
        window.showNotification({
          type: 'info',
          title: 'Saving Timesheet...',
          message: 'Please wait while your timesheet is being saved.',
          duration: 3000
        });
      }

      // Use setTimeout to make all operations non-blocking
      setTimeout(async () => {
        try {
          // Save to sessionStorage for immediate recovery
          const sessionKey = `draft_backup_${weekPeriod.start.toISOString().split('T')[0]}`;
          sessionStorage.setItem(sessionKey, JSON.stringify(timesheetData));
          console.log('Manual save: Data saved to sessionStorage:', sessionKey);

          // Save to localStorage as permanent entry (not draft)
          try {
            const existingEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
            console.log('Existing entries before save:', existingEntries.length);
            
            const existingIndex = existingEntries.findIndex(entry => 
              entry.periodStart === timesheetData.periodStart && 
              entry.periodEnd === timesheetData.periodEnd &&
              entry.status === 'Saved'
            );
            
            console.log('Found existing entry at index:', existingIndex);
            
            if (existingIndex >= 0) {
              existingEntries[existingIndex] = timesheetData;
              console.log('Updated existing entry at index:', existingIndex);
            } else {
              existingEntries.unshift(timesheetData);
              console.log('Added new entry to beginning of array');
            }
            
            localStorage.setItem('timesheetEntries', JSON.stringify(existingEntries));
            console.log('Manual save: Data saved permanently to localStorage. Total entries:', existingEntries.length);
            
          } catch (localStorageError) {
            console.error('Failed to save to localStorage:', localStorageError);
          }

          // Also save as draft for backup
          try {
            const existingDrafts = JSON.parse(localStorage.getItem('timesheetDrafts') || '[]');
            const existingIndex = existingDrafts.findIndex(draft => 
              draft.periodStart === timesheetData.periodStart && 
              draft.periodEnd === timesheetData.periodEnd
            );
            
            if (existingIndex >= 0) {
              existingDrafts[existingIndex] = timesheetData;
            } else {
              existingDrafts.unshift(timesheetData);
            }
            
            localStorage.setItem('timesheetDrafts', JSON.stringify(existingDrafts));
            console.log('Manual save: Draft backup saved to localStorage');
          } catch (draftError) {
            console.warn('Failed to save draft backup:', draftError);
          }

          // Try backend save but don't fail if it doesn't work
          try {
            // Add timeout to prevent hanging
            const backendPromise = invoke('saveTimesheetDraft', {
              timesheetData: timesheetData
            });
            const timeoutPromise = new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Backend timeout')), 5000)
            );
            
            const result = await Promise.race([backendPromise, timeoutPromise]);
            
            if (result?.success) {
              console.log('Backend save successful:', result);
            } else {
              console.log('Backend save failed, but continuing with localStorage save');
            }
          } catch (backendError) {
            console.log('Backend save error, but continuing with localStorage save:', backendError);
          }

          // Always show success for localStorage save
          console.log('Manual save successful (localStorage)');
          
          // Success notification is handled via the 'saveSuccess' event listener to avoid duplicates
          
          // Dispatch success event
          window.dispatchEvent(new CustomEvent('saveSuccess', { 
            detail: { 
              message: 'Timesheet saved to local storage!',
              timestamp: new Date().toLocaleTimeString(),
              data: {
                totalHours: totalHours,
                timeEntriesCount: Object.keys(timeEntries).length,
                selectedIssuesCount: selectedIssues.length
              }
            } 
          }));
          
          // Force refresh of MyTimesheet data (asynchronously)
          setTimeout(() => {
            window.dispatchEvent(new CustomEvent('refreshMyTimesheet'));
          }, 100);
          
          // Also save to sessionStorage for immediate recovery
          const savedSessionKey = `saved_timesheet_${weekPeriod.start.toISOString().split('T')[0]}`;
          sessionStorage.setItem(savedSessionKey, JSON.stringify(timesheetData));
          console.log('Saved timesheet also stored in sessionStorage for immediate recovery');
          
        } catch (error) {
          console.error('Error in async save operations:', error);
          
          // Show error notification
          if (window.showNotification) {
            window.showNotification({
              type: 'error',
              title: 'Save Error',
              message: 'Error saving timesheet: ' + error.message,
              duration: 6000
            });
          }
        }
      }, 0); // Use 0 delay to make it non-blocking but immediate
      
    } catch (error) {
      console.error('Error saving timesheet:', error);
      
      // Show error notification
      if (window.showNotification) {
        window.showNotification({
          type: 'error',
          title: 'Save Error',
          message: 'Error saving timesheet: ' + error.message,
          duration: 6000
        });
      }
    } finally {
      // Reset saving state immediately to prevent UI blocking
      setIsSaving(false);
    }
  };

  // Perform submit operations in chunks to prevent UI blocking
  const performChunkedSubmit = async (timesheetData, totalHours) => {
    try {
      // Step 1: Try backend submission first
      await new Promise(resolve => {
        setTimeout(async () => {
      try {
        const result = await invoke('saveTimesheetEntry', {
          timesheetData: timesheetData
        });
        
        if (result && result.success) {
              console.log('✅ Backend submission completed');
            } else {
              throw new Error(result?.error || 'Failed to save timesheet');
            }
          } catch (error) {
            console.log('⚠️ Backend submission failed, using fallback:', error.message);
          }
          resolve();
        }, 0);
      });

      // Step 2: Store submitted timesheet permanently
      await new Promise(resolve => {
        setTimeout(() => {
        try {
          const existingEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
          const newEntry = {
            ...timesheetData,
            id: Date.now().toString(),
            submittedAt: new Date().toISOString(),
            status: 'Submitted',
            isPermanent: true
          };
          existingEntries.unshift(newEntry); // Add to beginning
          localStorage.setItem('timesheetEntries', JSON.stringify(existingEntries));
            console.log('✅ LocalStorage submission completed');
        } catch (storageError) {
            console.warn('❌ Failed to store in localStorage:', storageError);
        }
          resolve();
        }, 50);
      });
        
      // Step 3: Skip form reset so hours remain visible and can be locked

      // Step 4: Clear draft from sessionStorage and localStorage
      await new Promise(resolve => {
        setTimeout(() => {
          try {
        const sessionKey = `draft_backup_${weekPeriod.start.toISOString().split('T')[0]}`;
        sessionStorage.removeItem(sessionKey);
        
          const existingDrafts = JSON.parse(localStorage.getItem('timesheetDrafts') || '[]');
          const filteredDrafts = existingDrafts.filter(draft => 
            draft.periodStart !== weekPeriod.start.toISOString() || 
            draft.periodEnd !== weekPeriod.end.toISOString()
          );
          localStorage.setItem('timesheetDrafts', JSON.stringify(filteredDrafts));
            
            console.log('✅ Draft cleanup completed');
        } catch (draftError) {
            console.warn('❌ Failed to clear draft:', draftError);
          }
          resolve();
        }, 150);
      });

      // Step 5: Show success notification
        if (window.showNotification) {
          window.showNotification({
            type: 'success',
            title: 'Timesheet Submitted Successfully! 🎉',
            message: `Week: ${formatDate(weekPeriod.start)} - ${formatDate(weekPeriod.end)}\nTotal Hours: ${totalHours}\nTasks: ${selectedIssues.length}`,
            duration: 6000
          });
        }
        
      // Step 6: Force refresh of MyTimesheet data
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('refreshMyTimesheet'));
      }, 100);

    } catch (error) {
      console.error('Error in performChunkedSubmit:', error);
      throw error;
    }
  };

  const handleSubmitTimesheet = async () => {
    try {
      setIsSubmitting(true);
      
      // Check if user has selected issues and entered time
      if (selectedIssues.length === 0) {
        if (window.showNotification) {
          window.showNotification({
            type: 'error',
            title: 'No Tasks Selected',
            message: 'Please select at least one task before submitting your timesheet.',
            duration: 5000
          });
        }
        return;
      }

      // Check if user has entered time for the week
      const hasTimeEntries = Object.values(weekData).some(hours => hours > 0);
      if (!hasTimeEntries) {
        if (window.showNotification) {
          window.showNotification({
            type: 'error',
            title: 'No Time Entries',
            message: 'Please enter time entries for the week before submitting your timesheet.',
            duration: 5000
          });
        }
        return;
      }

      // Calculate total hours for the week
      let detailedTotal = 0;
      if (weeklyTimesheetRef.current) {
        const timeEntries = weeklyTimesheetRef.current.getTimeEntries();
        detailedTotal = Object.values(timeEntries).reduce((total, hours) => total + (parseFloat(hours) || 0), 0);
      }
      const totalHours = Math.max(weekTotal, detailedTotal);
      if (totalHours === 0) {
        if (window.showNotification) {
          window.showNotification({
            type: 'error',
            title: 'No Time Entries',
            message: 'Please enter time entries before submitting your timesheet.',
            duration: 5000
          });
        }
        return;
      }

      // Prepare timesheet data for submission (preserve detailed entries for lock view)
      const timesheetData = {
        id: Date.now().toString(), // Generate unique ID
        periodStart: weekPeriod.start.toISOString(),
        periodEnd: weekPeriod.end.toISOString(),
        totalHours: totalHours,
        weekData: weekData,
        timeEntries: weeklyTimesheetRef.current?.getTimeEntries() || {},
        inputValues: weeklyTimesheetRef.current?.getInputValues() || {},
        selectedIssues: selectedIssues,
        selectedProject: selectedProject,
        submittedDate: new Date().toISOString(),
        status: 'Submitted',
        userDisplayName: currentUser?.name || 'Current User',
        approvedBy: null,
        rejectedBy: null,
        approvedRemark: null,
        rejectedRemark: null
      };

      // Perform chunked submission
      await performChunkedSubmit(timesheetData, totalHours);
      // Lock entries after successful submission
      setIsLocked(true);

    } catch (error) {
      console.error('Error submitting timesheet:', error);
      if (window.showNotification) {
        window.showNotification({
          type: 'error',
          title: 'Submission Failed',
          message: 'Error submitting timesheet: ' + error.message,
          duration: 8000
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Enhanced draft loading function with strict state restoration
  const loadSavedDraft = async () => {
    return loadSavedDraftForWeek(weekPeriod);
  };

  // Enhanced draft loading function for a specific week period
  const loadSavedDraftForWeek = async (targetWeekPeriod) => {
    try {
      console.log('Loading saved draft for week:', targetWeekPeriod);
      
      // First try to get from sessionStorage for immediate recovery
      const sessionKey = `draft_backup_${targetWeekPeriod.start.toISOString().split('T')[0]}`;
      const sessionDraft = sessionStorage.getItem(sessionKey);
      
      if (sessionDraft) {
        try {
          const parsedSessionDraft = JSON.parse(sessionDraft);
          console.log('Found session draft:', parsedSessionDraft);
          
          // Validate draft data integrity
          if (validateDraftData(parsedSessionDraft)) {
            // Double-check that the draft is for the exact week period
                      const draftStart = new Date(parsedSessionDraft.periodStart);
          const draftEnd = new Date(parsedSessionDraft.periodEnd);
          const currentStart = new Date(targetWeekPeriod.start);
          const currentEnd = new Date(targetWeekPeriod.end);
            
            if (draftStart.getTime() === currentStart.getTime() && 
                draftEnd.getTime() === currentEnd.getTime()) {
              console.log('✅ Found session draft for exact week period:', parsedSessionDraft);
              // Restore the complete state from session storage
              restoreDraftState(parsedSessionDraft);
              return true; // Indicate success
            } else {
              console.log('⚠️ Found session draft but week period mismatch:', {
                draft: { start: draftStart.toISOString().split('T')[0], end: draftEnd.toISOString().split('T')[0] },
                current: { start: currentStart.toISOString().split('T')[0], end: currentEnd.toISOString().split('T')[0] }
              });
              // Remove the mismatched draft
              sessionStorage.removeItem(sessionKey);
            }
          } else {
            console.warn('Session draft data validation failed, removing corrupted data');
            sessionStorage.removeItem(sessionKey);
          }
        } catch (sessionError) {
          console.error('Error parsing session draft:', sessionError);
          sessionStorage.removeItem(sessionKey);
        }
      }
      
      // Try to get from backend storage
      const result = await invoke('getTimesheetDrafts');
      if (result && result.success && result.drafts) {
        // Find draft for current week
        const currentWeekDraft = result.drafts.find(draft => {
          if (!draft.periodStart || !draft.periodEnd) return false;
          
          const draftStart = new Date(draft.periodStart);
          const draftEnd = new Date(draft.periodEnd);
          const currentStart = new Date(weekPeriod.start);
          const currentEnd = new Date(weekPeriod.end);
          
          return draftStart.getTime() === currentStart.getTime() && 
                 draftEnd.getTime() === currentEnd.getTime();
        });
        
        if (currentWeekDraft && validateDraftData(currentWeekDraft)) {
          // Double-check that the draft is for the exact week period
          const draftStart = new Date(currentWeekDraft.periodStart);
          const draftEnd = new Date(currentWeekDraft.periodEnd);
          const currentStart = new Date(targetWeekPeriod.start);
          const currentEnd = new Date(targetWeekPeriod.end);
          
          if (draftStart.getTime() === currentStart.getTime() && 
              draftEnd.getTime() === currentEnd.getTime()) {
            console.log('✅ Found backend draft for exact week period:', currentWeekDraft);
            restoreDraftState(currentWeekDraft);
            return true; // Indicate success
          } else {
            console.log('⚠️ Found backend draft but week period mismatch:', {
              draft: { start: draftStart.toISOString().split('T')[0], end: draftEnd.toISOString().split('T')[0] },
              current: { start: currentStart.toISOString().split('T')[0], end: currentEnd.toISOString().split('T')[0] }
            });
          }
        }
      }
      
      // Fallback to localStorage
      try {
        const localStorageDrafts = JSON.parse(localStorage.getItem('timesheetDrafts') || '[]');
        const currentWeekDraft = localStorageDrafts.find(draft => {
          if (!draft.periodStart || !draft.periodEnd) return false;
          
          const draftStart = new Date(draft.periodStart);
          const draftEnd = new Date(draft.periodEnd);
          const currentStart = new Date(targetWeekPeriod.start);
          const currentEnd = new Date(targetWeekPeriod.end);
          
          return draftStart.getTime() === currentStart.getTime() && 
                 draftEnd.getTime() === currentEnd.getTime();
        });
        
        if (currentWeekDraft && validateDraftData(currentWeekDraft)) {
          // Double-check that the draft is for the exact week period
          const draftStart = new Date(currentWeekDraft.periodStart);
          const draftEnd = new Date(currentWeekDraft.periodEnd);
          const currentStart = new Date(targetWeekPeriod.start);
          const currentEnd = new Date(targetWeekPeriod.end);
          
          if (draftStart.getTime() === currentStart.getTime() && 
              draftEnd.getTime() === currentEnd.getTime()) {
            console.log('✅ Found localStorage draft for exact week period:', currentWeekDraft);
            restoreDraftState(currentWeekDraft);
            return true; // Indicate success
          } else {
            console.log('⚠️ Found draft but week period mismatch:', {
              draft: { start: draftStart.toISOString().split('T')[0], end: draftEnd.toISOString().split('T')[0] },
              current: { start: currentStart.toISOString().split('T')[0], end: currentEnd.toISOString().split('T')[0] }
            });
          }
        }
      } catch (localStorageError) {
        console.error('Error loading from localStorage:', localStorageError);
      }
      
      console.log('No saved draft found for current week');
      return false; // Indicate failure
    } catch (error) {
      console.error('Error loading saved draft:', error);
      return false; // Indicate failure
    }
  };

  // Monitor weekPeriod changes for debugging
  useEffect(() => {
    console.log('🔄 TimesheetPage: weekPeriod changed to:', {
      start: weekPeriod.start?.toISOString().split('T')[0],
      end: weekPeriod.end?.toISOString().split('T')[0],
      isWeekChanging
    });
  }, [weekPeriod.start, weekPeriod.end, isWeekChanging]);

  // Load data on component mount and week change - IMPROVED TO PREVENT RACE CONDITIONS
  useEffect(() => {
    // Skip if week change is in progress to prevent conflicts
    if (isWeekChanging) {
      console.log('⏸️ Skipping data load - week change in progress');
      return;
    }

    console.log('=== LOADING DATA FOR WEEK ===', {
      start: weekPeriod.start.toISOString(),
      end: weekPeriod.end.toISOString(),
      isWeekChanging
    });

    (async () => {
      try {
        console.log('🔄 Starting SEQUENTIAL data loading to prevent race conditions...');
        
        // STEP 1: Load saved timesheet data first (highest priority)
        console.log('📊 STEP 1: Loading saved timesheet data...');
        const savedDataLoaded = loadSavedTimesheetForCurrentWeek();

        // STEP 2: Only load draft data if no saved data was found
        if (!savedDataLoaded && !isWeekChanging) {
          console.log('📝 STEP 2: No saved data found, loading draft data...');
          await loadSavedDraft();
        } else if (savedDataLoaded) {
          console.log('✅ STEP 2: Skipped draft loading - saved data already loaded');
        }

        // STEP 3: Only load persisted data as final fallback if no other data was loaded
        if (!savedDataLoaded && !isWeekChanging) {
          console.log('💾 STEP 3: Loading persisted data as fallback...');
          loadPersistedData();
        } else if (savedDataLoaded) {
          console.log('✅ STEP 3: Skipped persisted data loading - saved data already loaded');
        }

        // STEP 4: Ensure WeeklyTimesheet data is loaded (only if not already loaded)
        if (weeklyTimesheetRef.current && !isWeekChanging && !savedDataLoaded) {
          console.log('🔧 STEP 4: Ensuring WeeklyTimesheet data is loaded...');
          const savedEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
          const currentWeekEntry = savedEntries.find(entry => {
            if (!entry.periodStart || !entry.periodEnd) return false;

            const entryStart = new Date(entry.periodStart);
            const entryEnd = new Date(entry.periodEnd);
            const currentStart = new Date(weekPeriod.start);
            const currentEnd = new Date(weekPeriod.end);

            return entryStart.getTime() === currentStart.getTime() && 
                   entryEnd.getTime() === currentEnd.getTime() &&
                   (entry.status === 'Saved' || entry.status === 'Submitted');
          });

          if (currentWeekEntry && currentWeekEntry.timeEntries) {
            console.log('Loading saved timesheet data into WeeklyTimesheet:', currentWeekEntry.timeEntries);
            weeklyTimesheetRef.current.loadWeekData({
              timeEntries: currentWeekEntry.timeEntries,
              inputValues: currentWeekEntry.inputValues || {}
            });
          }
        } else if (savedDataLoaded) {
          console.log('✅ STEP 4: Skipped WeeklyTimesheet data loading - already loaded in STEP 1');
        }

        console.log('✅ Sequential data loading completed successfully');
      } catch (error) {
        console.error('❌ Error in sequential data loading:', error);
      }
    })();
  }, [weekPeriod.start, weekPeriod.end, isWeekChanging]);

  // Load WeeklyTimesheet data when week changes and ref is available
  useEffect(() => {
    // Skip if week change is in progress to prevent conflicts
    if (isWeekChanging) {
      console.log('⏸️ Skipping WeeklyTimesheet data load - week change in progress');
      return;
    }
    
    const refInstance = weeklyTimesheetRef.current;
    if (refInstance) {
      console.log('📊 WeeklyTimesheet ref available, loading data for week:', weekPeriod.start.toISOString().split('T')[0]);
      
      // Try to load from saved timesheet first
      const savedEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
      const currentWeekEntry = savedEntries.find(entry => {
        if (!entry.periodStart || !entry.periodEnd) return false;
        
        const entryStart = new Date(entry.periodStart);
        const entryEnd = new Date(entry.periodEnd);
        const currentStart = new Date(weekPeriod.start);
        const currentEnd = new Date(weekPeriod.end);
        
        return entryStart.getTime() === currentStart.getTime() && 
               entryEnd.getTime() === currentEnd.getTime() &&
               (entry.status === 'Saved' || entry.status === 'Submitted');
      });
      
      if (currentWeekEntry && currentWeekEntry.timeEntries) {
        console.log('✅ Loading saved timesheet data into WeeklyTimesheet:', currentWeekEntry.timeEntries);
        refInstance.loadWeekData({
          timeEntries: currentWeekEntry.timeEntries,
          inputValues: currentWeekEntry.inputValues || {}
        });
        // Auto-lock if the week was submitted
        setIsLocked(currentWeekEntry.status === 'Submitted');
        return;
      }
      
      // Fallback to weekly timesheet persistence
      const weeklyTimesheetKey = `weeklyTimesheet_${weekPeriod.start.toISOString().split('T')[0]}`;
      const persistedWeeklyTimesheet = localStorage.getItem(weeklyTimesheetKey);
      
      if (persistedWeeklyTimesheet) {
        const parsedWeeklyTimesheet = JSON.parse(persistedWeeklyTimesheet);
        if (parsedWeeklyTimesheet.timeEntries || parsedWeeklyTimesheet.inputValues) {
          console.log('📂 Loading persisted WeeklyTimesheet data:', parsedWeeklyTimesheet);
          refInstance.loadWeekData(parsedWeeklyTimesheet);
          setIsLocked(false);
        }
      }
    }
  }, [weekPeriod.start, weekPeriod.end, isWeekChanging]);

  // Reload data when switching tabs to ensure consistency
  useEffect(() => {
    if (activeTab === 'timesheet-entry') {
      console.log('Switching to timesheet-entry tab, reloading data...');
      
      // Small delay to ensure component is fully mounted
      const reloadTimer = setTimeout(() => {
        console.log('🔄 Tab switch: Starting SEQUENTIAL data loading...');
        
        // STEP 1: Try to load saved timesheet data first
        console.log('📊 STEP 1: Loading saved timesheet data on tab switch...');
        const savedDataLoaded = loadSavedTimesheetForCurrentWeek();
        
        // STEP 2: Only load persisted data if no saved data was found
        if (!savedDataLoaded) {
          console.log('💾 STEP 2: No saved data found, loading persisted data...');
          loadPersistedData();
        } else {
          console.log('✅ STEP 2: Skipped persisted data loading - saved data already loaded');
        }
        
        // STEP 3: Ensure WeeklyTimesheet data is loaded (only if not already loaded)
        if (weeklyTimesheetRef.current && !savedDataLoaded) {
          console.log('🔧 STEP 3: Ensuring WeeklyTimesheet data is loaded on tab switch...');
          const savedEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
          const currentWeekEntry = savedEntries.find(entry => {
            if (!entry.periodStart || !entry.periodEnd) return false;
            
            const entryStart = new Date(entry.periodStart);
            const entryEnd = new Date(entry.periodEnd);
            const currentStart = new Date(weekPeriod.start);
            const currentEnd = new Date(weekPeriod.end);
            
            return entryStart.getTime() === currentStart.getTime() && 
                   entryEnd.getTime() === currentEnd.getTime() &&
                   (entry.status === 'Saved' || entry.status === 'Submitted');
          });
          
          if (currentWeekEntry && currentWeekEntry.timeEntries) {
            console.log('Reloading saved timesheet data on tab switch:', currentWeekEntry.timeEntries);
            weeklyTimesheetRef.current.loadWeekData({
              timeEntries: currentWeekEntry.timeEntries,
              inputValues: currentWeekEntry.inputValues || {}
            });
            // Auto-lock if the week was submitted
            setIsLocked(currentWeekEntry.status === 'Submitted');
          } else {
            // Fallback to weekly timesheet persistence
            const weeklyTimesheetKey = `weeklyTimesheet_${weekPeriod.start.toISOString().split('T')[0]}`;
            const persistedWeeklyTimesheet = localStorage.getItem(weeklyTimesheetKey);
            
            if (persistedWeeklyTimesheet) {
              const parsedWeeklyTimesheet = JSON.parse(persistedWeeklyTimesheet);
              if (parsedWeeklyTimesheet.timeEntries || parsedWeeklyTimesheet.inputValues) {
                console.log('Reloading persisted WeeklyTimesheet data on tab switch:', parsedWeeklyTimesheet);
                weeklyTimesheetRef.current.loadWeekData(parsedWeeklyTimesheet);
                setIsLocked(false);
              }
            }
          }
        } else if (savedDataLoaded) {
          console.log('✅ STEP 3: Skipped WeeklyTimesheet data loading - already loaded in STEP 1');
        }
        
        console.log('✅ Tab switch data loading completed');
      }, 100);
      
      return () => clearTimeout(reloadTimer);
    } else if (activeTab === 'my-timesheet') {
      // Trigger refresh of MyTimesheet data when switching to that tab
      const refreshTimer = setTimeout(() => {
        window.dispatchEvent(new CustomEvent('refreshMyTimesheet'));
        console.log('Triggered MyTimesheet refresh on tab switch');
      }, 100);
      
      return () => clearTimeout(refreshTimer);
    }
  }, [activeTab, weekPeriod.start]);

  // Initial data load on component mount
  useEffect(() => {
    console.log('=== INITIAL COMPONENT MOUNT ===');
    
    const initialLoadTimer = setTimeout(() => {
      console.log('Initial data load on component mount');
      
      // First try to load saved timesheet data
      const savedDataLoaded = loadSavedTimesheetForCurrentWeek();
      
      // If no saved data, load persisted data
      if (!savedDataLoaded) {
        loadPersistedData();
      }
      
      // Always ensure WeeklyTimesheet data is loaded
      if (weeklyTimesheetRef.current) {
        const savedEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
        const currentWeekEntry = savedEntries.find(entry => {
          if (!entry.periodStart || !entry.periodEnd) return false;
          
          const entryStart = new Date(entry.periodStart);
          const entryEnd = new Date(entry.periodEnd);
          const currentStart = new Date(weekPeriod.start);
          const currentEnd = new Date(weekPeriod.end);
          
          return entryStart.getTime() === currentStart.getTime() && 
                 entryEnd.getTime() === currentEnd.getTime() &&
                 (entry.status === 'Saved' || entry.status === 'Submitted');
        });
        
        if (currentWeekEntry && currentWeekEntry.timeEntries) {
          console.log('Initial load: Loading saved timesheet data:', currentWeekEntry.timeEntries);
          weeklyTimesheetRef.current.loadWeekData({
            timeEntries: currentWeekEntry.timeEntries,
            inputValues: currentWeekEntry.inputValues || {}
          });
        } else {
          // Fallback to weekly timesheet persistence
          const weeklyTimesheetKey = `weeklyTimesheet_${weekPeriod.start.toISOString().split('T')[0]}`;
          const persistedWeeklyTimesheet = localStorage.getItem(weeklyTimesheetKey);
          
          if (persistedWeeklyTimesheet) {
            const parsedWeeklyTimesheet = JSON.parse(persistedWeeklyTimesheet);
            if (parsedWeeklyTimesheet.timeEntries || parsedWeeklyTimesheet.inputValues) {
              console.log('Initial load: Loading persisted WeeklyTimesheet data:', parsedWeeklyTimesheet);
              weeklyTimesheetRef.current.loadWeekData(parsedWeeklyTimesheet);
            }
          }
        }
      }
    }, 500);
    
    return () => clearTimeout(initialLoadTimer);
  }, []); // Run only once on mount

  // Handle page visibility changes and window focus to restore data when user returns to tab
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && activeTab === 'timesheet-entry') {
        console.log('=== PAGE BECAME VISIBLE - RESTORING DATA ===');
        restoreDataOnReturn();
      }
    };

    const handleWindowFocus = () => {
      if (activeTab === 'timesheet-entry') {
        console.log('=== WINDOW GAINED FOCUS - RESTORING DATA ===');
        restoreDataOnReturn();
      }
    };

    const restoreDataOnReturn = () => {
      // Small delay to ensure component is ready
      setTimeout(() => {
        // First try to load saved timesheet data
        const savedDataLoaded = loadSavedTimesheetForCurrentWeek();
        
        // If no saved data, load persisted data
        if (!savedDataLoaded) {
          loadPersistedData();
        }
        
        // Always ensure WeeklyTimesheet data is loaded
        if (weeklyTimesheetRef.current) {
          const savedEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
          const currentWeekEntry = savedEntries.find(entry => {
            if (!entry.periodStart || !entry.periodEnd) return false;
            
            const entryStart = new Date(entry.periodStart);
            const entryEnd = new Date(entry.periodEnd);
            const currentStart = new Date(weekPeriod.start);
            const currentEnd = new Date(weekPeriod.end);
            
            return entryStart.getTime() === currentStart.getTime() && 
                   entryEnd.getTime() === currentEnd.getTime() &&
                   (entry.status === 'Saved' || entry.status === 'Submitted');
          });
          
          if (currentWeekEntry && currentWeekEntry.timeEntries) {
            console.log('Return to page: Loading saved timesheet data:', currentWeekEntry.timeEntries);
            weeklyTimesheetRef.current.loadWeekData({
              timeEntries: currentWeekEntry.timeEntries,
              inputValues: currentWeekEntry.inputValues || {}
            });
          } else {
            // Fallback to weekly timesheet persistence
            const weeklyTimesheetKey = `weeklyTimesheet_${weekPeriod.start.toISOString().split('T')[0]}`;
            const persistedWeeklyTimesheet = localStorage.getItem(weeklyTimesheetKey);
            
            if (persistedWeeklyTimesheet) {
              const parsedWeeklyTimesheet = JSON.parse(persistedWeeklyTimesheet);
              if (parsedWeeklyTimesheet.timeEntries || parsedWeeklyTimesheet.inputValues) {
                console.log('Return to page: Loading persisted WeeklyTimesheet data:', parsedWeeklyTimesheet);
                weeklyTimesheetRef.current.loadWeekData(parsedWeeklyTimesheet);
              }
            }
          }
        }
      }, 200);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [activeTab, weekPeriod.start]);

  // Load persisted data from localStorage
  const loadPersistedData = () => {
    try {
      const persistenceKey = `weekData_${weekPeriod.start.toISOString().split('T')[0]}`;
      const selectionsKey = `selections_${weekPeriod.start.toISOString().split('T')[0]}`;
      const weeklyTimesheetKey = `weeklyTimesheet_${weekPeriod.start.toISOString().split('T')[0]}`;
      
      // Load week data
      const persistedWeekData = localStorage.getItem(persistenceKey);
      if (persistedWeekData) {
        const parsedWeekData = JSON.parse(persistedWeekData);
        if (validateWeekData(parsedWeekData)) {
          setWeekData(parsedWeekData);
          console.log('Persisted week data loaded:', parsedWeekData);
        }
      }
      
      // Load selections
      const persistedSelections = localStorage.getItem(selectionsKey);
      if (persistedSelections) {
        const parsedSelections = JSON.parse(persistedSelections);
        if (parsedSelections.selectedIssues && Array.isArray(parsedSelections.selectedIssues)) {
          setSelectedIssues(parsedSelections.selectedIssues);
        }
        if (parsedSelections.selectedProject && typeof parsedSelections.selectedProject === 'object') {
          setSelectedProject(parsedSelections.selectedProject);
        }
        console.log('Persisted selections loaded:', parsedSelections);
      }
      
      // Load WeeklyTimesheet data
      const persistedWeeklyTimesheet = localStorage.getItem(weeklyTimesheetKey);
      if (persistedWeeklyTimesheet && weeklyTimesheetRef.current) {
        const parsedWeeklyTimesheet = JSON.parse(persistedWeeklyTimesheet);
        if (parsedWeeklyTimesheet.timeEntries || parsedWeeklyTimesheet.inputValues) {
          weeklyTimesheetRef.current.loadWeekData(parsedWeeklyTimesheet);
          console.log('Persisted WeeklyTimesheet data loaded:', parsedWeeklyTimesheet);
        }
      }
      
      // Load saved timesheet entries for current week
      loadSavedTimesheetForCurrentWeek();
    } catch (error) {
      console.error('Error loading persisted data:', error);
    }
  };

  // Load saved timesheet for current week with FIXED PRIORITY ORDER
  const loadSavedTimesheetForCurrentWeek = () => {
    try {
      console.log('🔍 Loading saved timesheet for current week with FIXED priority order');
      
      // PRIORITY 1: Check localStorage FIRST (most reliable source)
      const savedEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
      const currentWeekEntry = savedEntries.find(entry => {
        if (!entry.periodStart || !entry.periodEnd) return false;
        
        const entryStart = new Date(entry.periodStart);
        const entryEnd = new Date(entry.periodEnd);
        const currentStart = new Date(weekPeriod.start);
        const currentEnd = new Date(weekPeriod.end);
        
        return entryStart.getTime() === currentStart.getTime() && 
               entryEnd.getTime() === currentEnd.getTime() &&
               (entry.status === 'Saved' || entry.status === 'Submitted');
      });
      
      if (currentWeekEntry && currentWeekEntry.timeEntries) {
        console.log('✅ PRIORITY 1: Found saved timesheet in localStorage (MOST RELIABLE):', currentWeekEntry);
        
        // Restore the saved state from localStorage
        if (currentWeekEntry.weekData && validateWeekData(currentWeekEntry.weekData)) {
          setWeekData(currentWeekEntry.weekData);
        }
        
        if (currentWeekEntry.selectedIssues && Array.isArray(currentWeekEntry.selectedIssues)) {
          setSelectedIssues(currentWeekEntry.selectedIssues);
        }
        
        if (currentWeekEntry.selectedProject && typeof currentWeekEntry.selectedProject === 'object') {
          setSelectedProject(currentWeekEntry.selectedProject);
        }
        
        // Restore WeeklyTimesheet data if available
        if (weeklyTimesheetRef.current && currentWeekEntry.timeEntries) {
          weeklyTimesheetRef.current.loadWeekData({
            timeEntries: currentWeekEntry.timeEntries,
            inputValues: currentWeekEntry.inputValues || {}
          });
        }
        
        console.log('✅ Saved timesheet data restored from localStorage successfully');
        return true; // Indicate success - STOP HERE, don't check sessionStorage
      }
      
      // PRIORITY 2: Only check sessionStorage if localStorage has no data
      const savedSessionKey = `saved_timesheet_${weekPeriod.start.toISOString().split('T')[0]}`;
      const sessionData = sessionStorage.getItem(savedSessionKey);
      
      if (sessionData) {
        try {
          const parsedSessionData = JSON.parse(sessionData);
          if (parsedSessionData && parsedSessionData.timeEntries) {
            console.log('⚠️ PRIORITY 2: Found saved timesheet in sessionStorage (FALLBACK):', parsedSessionData);
            
            // Restore the saved state from sessionStorage
            if (parsedSessionData.weekData && validateWeekData(parsedSessionData.weekData)) {
              setWeekData(parsedSessionData.weekData);
            }
            
            if (parsedSessionData.selectedIssues && Array.isArray(parsedSessionData.selectedIssues)) {
              setSelectedIssues(parsedSessionData.selectedIssues);
            }
            
            if (parsedSessionData.selectedProject && typeof parsedSessionData.selectedProject === 'object') {
              setSelectedProject(parsedSessionData.selectedProject);
            }
            
            // Restore WeeklyTimesheet data if available
            if (weeklyTimesheetRef.current && parsedSessionData.timeEntries) {
              weeklyTimesheetRef.current.loadWeekData({
                timeEntries: parsedSessionData.timeEntries,
                inputValues: parsedSessionData.inputValues || {}
              });
            }
            
            console.log('⚠️ Saved timesheet data restored from sessionStorage (fallback)');
            return true; // Indicate success
          }
        } catch (sessionError) {
          console.error('Error parsing sessionStorage data:', sessionError);
          sessionStorage.removeItem(savedSessionKey);
        }
      }
      
      console.log('❌ No saved timesheet data found for current week');
      return false; // Indicate failure
    } catch (error) {
      console.error('Error loading saved timesheet for current week:', error);
      return false; // Indicate failure
    }
  };

  // Data validation function to ensure data integrity
  const validateDraftData = (draft) => {
    try {
      // Check if draft has required fields
      if (!draft || typeof draft !== 'object') return false;
      if (!draft.periodStart || !draft.periodEnd) return false;
      if (!draft.weekData || typeof draft.weekData !== 'object') return false;
      
      // Validate time entries if present
      if (draft.timeEntries && typeof draft.timeEntries === 'object') {
        for (const [key, value] of Object.entries(draft.timeEntries)) {
          if (typeof value !== 'number' || isNaN(value) || value < 0) {
            console.warn('Invalid time entry found:', key, value);
            return false;
          }
        }
      }
      
      // Validate input values if present
      if (draft.inputValues && typeof draft.inputValues === 'object') {
        for (const [key, value] of Object.entries(draft.inputValues)) {
          if (typeof value !== 'string') {
            console.warn('Invalid input value found:', key, value);
            return false;
          }
        }
      }
      
      // Validate week data
      const requiredDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
      for (const day of requiredDays) {
        if (!(day in draft.weekData)) {
          console.warn('Missing day in week data:', day);
          return false;
        }
        if (typeof draft.weekData[day] !== 'number' || isNaN(draft.weekData[day])) {
          console.warn('Missing day in week data:', day);
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error('Error validating draft data:', error);
      return false;
    }
  };

  // Validate week data structure
  const validateWeekData = (weekData) => {
    try {
      if (!weekData || typeof weekData !== 'object') return false;
      
      const requiredDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
      for (const day of requiredDays) {
        if (!(day in weekData)) {
          console.warn('Missing day in week data:', day);
          return false;
        }
        if (typeof weekData[day] !== 'number' || isNaN(weekData[day])) {
          console.warn('Invalid week data for day:', day, weekData[day]);
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.error('Error validating week data:', error);
      return false;
    }
  };

  // New function to restore draft state completely
  const restoreDraftState = (draft) => {
    try {
      console.log('Restoring draft state:', draft);
      
      // Restore time entries and input values
      if (weeklyTimesheetRef.current) {
        weeklyTimesheetRef.current.loadWeekData({
          timeEntries: draft.timeEntries || {},
          inputValues: draft.inputValues || {}
        });
      }
      
      // Restore week data
      if (draft.weekData) {
        setWeekData({ ...draft.weekData });
      }
      
      // Restore selected issues
      if (draft.selectedIssues && Array.isArray(draft.selectedIssues)) {
        setSelectedIssues([...draft.selectedIssues]);
      }
      
      // Restore selected project
      if (draft.selectedProject) {
        setSelectedProject({ ...draft.selectedProject });
      }
      
      // Restore UI state if available (do not override user's current tab)
      if (draft.uiState) {
        if (draft.uiState.fetchError) {
          setFetchError(draft.uiState.fetchError);
        }
      }
      

      
      console.log('Draft state restored successfully');
    } catch (error) {
      console.error('Error restoring draft state:', error);
      if (window.showNotification) {
        window.showNotification({
          type: 'error',
          title: 'Draft Restoration Failed',
          message: 'Error restoring saved draft: ' + error.message,
          duration: 6000
        });
      }
    }
  };

  // Add draft recovery check on page load
  useEffect(() => {
    const checkForDraftRecovery = () => {
      // Check if there's a draft recovery notification to show
      const sessionKey = `draft_backup_${weekPeriod.start.toISOString().split('T')[0]}`;
      const sessionDraft = sessionStorage.getItem(sessionKey);
      
      if (sessionDraft) {
        try {
          const parsedDraft = JSON.parse(sessionDraft);
          // Draft recovery notification removed as requested
          console.log('Draft found but notification disabled');
        } catch (error) {
          console.error('Error checking for draft recovery:', error);
        }
      }
    };

    // Check for draft recovery after a short delay to ensure UI is ready
    const recoveryTimer = setTimeout(checkForDraftRecovery, 1000);
    
    return () => clearTimeout(recoveryTimer);
  }, [weekPeriod]);

  // Load draft when component mounts or week changes
  useEffect(() => {
    if (activeTab === 'timesheet-entry' && projects.length > 0) {
      loadSavedDraft();
    }
  }, [activeTab, weekPeriod, projects]);





  // Refresh function for Timesheet Entry tab
  const handleRefreshTimesheetEntry = async () => {
    try {
      setIsRefreshing(true);
      setRefreshError(null);
      
      console.log('Refreshing timesheet entry data...');
      
      // Clear current data
      setWeekData({});
      setSelectedIssues([]);
      setSelectedProject(null);
      
      // Reload data for current week
      await loadDataForWeek(weekPeriod.start, weekPeriod.end);
      

      
      console.log('Timesheet entry data refreshed successfully');
    } catch (error) {
      console.error('Error refreshing timesheet entry:', error);
      setRefreshError('Failed to refresh data. Please try again.');
    } finally {
      setIsRefreshing(false);
    }
  };

  // Helper function to format dates
  const formatDate = (date) => {
    if (!date) return '';
    try {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
    } catch (error) {
      return date.toString();
    }
  };

  const weekTotal = useMemo(() => {
    const total = Object.values(weekData).reduce((acc, hours) => acc + (parseFloat(hours) || 0), 0);
    return total;
  }, [weekData]);
  const expectedHours = 42.5; // 8.5 hours per day * 5 days

  const handleTabChange = (newTab) => {
    console.log('Tab change requested to:', newTab);
    
    // Immediately update tab to ensure responsive UI
    setActiveTab(newTab);
    
    console.log('Tab change completed to:', newTab);
  };

  // Add event listeners for custom events
  useEffect(() => {
    const handleSaveSuccess = (event) => {
      if (window.showNotification) {
        window.showNotification({
          type: 'success',
          title: 'Timesheet Saved Successfully! 💾',
          message: `${event.detail.message}\nTotal Hours: ${event.detail.data.totalHours}\nTime Entries: ${event.detail.data.timeEntriesCount}\nSelected Issues: ${event.detail.data.selectedIssuesCount}\nSaved at: ${event.detail.timestamp}`,
          duration: 5000
        });
      }
    };

    const handleSaveError = (event) => {
      if (window.showNotification) {
        window.showNotification({
          type: 'error',
          title: 'Save Failed ❌',
          message: `${event.detail.message}\nError: ${event.detail.error}\nTime: ${event.detail.timestamp}`,
          duration: 6000
        });
      }
    };

    // Add event listeners
    window.addEventListener('saveSuccess', handleSaveSuccess);
    window.addEventListener('saveError', handleSaveError);

    // Cleanup event listeners
    return () => {
      window.removeEventListener('saveSuccess', handleSaveSuccess);
      window.removeEventListener('saveError', handleSaveError);
    };
  }, []);

  // Check for draft recovery when component mounts
  useEffect(() => {
    const checkForDraftRecovery = async () => {
      try {
        // Check if there are any drafts available for the current week
        const sessionKey = `draft_backup_${weekPeriod.start.toISOString().split('T')[0]}`;
        const sessionData = sessionStorage.getItem(sessionKey);
        
        if (sessionData) {
          try {
            const parsedData = JSON.parse(sessionData);
            
            // Check if this is a recent draft (within last 24 hours)
            if (parsedData.savedAt) {
              const savedTime = new Date(parsedData.savedAt);
              const now = new Date();
              const hoursDiff = (now - savedTime) / (1000 * 60 * 60);
              
              if (hoursDiff < 24) {
                // Draft recovery notification removed as requested
                console.log('Session draft found but notification disabled');
              }
            }
          } catch (error) {
            console.warn('Error parsing session data for recovery check:', error);
          }
        }
      } catch (error) {
        console.error('Error checking for draft recovery:', error);
      }
    };
    
    // Check for recovery after a short delay to ensure component is fully mounted
    const recoveryTimer = setTimeout(checkForDraftRecovery, 1000);
    
    return () => clearTimeout(recoveryTimer);
  }, [weekPeriod.start]);

  // Function to get all submitted timesheets
  const getSubmittedTimesheets = () => {
    try {
      const entries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
      return entries.filter(entry => entry.status === 'Submitted' && entry.isPermanent);
    } catch (error) {
      console.error('Error loading submitted timesheets:', error);
      return [];
    }
  };

  // Function to get timesheet by week period
  const getTimesheetByWeek = (startDate, endDate) => {
    try {
      const entries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
      return entries.find(entry => 
        entry.periodStart === startDate.toISOString() && 
        entry.periodEnd === endDate.toISOString() &&
        entry.status === 'Submitted'
      );
    } catch (error) {
      console.error('Error loading timesheet by week:', error);
      return null;
    }
  };

  // Function to export all timesheet data
  const exportTimesheetData = () => {
    try {
      const data = {
        drafts: JSON.parse(localStorage.getItem('timesheetDrafts') || '[]'),
        submitted: JSON.parse(localStorage.getItem('timesheetEntries') || '[]'),
        exportDate: new Date().toISOString(),
        version: '2.0'
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `timesheet_data_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      console.log('Timesheet data exported successfully');
    } catch (error) {
      console.error('Error exporting timesheet data:', error);
    }
  };

  // Function to import timesheet data
  const importTimesheetData = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result);
          
          // Validate imported data
          if (data.version && data.drafts && data.submitted) {
            // Store imported data
            localStorage.setItem('timesheetDrafts', JSON.stringify(data.drafts));
            localStorage.setItem('timesheetEntries', JSON.stringify(data.submitted));
            
            console.log('Timesheet data imported successfully');
            resolve('Data imported successfully');
          } else {
            reject('Invalid data format');
          }
        } catch (error) {
          reject('Error parsing file: ' + error.message);
        }
      };
      reader.onerror = () => reject('Error reading file');
      reader.readAsText(file);
    });
  };

  // Debug function to check saved data
  const debugCheckSavedData = () => {
    try {
      const savedEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
      const savedDrafts = JSON.parse(localStorage.getItem('timesheetDrafts') || '[]');
      const sessionKey = `draft_backup_${weekPeriod.start.toISOString().split('T')[0]}`;
      const sessionData = sessionStorage.getItem(sessionKey);
      const savedSessionKey = `saved_timesheet_${weekPeriod.start.toISOString().split('T')[0]}`;
      const savedSessionData = sessionStorage.getItem(savedSessionKey);
      
      console.log('=== DEBUG: SAVED DATA CHECK ===');
      console.log('Current week period:', {
        start: weekPeriod.start.toISOString(),
        end: weekPeriod.end.toISOString()
      });
      console.log('localStorage timesheetEntries:', savedEntries.length, 'entries');
      console.log('localStorage timesheetDrafts:', savedDrafts.length, 'drafts');
      console.log('sessionStorage draft backup:', sessionData ? 'exists' : 'not found');
      console.log('sessionStorage saved timesheet:', savedSessionData ? 'exists' : 'not found');
      
      // Find current week entries
      const currentWeekEntries = savedEntries.filter(entry => {
        if (!entry.periodStart || !entry.periodEnd) return false;
        const entryStart = new Date(entry.periodStart);
        const entryEnd = new Date(entry.periodEnd);
        const currentStart = new Date(weekPeriod.start);
        const currentEnd = new Date(weekPeriod.end);
        return entryStart.getTime() === currentStart.getTime() && 
               entryEnd.getTime() === currentEnd.getTime();
      });
      
      console.log('Current week entries:', currentWeekEntries);
      
      return {
        savedEntries: savedEntries.length,
        savedDrafts: savedDrafts.length,
        sessionData: !!sessionData,
        savedSessionData: !!savedSessionData,
        currentWeekEntries: currentWeekEntries.length
      };
    } catch (error) {
      console.error('Debug check failed:', error);
      return { error: error.message };
    }
  };

  // Add debug function to window on component mount
  useEffect(() => {
    window.debugTimesheetData = debugCheckSavedData;
    console.log('Debug function available: window.debugTimesheetData()');
  }, []);

  return (
    <AppContainer>
      {/* Header Section - Full Width */}
      <HeaderSection>
        <TimesheetHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          weekPeriod={weekPeriod}
          weekTotal={weekTotal}
          expectedHours={40}
          onWeekChange={handleWeekChange}
          onQuickEntry={handleQuickEntry}
          currentUser={currentUser}
          isLoading={isLoading || isWeekChanging}
          onRefresh={handleRefreshTimesheetEntry}
              isLocked={isLocked}
        />
        
        {/* Search Bar - Below Header - Only for Timesheet Entry tab */}
        {activeTab === 'timesheet-entry' && (
          <div style={{
            padding: '12px 20px',
            borderBottom: '1px solid #e1e5e9',
            background: 'white'
          }}>
            <SearchBar
              projects={projects}
              issues={allIssues}
              onSelectItem={handleSearchSelect}
              onClearFilters={handleClearFilters}
              selectedProject={selectedProject}
              selectedIssues={selectedIssues}
              isLoading={isLoading}
              onSaveTimesheet={handleSaveTimesheet}
              onSubmitTimesheet={handleSubmitTimesheet}
              weekTotal={weekTotal}
              isSubmitting={isSubmitting}
              isSaving={isSaving}
            />
          </div>
        )}
      </HeaderSection>

      {/* Error Message */}
      {/* {fetchError && (
        <div style={{
          background: '#ffebe6',
          border: '1px solid #ff8b8b',
          borderRadius: '6px',
          padding: '8px 16px',
          margin: '0 20px 16px 20px',
          color: '#bf2600',
          fontSize: '14px'
        }}>
          Failed to load data: {fetchError}
        </div>
      )} */}
      
      {/* Main Content Area */}
      <MainContent>
        <CenterPanel>
          {activeTab === 'timesheet-entry' && (
            <WeeklyTimesheet
              ref={weeklyTimesheetRef}
              weekPeriod={weekPeriod}
              weekData={weekData}
              onTimeEntry={handleTimeEntry}
              selectedProject={selectedProject}
              weekTotal={weekTotal}
              projects={projects}
              issues={issues}
              selectedIssues={selectedIssues}
              onProjectSelect={handleProjectSelect}
              onIssueSelect={handleIssueSelect}
              onQuickEntry={handleQuickEntry}
              currentUser={currentUser}
              isLoading={isLoading}
              isLocked={isLocked}
              key={`${weekPeriod.start.toISOString().split('T')[0]}-${selectedProject?.key || 'none'}`}
            />
          )}
          
          {activeTab === 'my-timesheet' && (
            <MyTimesheet />
          )}
        </CenterPanel>
      </MainContent>
    </AppContainer>
  );
}

export default TimesheetPage;
