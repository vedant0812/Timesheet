import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { format } from 'date-fns';
import { FiInfo, FiSettings, FiTool, FiCheck } from 'react-icons/fi';
import { invoke } from '@forge/bridge';

const TimesheetContainer = styled.div`
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  position: relative;
`;

const TimesheetLayout = styled.div`
  display: flex;
  gap: 20px;
  width: 100%;
  box-sizing: border-box;
`;

const AppliedFiltersSection = styled.div`
  width: 300px;
  flex-shrink: 0;
  border: 1px solid #dfe1e6;
  border-radius: 8px;
  padding: 16px;
  background: white;
  overflow: hidden;
  min-width: 0;
`;

const FiltersTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #172b4d;
  margin-bottom: 16px;
`;

const QuickEntrySection = styled.div`
  margin-bottom: 16px;
`;

const QuickEntryTitle = styled.h4`
  font-size: 13px;
  font-weight: 600;
  color: #172b4d;
  margin-bottom: 8px;
`;

const QuickEntryRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
`;

const QuickEntryLabel = styled.label`
  font-size: 14px;
  color: #172b4d;
  min-width: 80px;
`;

const QuickEntryInput = styled.input`
  flex: 1;
  padding: 6px 10px;
  border: 1px solid #dfe1e6;
  border-radius: 4px;
  font-size: 13px;
  
  &:focus {
    border-color: #0052cc;
    outline: none;
  }
  
  &.error {
    border-color: #d73a49;
  }
`;

const QuickEntryButton = styled.button`
  padding: 6px;
  background: #0052cc;
  color: white;
  border: none;
  border-radius: 50%;
  width: 28px;
  height: 28px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #0747a6;
  }
  
  &:disabled {
    background: #c1c7d0;
    cursor: not-allowed;
  }
`;

const CompanyLabel = styled.div`
  color: #0052cc;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 16px;
`;

const ProjectsSection = styled.div`
  margin-bottom: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const ProjectItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 8px;
  border-bottom: 1px solid #f4f5f7;
  cursor: pointer;
  min-height: 48px;
  margin-bottom: 8px;
  
  &:hover {
    background: #f4f5f7;
  }
  
  &:last-child {
    border-bottom: none;
    margin-bottom: 0;
  }
`;

const ProjectCheckbox = styled.input`
  margin: 0;
`;

const ProjectName = styled.span`
  flex: 1;
  font-size: 14px;
  font-weight: 700;
  color: #172b4d;
`;

const TaskDates = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: #172b4d;
  margin-top: 4px;
  line-height: 1.2;
  background: #e3f2fd;
  border: 1px solid #2196f3;
  border-radius: 8px;
  padding: 1px 6px;
  display: inline-block;
  width: fit-content;
`;

const ProjectIcon = styled.div`
  color: #6b778c;
  cursor: pointer;
  
  &:hover {
    color: #172b4d;
  }
`;

const ErrorMessage = styled.div`
  color: #d73a49;
  font-size: 12px;
  margin-top: 4px;
`;

const SuccessMessage = styled.div`
  color: #36b37e;
  font-size: 12px;
  margin-top: 4px;
`;

const TimesheetGrid = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid #dfe1e6;
  border-radius: 8px;
  padding: 16px;
  background: white;
  width: 100%;
  box-sizing: border-box;
  overflow: auto;
  scroll-behavior: smooth;
  
  /* Custom scrollbar styling */
  &::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #c1c7d0;
    border-radius: 4px;
  }
  
  &::-webkit-scrollbar-thumb:hover {
    background: #97a0af;
  }
`;

const WeekHeader = styled.div`
  display: grid;
  grid-template-columns: 300px repeat(7, 1fr);
  gap: 0px;
  margin-bottom: 16px;
  min-width: 0;
  position: sticky;
  top: 0;
  z-index: 10;
  background: white;
  border: 2px solid #dfe1e6;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
`;

const DayHeader = styled.div`
  text-align: center;
  padding: 12px 6px;
  background: #f4f5f7;
  border-radius: 0;
  border: none;
  position: relative;
  min-width: 0;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  animation: slideInFromTop 0.6s ease-out;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: ${props => {
      if (props.$isHoliday) return '#0052cc';
      if (props.$isWeekend) return '#6b778c';
      return '#ff8b00';
    }};
    border-radius: 0;
    transition: all 0.3s ease;
  }
  
  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    
    &::before {
      height: 6px;
    }
  }
  
  @keyframes slideInFromTop {
    from {
      opacity: 0;
      transform: translateY(-20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const QuickEntryHeader = styled.div`
  text-align: center;
  padding: 8px;
  background: transparent;
  border-radius: 0;
  border: none;
  position: relative;
  min-width: 0;
  overflow: hidden;
  border-right: 2px solid #dfe1e6;
  
  /* No top border color */
  &::before {
    display: none;
  }
`;

const DayName = styled.div`
  font-size: 14px;
  font-weight: 700;
  color: #172b4d;
  margin-bottom: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const DayDate = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: #172b4d;
  margin-bottom: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const WorkingHours = styled.div`
  font-size: 9px;
  font-weight: 600;
  color: #172b4d;
  margin-bottom: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const DayTotal = styled.div`
  font-size: 16px;
  font-weight: 700;
  color: #172b4d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const TimeEntryRows = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
`;

const TimeEntryRow = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  align-items: center;
  min-height: 40px;
  margin-bottom: 8px;
  min-width: 0;
`;

const TimeInput = styled.div`
  position: relative;
  min-width: 0;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  animation: fadeInUp 0.5s ease-out;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
  
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  @keyframes pulse {
    0% {
      transform: scale(1);
      opacity: 1;
    }
    50% {
      transform: scale(1.2);
      opacity: 0.8;
    }
    100% {
      transform: scale(1);
      opacity: 1;
    }
  }
`;

const Input = styled.input`
  width: 100%;
  padding: 8px 12px;
  border: 2px solid #dfe1e6;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  box-sizing: border-box;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: all 0.3s ease;
  
  &:focus {
    border-color: #0052cc;
    border-width: 2px;
    outline: none;
    box-shadow: 0 0 0 2px rgba(0, 82, 204, 0.2);
    transform: scale(1.02);
  }
  
  &:disabled {
    background: #f4f5f7;
    color: #6b778c;
    cursor: not-allowed;
    border-color: #e1e5e9;
    border-width: 2px;
    font-weight: 400;
  }
  
  &.error {
    border-color: #d73a49 !important;
    background-color: #fff5f5 !important;
    color: #d73a49 !important;
  }
`;

const InfoIcon = styled.div`
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  color: #6b778c;
  cursor: pointer;
  
  &:hover {
    color: #0052cc;
  }
`;

const StatusLegends = styled.div`
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #e1e5e9;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ProjectEfforts = styled.div`
  color: #0052cc;
  font-size: 14px;
  font-weight: 500;
`;

const Legend = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #6b778c;
`;

const LegendDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${props => props.color};
`;

const OverallEfforts = styled.div`
  color: #0052cc;
  font-size: 14px;
  font-weight: 500;
`;

const ScrollIndicator = styled.div`
  position: fixed;
  right: 20px;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0, 82, 204, 0.9);
  color: white;
  padding: 8px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  z-index: 1000;
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
  
  &.visible {
    opacity: 1;
  }
`;

const ScrollToTopButton = styled.button`
  position: fixed;
  right: 20px;
  bottom: 20px;
  background: #0052cc;
  color: white;
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 82, 204, 0.3);
  transition: all 0.3s ease;
  z-index: 1000;
  opacity: 0;
  transform: translateY(20px);
  
  &:hover {
    background: #0747a6;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 82, 204, 0.4);
  }
  
  &.visible {
    opacity: 1;
    transform: translateY(0);
  }
`;

const TooltipCard = styled.div`
  position: fixed;
  background: white;
  border: 1px solid #dfe1e6;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 12px;
  z-index: 1000;
  min-width: 200px;
  max-width: 300px;
  font-size: 12px;
  color: #172b4d;
  margin-top: 4px;
`;

const TooltipTitle = styled.div`
  font-weight: 600;
  margin-bottom: 4px;
  color: #0052cc;
`;

const TooltipContent = styled.div`
  line-height: 1.4;
`;

const TooltipClose = styled.button`
  position: absolute;
  top: 4px;
  right: 4px;
  background: none;
  border: none;
  cursor: pointer;
  color: #6b778c;
  font-size: 14px;
  
  &:hover {
    color: #172b4d;
  }
`;

const ToolIcon = styled.div`
  color: #6b778c;
  cursor: pointer;
  margin-left: 4px;
  
  &:hover {
    color: #0052cc;
  }
`;

const SaveButton = styled.button`
  background: #36b37e;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  cursor: pointer;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
  margin-left: 8px;
  
  &:hover {
    background: #2d9d6b;
    transform: translateY(-1px);
  }
  
  &:disabled {
    background: #c1c7d0;
    cursor: not-allowed;
    transform: none;
  }
`;





const WeeklyTimesheet = React.forwardRef(({ 
  weekPeriod, 
  weekData, 
  onTimeEntry, 
  selectedProject, 
  weekTotal,
  projects,
  issues,
  selectedIssues,
  onProjectSelect,
  onIssueSelect,
  onQuickEntry,
  currentUser,
  isLoading,
  isLocked
}, ref) => {
  const [quickEntryValue, setQuickEntryValue] = useState('');
  const [quickEntryError, setQuickEntryError] = useState('');
  const [quickEntrySuccess, setQuickEntrySuccess] = useState('');
  const [timeEntries, setTimeEntries] = useState({});
  const [quickEntryApplied, setQuickEntryApplied] = useState(false);
  const [tooltipData, setTooltipData] = useState(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [showScrollIndicator, setShowScrollIndicator] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [inputValues, setInputValues] = useState({});
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [expandedProjects, setExpandedProjects] = useState({});
  const [holidays, setHolidays] = useState([]);
  const [holidayLegends, setHolidayLegends] = useState([]);
  const [isLoadingHolidays, setIsLoadingHolidays] = useState(false);
  const [tooltip, setTooltip] = useState({ show: false, text: '', x: 0, y: 0 });
  const [dataLoaded, setDataLoaded] = useState(false);
  const tooltipRef = useRef(null);
  const timesheetRef = useRef(null);

      // Expose methods to parent component via ref
  React.useImperativeHandle(ref, () => ({
    getTimeEntries: () => timeEntries,
    getInputValues: () => inputValues,
    clearWeekData: () => {
      setTimeEntries({});
      setInputValues({});
      setDataLoaded(false);
    },
    loadWeekData: (savedData) => {
      console.log('WeeklyTimesheet: Loading saved data:', savedData);
      
      if (savedData && savedData.timeEntries) {
        // Validate and clean time entries
        const validatedTimeEntries = {};
        const validatedInputValues = {};
        
        Object.entries(savedData.timeEntries).forEach(([key, value]) => {
          if (key && typeof value === 'number' && !isNaN(value) && value >= 0) {
            validatedTimeEntries[key] = value;
            // Convert hours to HH:MM format for input values
            validatedInputValues[key] = formatTimeInput(value);
          } else {
            console.warn('Invalid time entry found:', key, value);
          }
        });
        
        // Set both timeEntries and inputValues immediately
        setTimeEntries(validatedTimeEntries);
        setInputValues(validatedInputValues);
        setDataLoaded(true);
        
        console.log('Time entries loaded:', validatedTimeEntries);
        console.log('Input values converted from time entries:', validatedInputValues);
        
        // Force a re-render to ensure UI updates
        setTimeout(() => {
          console.log('WeeklyTimesheet: Data loading completed, current state:', {
            timeEntries: validatedTimeEntries,
            inputValues: validatedInputValues
          });
          
          // Dispatch event to notify data loading is complete
          window.dispatchEvent(new CustomEvent('timesheetDataLoaded', { 
            detail: { success: true, data: savedData } 
          }));
        }, 50);
      }
      
      // If inputValues are provided separately, use them (but prefer timeEntries conversion)
      if (savedData && savedData.inputValues && Object.keys(savedData.timeEntries || {}).length === 0) {
        // Validate and clean input values
        const validatedInputValues = {};
        Object.entries(savedData.inputValues).forEach(([key, value]) => {
          if (key && typeof value === 'string') {
            // Validate time format (HH:MM or empty)
            if (value === '' || /^([0-9]|0[0-9]|1[0-9]|2[0-3]):([0-5][0-9])$/.test(value)) {
              validatedInputValues[key] = value;
            } else {
              console.warn('Invalid input value format found:', key, value);
            }
          }
        });
        setInputValues(validatedInputValues);
        setDataLoaded(true);
        console.log('Input values loaded from saved data:', validatedInputValues);
        
        // Dispatch event to notify data loading is complete
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('timesheetDataLoaded', { 
            detail: { success: true, data: savedData } 
          }));
        }, 50);
      }
      
      // If no data provided, still mark as loaded to prevent infinite loading
      if (!savedData || (!savedData.timeEntries && !savedData.inputValues)) {
        setDataLoaded(true);
        console.log('WeeklyTimesheet: No saved data provided, marking as loaded');
      }
    },
    // Add method to get complete state snapshot
    getCompleteState: () => ({
      timeEntries: { ...timeEntries },
      inputValues: { ...inputValues },
      quickEntryValue: quickEntryValue,
      quickEntryApplied: quickEntryApplied
    }),
    
    // Add method to check if data is loaded
    isDataLoaded: () => dataLoaded,
    
    // Add method to force data reload
    forceDataReload: (savedData) => {
      console.log('WeeklyTimesheet: Force reloading data:', savedData);
      if (savedData) {
        loadWeekData(savedData);
      }
    },
    
    // Add method to check if component is ready and force data loading
    ensureDataLoaded: (savedData) => {
      console.log('WeeklyTimesheet: Ensuring data is loaded:', savedData);
      if (savedData) {
        // Force immediate data loading
        loadWeekData(savedData);
        
        // Also set a flag to indicate data should be loaded
        setDataLoaded(true);
        
        // Dispatch event to notify data loading is complete
        window.dispatchEvent(new CustomEvent('timesheetDataLoaded', { 
          detail: { success: true, data: savedData } 
        }));
      }
    },
    // Add method to restore complete state
    restoreCompleteState: (state) => {
      console.log('WeeklyTimesheet: Restoring complete state:', state);
      
      if (state.timeEntries) {
        setTimeEntries({ ...state.timeEntries });
        
        // Convert time entries to input values if inputValues are not provided
        if (!state.inputValues || Object.keys(state.inputValues).length === 0) {
          const convertedInputValues = {};
          Object.entries(state.timeEntries).forEach(([key, value]) => {
            convertedInputValues[key] = formatTimeInput(value);
          });
          setInputValues(convertedInputValues);
          console.log('Input values converted from time entries in restoreCompleteState:', convertedInputValues);
        }
      }
      
      if (state.inputValues) {
        setInputValues({ ...state.inputValues });
      }
      
      if (state.quickEntryValue !== undefined) {
        setQuickEntryValue(state.quickEntryValue);
      }
      if (state.quickEntryApplied !== undefined) {
        setQuickEntryApplied(state.quickEntryApplied);
      }
      
      // Force a re-render to ensure UI updates
      setTimeout(() => {
        console.log('WeeklyTimesheet: Complete state restoration completed, current state:', {
          timeEntries: timeEntries,
          inputValues: inputValues
        });
      }, 100);
    },
    // Add method to fill blanks with correct hours
    fillBlanksWithCorrectHours: (selectedIssues, weekPeriod) => {
      if (!selectedIssues || selectedIssues.length === 0) return;
      
      const weekDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
      const weekStart = weekPeriod.start;
      const newTimeEntries = { ...timeEntries };
      const newInputValues = { ...inputValues };
      
      selectedIssues.forEach(issue => {
        weekDays.forEach((day, index) => {
          const currentDate = new Date(weekStart);
          currentDate.setDate(weekStart.getDate() + index);
          const dateString = currentDate.toISOString().split('T')[0];
          const entryKey = `${issue.id}-${dateString}`;
          
          // Ensure entry exists (fill with 0 if missing)
          if (!(entryKey in newTimeEntries)) {
            newTimeEntries[entryKey] = 0;
          }
          
          // Ensure input value exists (convert from time entry if available, otherwise '00:00')
          if (!(entryKey in newInputValues)) {
            const timeEntry = newTimeEntries[entryKey];
            newInputValues[entryKey] = timeEntry > 0 ? formatTimeInput(timeEntry) : '00:00';
          }
        });
      });
      
      setTimeEntries(newTimeEntries);
      setInputValues(newInputValues);
      
      console.log('Blanks filled with correct hours:', {
        timeEntries: newTimeEntries,
        inputValues: newInputValues
      });
    },
    // Add method to synchronize data and ensure consistency
    synchronizeData: () => {
      const newTimeEntries = { ...timeEntries };
      const newInputValues = { ...inputValues };
      
      // Ensure all input values have corresponding time entries
      Object.keys(newInputValues).forEach(key => {
        if (!(key in newTimeEntries)) {
          const inputValue = newInputValues[key];
          const hours = inputValue === '' ? 0 : (validateTimeFormat(inputValue) ? parseTimeInput(inputValue) : 0);
          newTimeEntries[key] = hours;
        }
      });
      
      // Ensure all time entries have corresponding input values
      Object.keys(newTimeEntries).forEach(key => {
        if (!(key in newInputValues)) {
          const hours = newTimeEntries[key];
          newInputValues[key] = hours > 0 ? formatTimeInput(hours) : '00:00';
        } else {
          // Also update existing input values to match time entries
          const hours = newTimeEntries[key];
          const expectedInputValue = hours > 0 ? formatTimeInput(hours) : '00:00';
          if (newInputValues[key] !== expectedInputValue) {
            newInputValues[key] = expectedInputValue;
            console.log('Updated input value to match time entry:', { key, hours, expectedInputValue });
          }
        }
      });
      
      setTimeEntries(newTimeEntries);
      setInputValues(newInputValues);
      
      console.log('Data synchronized:', {
        timeEntries: newTimeEntries,
        inputValues: newInputValues
      });
    }
  }));
  

  // Add functions to calculate dynamic totals
  const calculateDayTotal = (day) => {
    const dayDate = day.toISOString().split('T')[0];
    let total = 0;
    
    // Sum all time entries for this specific day
    Object.keys(timeEntries).forEach(key => {
      if (key.endsWith(dayDate)) {
        total += timeEntries[key] || 0;
      }
    });
    
    return total;
  };

  const calculateOverallEfforts = () => {
    let total = 0;
    
    // Sum all time entries across all days EXCEPT weekends
    Object.keys(timeEntries).forEach(key => {
      const [issueId, dateStr] = key.split('-');
      const date = new Date(dateStr);
      const dayOfWeek = date.getDay();
      
      // Only include weekdays (Monday = 1, Tuesday = 2, ..., Friday = 5)
      if (dayOfWeek >= 1 && dayOfWeek <= 5) {
        total += timeEntries[key] || 0;
      }
    });
    
    return total;
  };

  // Update parent's weekData when timeEntries change
  useEffect(() => {
    console.log('timeEntries changed:', timeEntries);
    
    // Ensure inputValues are synchronized with timeEntries
    const newInputValues = { ...inputValues };
    let hasChanges = false;
    
    Object.entries(timeEntries).forEach(([key, value]) => {
      const currentInputValue = inputValues[key];
      const expectedInputValue = formatTimeInput(value);
      
      if (currentInputValue !== expectedInputValue) {
        newInputValues[key] = expectedInputValue;
        hasChanges = true;
        console.log('Syncing input value:', { key, value, currentInputValue, expectedInputValue });
      }
    });
    
    if (hasChanges) {
      setInputValues(newInputValues);
      console.log('Input values synchronized with time entries:', newInputValues);
    }
    
    // Update parent weekData with calculated totals
    if (Object.keys(timeEntries).length > 0) {
      const weekDays = getWeekDays();
      weekDays.forEach(day => {
        const dayTotal = calculateDayTotal(day);
        const dayAbbr = getDayAbbreviation(day);
        
        // Only update parent for weekdays (Monday to Friday)
        const dayOfWeek = day.getDay();
        if (dayOfWeek >= 1 && dayOfWeek <= 5) {
          console.log('Calling onTimeEntry:', { dayAbbr, dayTotal });
          if (onTimeEntry && typeof onTimeEntry === 'function') {
            onTimeEntry(dayAbbr, dayTotal);
          } else {
            console.warn('onTimeEntry is not a function:', onTimeEntry);
          }
        }
      });
    }
    
    // Dispatch event to notify parent of data changes
    if (Object.keys(timeEntries).length > 0) {
      window.dispatchEvent(new CustomEvent('timesheetDataChanged', { 
        detail: { 
          timeEntries: { ...timeEntries },
          inputValues: { ...inputValues },
          overallEfforts: calculateOverallEfforts(),
          projectEfforts: calculateProjectEfforts()
        } 
      }));
    }
  }, [timeEntries]);

  const getDynamicDayTotal = (day) => {
    const calculatedTotal = calculateDayTotal(day);
    return formatHours(calculatedTotal);
  };

  const getDynamicOverallEfforts = () => {
    const calculatedTotal = calculateOverallEfforts();
    return formatHours(calculatedTotal);
  };

  const getDynamicProjectEfforts = () => {
    let total = 0;
    Object.keys(timeEntries).forEach(key => {
      const [issueId, dateStr] = key.split('-');
      const date = new Date(dateStr);
      const dayOfWeek = date.getDay();
      const issue = issues.find(i => i.id === issueId);
      
      // Only include weekdays (Monday = 1, Tuesday = 2, ..., Friday = 5)
      if (issue && timeEntries[key] > 0 && dayOfWeek >= 1 && dayOfWeek <= 5) {
        total += timeEntries[key];
      }
    });
    return formatHours(total);
  };

  // Add function to calculate project efforts for event dispatching
  const calculateProjectEfforts = () => {
    let total = 0;
    Object.keys(timeEntries).forEach(key => {
      const [issueId, dateStr] = key.split('-');
      const date = new Date(dateStr);
      const dayOfWeek = date.getDay();
      const issue = issues.find(i => i.id === issueId);
      
      // Only include weekdays (Monday = 1, Tuesday = 2, ..., Friday = 5)
      if (issue && timeEntries[key] > 0 && dayOfWeek >= 1 && dayOfWeek <= 5) {
        total += timeEntries[key];
      }
    });
    return total; // Return raw hours for calculations
  };


  // Add refs for smooth scrolling
  const dayHeadersRef = useRef([]);
  const timeInputsRef = useRef([]);
  const scrollTimeout = useRef(null);

  // Add debug function for WeeklyTimesheet
  useEffect(() => {
    window.debugWeeklyTimesheet = () => {
      console.log('=== WeeklyTimesheet Debug Info ===');
      console.log('Current timeEntries:', timeEntries);
      console.log('Current inputValues:', inputValues);
      console.log('Selected issues:', selectedIssues);
      console.log('Week period:', weekPeriod);
      console.log('Projects:', projects);
      console.log('Issues:', issues);
      console.log('Holidays:', holidays);
      console.log('Quick entry value:', quickEntryValue);
      console.log('Quick entry applied:', quickEntryApplied);
      
      // Check for common issues
      const issues = [];
      if (Object.keys(timeEntries).length === 0) {
        issues.push('No time entries found');
      }
      if (selectedIssues.length === 0) {
        issues.push('No issues selected');
      }
      if (projects.length === 0) {
        issues.push('No projects loaded');
      }
      if (issues.length > 0) {
        console.warn('Potential issues detected:', issues);
      } else {
        console.log('No obvious issues detected');
      }
      
      return {
        timeEntries,
        inputValues,
        selectedIssues,
        weekPeriod,
        projects: projects.length,
        issues: issues.length,
        holidays: holidays.length,
        quickEntryValue,
        quickEntryApplied,
        detectedIssues: issues
      };
    };
    
    return () => {
      delete window.debugWeeklyTimesheet;
    };
  }, [timeEntries, inputValues, selectedIssues, weekPeriod, projects, issues, holidays, quickEntryValue, quickEntryApplied]);

  // Initialize refs for day headers and time inputs
  useEffect(() => {
    const weekDays = getWeekDays();
    dayHeadersRef.current = weekDays.map(() => React.createRef());
    timeInputsRef.current = weekDays.map(() => React.createRef());
  }, [weekPeriod]);

  // Debug week period changes - OPTIMIZED TO REDUCE PERFORMANCE IMPACT
  useEffect(() => {
    // Only log essential information to prevent performance issues
    if (process.env.NODE_ENV === 'development') {
      console.log('WeeklyTimesheet: Week period changed:', {
        start: weekPeriod?.start?.toISOString()?.split('T')[0],
        end: weekPeriod?.end?.toISOString()?.split('T')[0],
        projectsCount: projects?.length || 0,
        issuesCount: issues?.length || 0,
        selectedIssuesCount: selectedIssues?.length || 0
      });
    }
    
    // Throttle week period changes to prevent rapid successive updates
    const weekChangeTimeout = setTimeout(() => {
      // Only reset quick entry related state, preserve individual time entries
      setQuickEntryApplied(false);
      setQuickEntryValue('');
      setQuickEntryError('');
      setQuickEntrySuccess('');
      setDataLoaded(false); // Reset data loaded flag for new week
      console.log('WeeklyTimesheet: Week period change processed');
    }, 100);
    
    return () => clearTimeout(weekChangeTimeout);
  }, [weekPeriod?.start, weekPeriod?.end]); // Only trigger on actual week changes

  // Note: Week change handling is now consolidated in the previous useEffect to prevent duplicate operations

  // Fetch holidays - OPTIMIZED WITH DEBOUNCING
  useEffect(() => {
    // Debounce holiday fetching to prevent multiple simultaneous requests
    const debounceTimer = setTimeout(() => {
      const fetchHolidays = async () => {
        try {
          setIsLoadingHolidays(true);
          console.log('Fetching holidays for timesheet...');
          
          // Use the new enhanced getHolidaysForTimesheet API
          const result = await invoke('getHolidaysForTimesheet', {
            payload: {
              weekStart: weekPeriod.start.toISOString(),
              weekEnd: weekPeriod.end.toISOString()
            }
          });
          
          if (result && result.success && result.holidays) {
            setHolidays(result.holidays);
            console.log('Fetched timesheet holidays:', result.holidays.length, 'holidays');
          } else {
            console.error('Failed to fetch timesheet holidays:', result);
            // Fallback to basic holidays if getHolidaysForTimesheet fails
            const fallbackResult = await invoke('getHolidays');
            if (fallbackResult && fallbackResult.holidays) {
              setHolidays(fallbackResult.holidays);
            }
          }

          // Get holiday status legends using the new API (only once)
          if (holidayLegends.length === 0) {
            const legendsResult = await invoke('getHolidayStatusLegends');
            if (legendsResult && legendsResult.success && legendsResult.legends) {
              setHolidayLegends(legendsResult.legends);
              console.log('Fetched holiday legends:', legendsResult.legends.length, 'legends');
            }
          }
        } catch (error) {
          console.error('Error fetching holidays:', error);
          // Fallback to basic holidays if getUserHolidays fails
          try {
            const fallbackResult = await invoke('getHolidays');
            if (fallbackResult && fallbackResult.holidays) {
              setHolidays(fallbackResult.holidays);
            }
          } catch (fallbackError) {
            console.error('Error fetching fallback holidays:', fallbackError);
          }
        } finally {
          setIsLoadingHolidays(false);
        }
      };

      fetchHolidays();
    }, 200); // 200ms debounce to prevent rapid successive calls

    return () => clearTimeout(debounceTimer);
  }, [weekPeriod.start, weekPeriod.end]);

  // Close tooltip when clicking anywhere outside
  useEffect(() => {
    if (!tooltipData) return;
    const handleDocumentClick = () => {
      setTooltipData(null);
    };
    document.addEventListener('click', handleDocumentClick);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, [tooltipData]);



  // Add smooth scrolling effect when timesheet data changes
  useEffect(() => {
    if (timesheetRef.current) {
      const container = timesheetRef.current;
      
      // Smooth scroll to top when data changes
      container.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      
      const handleScroll = () => {
        const scrollTop = container.scrollTop;
        
        // Show scroll indicator when scrolling
        setShowScrollIndicator(true);
        
        // Show scroll-to-top button when scrolled down
        setShowScrollToTop(scrollTop > 100);
        
        // Hide scroll indicator after scrolling stops
        clearTimeout(scrollTimeout.current);
        scrollTimeout.current = setTimeout(() => {
          setShowScrollIndicator(false);
        }, 1000);
        
        // Apply smooth parallax effect to day headers
        dayHeadersRef.current.forEach((ref, index) => {
          if (ref.current) {
            const offset = scrollTop * 0.05 * (index + 1);
            ref.current.style.transform = `translateY(${offset}px)`;
          }
        });
        
        // Apply smooth movement to time inputs based on scroll position
        timeInputsRef.current.forEach((ref, index) => {
          if (ref.current) {
            const offset = scrollTop * 0.03 * (index + 1);
            ref.current.style.transform = `translateY(${offset}px)`;
          }
        });
      };
      
      container.addEventListener('scroll', handleScroll);
      return () => {
        container.removeEventListener('scroll', handleScroll);
        if (scrollTimeout.current) {
          clearTimeout(scrollTimeout.current);
        }
      };
    }
  }, [weekData, projects, issues, weekPeriod]);

  // Ensure data is properly displayed when component mounts or data changes
  useEffect(() => {
    console.log('WeeklyTimesheet: Data state changed:', {
      timeEntries: Object.keys(timeEntries).length,
      inputValues: Object.keys(inputValues).length,
      timeEntriesSample: Object.entries(timeEntries).slice(0, 3),
      inputValuesSample: Object.entries(inputValues).slice(0, 3)
    });
  }, [timeEntries, inputValues]);

  // Component mount effect - ensure data is properly initialized
  useEffect(() => {
    console.log('WeeklyTimesheet: Component mounted, current state:', {
      timeEntries: Object.keys(timeEntries).length,
      inputValues: Object.keys(inputValues).length,
      hasRef: !!ref
    });
    
    // If we have data but no visual indication, set dataLoaded to true
    if (Object.keys(timeEntries).length > 0 || Object.keys(inputValues).length > 0) {
      setDataLoaded(true);
      console.log('WeeklyTimesheet: Data detected on mount, setting dataLoaded to true');
    }
    
    // Dispatch event to notify that component is ready
    window.dispatchEvent(new CustomEvent('weeklyTimesheetReady', { 
      detail: { component: 'WeeklyTimesheet', ready: true } 
    }));
    
    console.log('WeeklyTimesheet: Component ready event dispatched');
  }, []); // Only run on mount

  const getWeekDays = () => {
    const days = [];
    
    // Ensure weekPeriod exists and has valid dates
    if (!weekPeriod || !weekPeriod.start) {
      console.warn('Week period not properly initialized, using current week');
      // Fallback to current week
      const today = new Date();
      const dayOfWeek = today.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // 0 = Sunday, 1 = Monday
      const monday = new Date(today);
      monday.setDate(today.getDate() - daysToMonday);
      
      for (let i = 0; i < 7; i++) {
        const day = new Date(monday);
        day.setDate(monday.getDate() + i);
        days.push(day);
      }
      return days;
    }
    
    try {
      const start = new Date(weekPeriod.start);
      if (isNaN(start.getTime())) {
        throw new Error('Invalid start date');
      }
      
      // Generate 7 days starting from the start date (should be Monday)
      for (let i = 0; i < 7; i++) {
        const day = new Date(start);
        day.setDate(start.getDate() + i);
        days.push(day);
      }
      
      return days;
    } catch (error) {
      console.error('Error parsing week period dates:', error);
      // Fallback to current week
      const today = new Date();
      const dayOfWeek = today.getDay();
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const monday = new Date(today);
      monday.setDate(today.getDate() - daysToMonday);
      
      for (let i = 0; i < 7; i++) {
        const day = new Date(monday);
        day.setDate(monday.getDate() + i);
        days.push(day);
      }
      return days;
    }
  };

  const formatHours = (hours) => {
    if (!hours || hours === 0) return '00:00';
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const formatTimeInput = (hours) => {
    if (!hours || hours === 0) return '00:00';
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const parseTimeInput = (value) => {
    if (!value) return 0;
    
    // Handle HH:MM format
    if (value.includes(':')) {
      const [hours, minutes] = value.split(':').map(Number);
      return hours + (minutes / 60);
    }
    
    // Handle decimal format (e.g., 8.5)
    return parseFloat(value) || 0;
  };

  const validateTimeFormat = (time) => {
    // Allow empty string
    if (!time || time === '') {
      return true;
    }
    
    // Allow partial input (e.g., "8", "8:", "8:3")
    if (time.length < 5) {
      return true;
    }
    
    // Full validation for complete HH:MM format
    const timeRegex = /^([0-9]|0[0-9]|1[0-9]|2[0-3]):([0-5][0-9])$/;
    if (!timeRegex.test(time)) {
      return false;
    }
    
    const [hours, minutes] = time.split(':').map(Number);
    if (hours > 24 || minutes > 59) {
      return false;
    }
    
    if (hours === 24 && minutes > 0) {
      return false;
    }
    
    return true;
  };

  const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(date.getDate() + days);
    return result;
  };

  const handleInputChange = (key, value) => {
    console.log('handleInputChange called:', { key, value });
    let processedValue = value;
    
    // Only allow numbers and colon
    const filteredValue = value.replace(/[^0-9:]/g, '');
    
    // Auto-fill colon after 2 digits (immediately)
    if (filteredValue.length === 2 && !filteredValue.includes(':')) {
      processedValue = filteredValue + ':';
    } else if (filteredValue.length > 2) {
      // If more than 2 digits, ensure colon is in correct position
      const hours = filteredValue.substring(0, 2);
      const minutes = filteredValue.substring(2).replace(':', '');
      processedValue = hours + ':' + minutes;
    } else {
      processedValue = filteredValue;
    }
    
    console.log('Processed value:', processedValue);
    
    // Allow up to 5 characters (HH:MM format) or partial input
    if (processedValue.length <= 5) {
      // Store the raw input value for backspace handling
      setInputValues(prev => ({
        ...prev,
        [key]: processedValue
      }));
      
      // Only update time entries if we have a complete valid time
      if (processedValue.length === 5 && validateTimeFormat(processedValue)) {
        const hours = parseTimeInput(processedValue);
        const newTimeEntries = {
          ...timeEntries,
          [key]: hours
        };
        
        console.log('Updating time entries:', { key, hours, newTimeEntries });
        setTimeEntries(newTimeEntries);
      } else if (processedValue === '') {
        // Clear time entry if input is empty
        const newTimeEntries = {
          ...timeEntries,
          [key]: 0
        };
        setTimeEntries(newTimeEntries);
      }
    }
  };

  const handleInputBlur = (key, value) => {
    // If input is empty, set to 00:00
    if (!value || value.length === 0) {
      setInputValues(prev => ({
        ...prev,
        [key]: '00:00'
      }));
      const newTimeEntries = {
        ...timeEntries,
        [key]: 0
      };
      setTimeEntries(newTimeEntries);
      return;
    }
    
    // If input is incomplete (less than 5 characters), try to complete it
    if (value.length < 5) {
      let completedValue = value;
      
      // If just a number, add :00
      if (/^\d{1,2}$/.test(value)) {
        const hours = value.padStart(2, '0');
        completedValue = `${hours}:00`;
      }
      // If has colon but no minutes, add 00
      else if (/^\d{1,2}:$/.test(value)) {
        const hours = value.replace(':', '').padStart(2, '0');
        completedValue = `${hours}:00`;
      }
      // If has colon and partial minutes, complete minutes
      else if (/^\d{1,2}:\d{1}$/.test(value)) {
        const [hours, minutes] = value.split(':');
        const paddedHours = hours.padStart(2, '0');
        const paddedMinutes = minutes.padStart(2, '0');
        completedValue = `${paddedHours}:${paddedMinutes}`;
      }
      
      // Validate the completed value
      if (validateTimeFormat(completedValue)) {
        setInputValues(prev => ({
          ...prev,
          [key]: completedValue
        }));
        const hours = parseTimeInput(completedValue);
        const newTimeEntries = {
          ...timeEntries,
          [key]: hours
        };
        setTimeEntries(newTimeEntries);
      } else {
        // If completion failed, reset to 00:00
        setInputValues(prev => ({
          ...prev,
          [key]: '00:00'
        }));
        const newTimeEntries = {
          ...timeEntries,
          [key]: 0
        };
        setTimeEntries(newTimeEntries);
      }
    }
    // If input is complete but invalid, reset to 00:00
    else if (!validateTimeFormat(value)) {
      setInputValues(prev => ({
        ...prev,
        [key]: '00:00'
      }));
      const newTimeEntries = {
        ...timeEntries,
        [key]: 0
      };
      setTimeEntries(newTimeEntries);
    }
  };

  const handleQuickEntry = () => {
    if (!quickEntryValue.trim()) {
      setQuickEntryError('Please enter a time value');
      return;
    }

    if (!validateTimeFormat(quickEntryValue)) {
      setQuickEntryError('Please enter time in HH:MM format (e.g., 08:30)');
      return;
    }

    const [hours, minutes] = quickEntryValue.split(':').map(Number);
    const totalHours = hours + (minutes / 60);
    
    if (totalHours > 24) {
      setQuickEntryError('Total hours cannot exceed 24');
      return;
    }

    // Check if any tasks are selected
    if (!selectedIssues || selectedIssues.length === 0) {
      setQuickEntryError('Please select at least one task');
      return;
    }

    // Apply quick entry to all selected tasks for the current week
    const weekDays = getWeekDays();
    const newTimeEntries = { ...timeEntries };

    selectedIssues.forEach(selectedIssue => {
      weekDays.forEach(day => {
        const isWeekendDay = isWeekend(day);
        if (!isWeekendDay) {
          const entryKey = `${selectedIssue.id}-${day.toISOString().split('T')[0]}`;
          const existingHours = newTimeEntries[entryKey] || 0;
          
          // Only apply quick entry if the cell is empty (0 hours) or has default value
          // This preserves individual time entries that users have manually entered
          if (existingHours === 0) {
            newTimeEntries[entryKey] = totalHours;
            console.log(`Quick entry applied to ${entryKey}: ${totalHours} hours`);
          } else {
            console.log(`Quick entry skipped ${entryKey}: existing hours = ${existingHours}`);
          }
        }
      });
    });

    setTimeEntries(newTimeEntries);

    setQuickEntryValue('');
    setQuickEntryError('');
    setQuickEntryApplied(true);
    
    // Count how many cells were actually updated
    let updatedCells = 0;
    selectedIssues.forEach(selectedIssue => {
      weekDays.forEach(day => {
        const isWeekendDay = isWeekend(day);
        if (!isWeekendDay) {
          const entryKey = `${selectedIssue.id}-${day.toISOString().split('T')[0]}`;
          const existingHours = timeEntries[entryKey] || 0;
          if (existingHours === 0) {
            updatedCells++;
          }
        }
      });
    });
    
    setQuickEntrySuccess(`Time entry of ${quickEntryValue} applied to ${updatedCells} empty cells across ${selectedIssues.length} selected task(s)`);
    
    // Show warning if some cells were skipped
    const totalPossibleCells = selectedIssues.length * weekDays.filter(day => !isWeekend(day)).length;
    if (updatedCells < totalPossibleCells) {
      const skippedCells = totalPossibleCells - updatedCells;
      setTimeout(() => {
        setQuickEntrySuccess(`Note: ${skippedCells} cells were skipped because they already have time entries`);
      }, 3000);
    }
    
    // Clear success message after 6 seconds
    setTimeout(() => {
      setQuickEntrySuccess('');
    }, 6000);
  };

  const handleQuickEntryChange = (e) => {
    let value = e.target.value;
    
    // Only allow numbers and colon
    const filteredValue = value.replace(/[^0-9:]/g, '');
    
    // Auto-fill colon after 2 digits (immediately)
    if (filteredValue.length === 2 && !filteredValue.includes(':')) {
      value = filteredValue + ':';
    } else if (filteredValue.length > 2) {
      // If more than 2 digits, ensure colon is in correct position
      const hours = filteredValue.substring(0, 2);
      const minutes = filteredValue.substring(2).replace(':', '');
      value = hours + ':' + minutes;
    } else {
      value = filteredValue;
    }
    
    // Limit to 5 characters (HH:MM format)
    if (value.length <= 5) {
      setQuickEntryValue(value);
    }
    
    if (quickEntryError) {
      setQuickEntryError('');
    }
    if (quickEntrySuccess) {
      setQuickEntrySuccess('');
    }
  };

  const resetQuickEntryState = () => {
    setQuickEntryApplied(false);
    setTimeEntries({});
    setInputValues({});
  };

  const handleTooltipShow = (item, event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    // Base desired position to the right of the icon
    let x = rect.right + 8;
    let y = rect.top;
    const tooltipWidth = 260; // approx
    const tooltipHeight = 120; // approx
    const padding = 8;
    // Clamp within viewport
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (x + tooltipWidth + padding > vw) {
      x = Math.max(padding, rect.left - tooltipWidth - 8);
    }
    if (y + tooltipHeight + padding > vh) {
      y = Math.max(padding, vh - tooltipHeight - padding);
    }
    setTooltipPosition({ x, y });
    setTooltipData(item);
  };

  // Removed Full Text hover tooltip functionality

  const handleTooltipClose = () => {
    setTooltipData(null);
  };



  const truncateText = (text, maxLength = 25) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const isWeekend = (date) => {
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday or Saturday
  };

  const isHoliday = (date) => {
    const dateString = date.toISOString().split('T')[0];
    return holidays.some(holiday => 
      holiday && holiday.date === dateString && holiday.isActive !== false
    );
  };

  const getHolidayName = (date) => {
    const dateString = date.toISOString().split('T')[0];
    const holiday = holidays.find(h => 
      h && h.date === dateString && h.isActive !== false
    );
    return holiday ? holiday.holidayName : null;
  };

  const getHolidayInfo = (date) => {
    const dateString = date.toISOString().split('T')[0];
    const holiday = holidays.find(h => 
      h && h.date === dateString && h.isActive !== false
    );
    return holiday ? {
      name: holiday.holidayName,
      country: holiday.country,
      region: holiday.region,
      color: '#4c9aff', // Better blue color
      backgroundColor: '#e6f3ff', // Better light blue background
      borderColor: '#4c9aff',
      icon: '🎉'
    } : null;
  };

  const getDayAbbreviation = (date) => {
    // Return 3-letter uppercase abbreviations to match weekData keys
    // Since weekPeriod starts from Monday, we need to map accordingly
    const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    return dayNames[date.getDay()];
  };

  const getFormattedDate = (date) => {
    try {
      return format(date, 'dd MMM yyyy');
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'Invalid date';
    }
  };

  const getWorkingHours = () => {
    return `8:30-6:00`;
  };

  const weekDays = getWeekDays();

  // Error boundary for invalid week data
  if (!weekDays || weekDays.length === 0) {
    return (
      <TimesheetContainer>
        <div style={{
          padding: '20px',
          textAlign: 'center',
          color: '#d73a49',
          background: '#ffebe6',
          border: '1px solid #ff8b8b',
          borderRadius: '8px'
        }}>
          <h3>Error Loading Timesheet</h3>
          <p>Unable to load week data. Please refresh the page or try again.</p>
          <button 
            onClick={() => window.location.reload()} 
            style={{
              background: '#0052cc',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Refresh Page
          </button>
        </div>
      </TimesheetContainer>
    );
  }

  return (
    <TimesheetContainer ref={timesheetRef}>


      {/* Active Filters Indicator - Only show for project search, not for checkbox selection */}
      {selectedProject && !selectedIssues?.length && (
        <div style={{
          background: '#e3f2fd',
          border: '1px solid #2196f3',
          borderRadius: '6px',
          padding: '12px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px'
        }}>
          <div style={{
            width: '16px',
            height: '16px',
            backgroundColor: '#2196f3',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontSize: '10px',
            fontWeight: 'bold'
          }}>
            i
          </div>
          <div style={{ fontSize: '13px', color: '#1976d2' }}>
            <strong>Active Filters:</strong>
            <span style={{ marginLeft: '8px' }}>
              Project: <strong>{selectedProject.name}</strong>
            </span>
            <span style={{ marginLeft: '8px', fontSize: '11px', opacity: '0.8' }}>
              (Showing filtered results only)
            </span>
          </div>
        </div>
      )}

      {/* Main Timesheet with Integrated Task List */}
      <TimesheetGrid ref={timesheetRef}>
        {/* Week Header */}
        <WeekHeader style={{ 
          display: 'grid', 
          gridTemplateColumns: '300px repeat(7, 1fr)', 
          gap: '0px',
          border: '2px solid #dfe1e6',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)'
        }}>
          <QuickEntryHeader style={{ 
            fontWeight: '600',
            color: '#172b4d'
          }}>
            {/* Quick Entry Section */}
            <div style={{
              background: 'white', 
              border: 'none', 
              borderRadius: '0', 
              padding: '12px', 
              marginBottom: '0',
              position: 'relative',
              zIndex: 1,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              <QuickEntryTitle style={{ 
                fontSize: '14px', 
                marginBottom: '6px', 
                fontWeight: 'bold',
                textAlign: 'left',
                color: '#172b4d'
              }}>
                Quick Entry:
              </QuickEntryTitle>
              <QuickEntryRow style={{ marginBottom: '2px' }}>
                <QuickEntryInput
                  type="text"
                  placeholder="HH:MM"
                  value={quickEntryValue}
                  onChange={handleQuickEntryChange}
                  onKeyDown={(e) => {
                    // Handle Enter key
                    if (e.key === 'Enter') {
                      handleQuickEntry();
                    }
                    
                    // Handle backspace to remove colon
                    if (e.key === 'Backspace' && quickEntryValue.length === 3 && quickEntryValue.endsWith(':')) {
                      e.preventDefault();
                      setQuickEntryValue(quickEntryValue.slice(0, -1));
                    }
                  }}
                  className={quickEntryError ? 'error' : ''}
                  disabled={isLoading}
                  style={{ fontSize: '12px', padding: '4px 8px', height: '24px', fontWeight: '600' }}
                />
                <QuickEntryButton 
                  onClick={handleQuickEntry}
                  disabled={!quickEntryValue.trim() || isLoading}
                  style={{ width: '24px', height: '24px' }}
                >
                  <FiCheck size={12} />
                </QuickEntryButton>
              </QuickEntryRow>
              {quickEntryError && <ErrorMessage style={{ fontSize: '10px', marginTop: '2px' }}>{quickEntryError}</ErrorMessage>}
              {quickEntrySuccess && <SuccessMessage style={{ fontSize: '10px', marginTop: '2px' }}>{quickEntrySuccess}</SuccessMessage>}
              <div style={{ fontSize: '9px', color: '#6b778c', marginTop: '4px', fontStyle: 'italic' }}>
                Note: Quick entry only fills empty cells, preserving individual entries
              </div>
              {quickEntryApplied && (
                <div style={{ marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ fontSize: '9px', color: '#36b37e' }}>
                    <span style={{ fontSize: '11px', fontWeight: 'bold' }}>✓</span> Applied
                  </span>
                </div>
              )}

            </div>
          </QuickEntryHeader>
                    {weekDays.map((day, index) => {
            const dayAbbr = getDayAbbreviation(day);
            const isWeekendDay = isWeekend(day);
            const isHolidayDay = isHoliday(day);
            const holidayName = getHolidayName(day);
            const holidayInfo = getHolidayInfo(day);
            const dynamicDayTotal = getDynamicDayTotal(day);
            const isLastDay = index === weekDays.length - 1;
            


            return (
              <DayHeader 
                key={index} 
                $isWeekend={isWeekendDay} 
                $isHoliday={isHolidayDay}
                ref={dayHeadersRef.current[index]} 
                style={{ 
                  backgroundColor: isHolidayDay ? '#f0f8ff' : (isWeekendDay ? '#f8f9fa' : '#f4f5f7'),
                  border: 'none',
                  borderRadius: '0',
                  boxShadow: isHolidayDay ? '0 2px 8px rgba(0, 82, 204, 0.15)' : 'none',
                  borderRight: isLastDay ? 'none' : '1px solid #e1e5e9',
                  animationDelay: `${index * 0.1}s`,
                  position: 'relative'
                }}
              >
                <DayName style={{ color: isHolidayDay ? '#4c9aff' : (isWeekendDay ? '#6b778c' : undefined) }}>
                  {dayAbbr}
                </DayName>
                <DayDate style={{ color: isHolidayDay ? '#4c9aff' : (isWeekendDay ? '#6b778c' : undefined) }}>{format(day, 'dd')}</DayDate>
                <WorkingHours>{getWorkingHours()}</WorkingHours>
                <DayTotal>{dynamicDayTotal}</DayTotal>
                
                {/* Weekend indicator removed - no badge or circle */}
              </DayHeader>
            );
          })}
        </WeekHeader>

        {/* Task Rows with Time Entry Boxes */}
        {(() => {
          // Selection Modes:
          // 1. Project Search: When a project is selected via search, show only that project and its issues
          // 2. Task Search: When a task is selected via search, show only that task and its project
          // 3. Task Checkbox: When tasks are selected via checkboxes, show ALL projects and tasks (selected ones highlighted)
          // 4. No Selection: Show all projects and tasks
          
          let filteredProjects = projects;
          let filteredIssues = issues;
          
          // Date-based filtering: Show tasks within week period or with no duration
          const weekStart = weekPeriod?.start ? new Date(weekPeriod.start) : null;
          const weekEnd = weekPeriod?.end ? new Date(weekPeriod.end) : null;
          
          if (weekStart && weekEnd) {
            // Filter issues based on date range and duration
            filteredIssues = issues.filter(issue => {
              const issueStartDate = issue.startDate ? new Date(issue.startDate) : null;
              const issueEndDate = issue.endDate ? new Date(issue.endDate) : null;
              
              // Always show tasks with no duration (no start/end dates)
              if (!issueStartDate && !issueEndDate) {
                return true;
              }
              
              // Show tasks that overlap with the selected week period
              if (issueStartDate && issueEndDate) {
                // Task has both start and end dates - check if it overlaps with week
                return (issueStartDate <= weekEnd && issueEndDate >= weekStart);
              } else if (issueStartDate) {
                // Task has only start date - check if it starts within or before the week
                return issueStartDate <= weekEnd;
              } else if (issueEndDate) {
                // Task has only end date - check if it ends within or after the week
                return issueEndDate >= weekStart;
              }
              
              return false;
            });
            
            // Update projects to only include those with filtered issues
            const projectKeysWithIssues = new Set(filteredIssues.map(issue => issue.projectKey));
            filteredProjects = projects.filter(project => projectKeysWithIssues.has(project.key));
            
            console.log('Date-based filtering applied:', {
              weekStart: weekStart.toISOString().split('T')[0],
              weekEnd: weekEnd.toISOString().split('T')[0],
              totalIssues: issues.length,
              filteredIssues: filteredIssues.length,
              totalProjects: projects.length,
              filteredProjects: filteredProjects.length
            });
          }
          
          // Mode 1: Project Search - Filter to show only selected project
          if (selectedProject && !selectedIssues?.length) {
            filteredProjects = [selectedProject];
            filteredIssues = issues.filter(issue => issue.projectKey === selectedProject.key);
            console.log('Project filter applied:', selectedProject.name, 'Issues found:', filteredIssues.length);
          }
          
          // Mode 2: Task Search - Filter to show only selected task and its project
          if (selectedIssues && selectedIssues.length > 0 && selectedProject) {
            filteredProjects = [selectedProject];
            filteredIssues = selectedIssues;
            console.log('Task filter applied:', selectedIssues[0].summary, 'Project:', selectedProject.name);
          }
          
          // Mode 3: Task Checkbox - Show all projects/tasks, don't filter
          if (selectedIssues && selectedIssues.length > 0 && !selectedProject) {
            console.log('Task selection applied:', selectedIssues.length, 'tasks selected - showing all projects/tasks');
          }
          
          console.log('Filtered results:', {
            projects: filteredProjects.length,
            issues: filteredIssues.length,
            selectedProject: selectedProject?.name,
            selectedIssuesCount: selectedIssues?.length
          });
          
          const visibleProjects = showAllProjects ? filteredProjects : filteredProjects.slice(0, 2);
          const hasMoreProjects = filteredProjects.length > 2;
          
          return (
            <>
              {visibleProjects.map((project) => {
                // Get issues for this specific project based on selection mode and date filtering
                let projectIssues;
                if (selectedProject && selectedIssues?.length > 0) {
                  // Mode 2: Task Search - show only the selected task
                  projectIssues = filteredIssues.filter(issue => issue.projectKey === project.key);
                } else if (selectedProject && !selectedIssues?.length) {
                  // Mode 1: Project Search - show only issues for the selected project (already date-filtered)
                  projectIssues = filteredIssues.filter(issue => issue.projectKey === project.key);
                } else {
                  // Mode 3: Task Checkbox or No Selection - show date-filtered issues for this project
                  projectIssues = filteredIssues.filter(issue => issue.projectKey === project.key);
                }
                
                // If no issues for this project, skip it
                if (projectIssues.length === 0) return null;
                
                const isExpanded = expandedProjects[project.id] || false;
                const visibleIssues = isExpanded ? projectIssues : projectIssues.slice(0, 2);
                const hasMoreTasks = projectIssues.length > 2;
                
                return (
                  <div key={project.id} style={{ marginBottom: '16px' }}>
                    {/* Project Header Row */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '300px repeat(7, 1fr)',
                      gap: '8px',
                      marginBottom: '12px'
                    }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '8px 12px',
                        background: '#f4f5f7',
                        border: '1px solid #dfe1e6',
                        borderRadius: '6px',
                        fontWeight: '600',
                        color: '#172b4d',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
                      }}>
                        <div style={{
                          width: '12px',
                          height: '12px',
                          backgroundColor: '#6b778c',
                          borderRadius: '50%'
                        }}></div>
                        <span>
                          {truncateText(project.name)} ({project.key})
                        </span>
                      </div>
                                              {weekDays.map((day, dayIndex) => (
                          <div key={`project-header-${dayIndex}`} style={{
                            padding: '8px',
                            background: 'transparent',
                            border: 'none',
                            borderRadius: '4px',
                            textAlign: 'center',
                            fontSize: '12px',
                            color: 'transparent'
                          }}>
                             
                          </div>
                        ))}
                    </div>
                    
                    {/* Task Rows */}
                    {visibleIssues.map((issue) => {
                      const isSelectedTask = selectedIssues && selectedIssues.find(selected => selected.id === issue.id);
                      return (
                      <div key={issue.id} style={{
                        display: 'grid',
                        gridTemplateColumns: '300px repeat(7, 1fr)',
                        gap: '0px',
                        marginBottom: '8px',
                        alignItems: 'center',
                        border: '2px solid #dfe1e6',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)',
                        opacity: isSelectedTask ? 1 : 0.5,
                        backgroundColor: isSelectedTask ? 'transparent' : '#f8f9fa'
                      }}>
                        {/* Task Info */}
                        <ProjectItem style={{
                          margin: '0',
                          padding: '12px',
                          background: isSelectedTask ? 'white' : '#f8f9fa',
                          border: 'none',
                          borderRadius: '0',
                          minHeight: '40px',
                          boxShadow: 'none',
                          borderRight: '2px solid #dfe1e6',
                          opacity: isSelectedTask ? 1 : 0.7
                        }}>
                          <ProjectCheckbox 
                            type="checkbox" 
                            checked={selectedIssues && selectedIssues.find(selected => selected.id === issue.id)} 
                            onChange={() => onIssueSelect(issue)}
                            style={{ marginTop: '2px' }}
                          />
                          <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <ProjectName>
                              {truncateText(issue.summary)}
                            </ProjectName>
                            <TaskDates>
                              {issue.startDate && issue.endDate ? 
                                (() => {
                                  try {
                                    const startDate = new Date(issue.startDate);
                                    const endDate = new Date(issue.endDate);
                                    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                                      return 'Invalid dates';
                                    }
                                    return `${format(startDate, 'MMM dd')} - ${format(endDate, 'MMM dd, yyyy')}`;
                                  } catch (error) {
                                    console.error('Date parsing error:', error);
                                    return 'Date parsing error';
                                  }
                                })() : 
                                (() => {
                                  // Show the actual creation date followed by " - NA"
                                  if (issue.startDate) {
                                    try {
                                      const createdDate = new Date(issue.startDate);
                                      if (!isNaN(createdDate.getTime())) {
                                        return `${format(createdDate, 'MMM dd, yyyy')} - NA`;
                                      }
                                    } catch (error) {
                                      console.error('Error parsing created date:', error);
                                    }
                                  }
                                  return 'Created Date - NA';
                                })()
                              }
                            </TaskDates>
                          </div>
                          <ToolIcon onClick={(e) => { e.stopPropagation(); handleTooltipShow({ 
                            type: 'task',
                            projectName: project.name,
                            taskName: issue.summary
                          }, e); }}>
                            <FiTool size={14} />
                          </ToolIcon>
                          <ProjectIcon>
                            <FiInfo size={16} />
                          </ProjectIcon>
                          <ProjectIcon>
                            <FiSettings size={16} />
                          </ProjectIcon>
                        </ProjectItem>
                        
                        {/* Time Entry Boxes */}
                        {weekDays.map((day, dayIndex) => {
                          const isWeekendDay = isWeekend(day);
                          const isHolidayDay = isHoliday(day);
                          const isNonWorkingDay = isWeekendDay || isHolidayDay;
                          const isSelectedTask = selectedIssues && selectedIssues.find(selected => selected.id === issue.id);
                          // Only allow interaction with selected tasks
                          const entryKey = `${issue.id}-${day.toISOString().split('T')[0]}`;
                          const currentValue = timeEntries[entryKey] || 0;
                          const rawInputValue = inputValues[entryKey];
                          const displayValue = rawInputValue !== undefined ? rawInputValue : formatHours(currentValue);
                          
                          // Debug logging for saved entries
                          if (currentValue > 0 || rawInputValue) {
                            console.log(`Debug: Entry ${entryKey}:`, {
                              currentValue,
                              rawInputValue,
                              displayValue,
                              hasTimeEntry: entryKey in timeEntries,
                              hasInputValue: entryKey in inputValues
                            });
                          }
                          
                          const holidayInfo = getHolidayInfo(day);
                          

                          const isLastDay = dayIndex === weekDays.length - 1;

                          return (
                            <TimeInput 
                              key={dayIndex} 
                              ref={timeInputsRef.current[dayIndex]} 
                              style={{
                                borderRight: isLastDay ? 'none' : '1px solid #e1e5e9',
                                padding: '8px 4px',
                                background: isHolidayDay ? '#f0f8ff' : (isWeekendDay ? '#f8f9fa' : 'transparent'),
                                animationDelay: `${dayIndex * 0.05}s`,
                                position: 'relative'
                              }}
                            >
                              <Input
                                type="text"
                                placeholder="HH:MM"
                                value={displayValue}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  
                                  // Auto-add colon after 2 digits
                                  let processedValue = value;
                                  if (value.length === 2 && !value.includes(':')) {
                                    processedValue = value + ':';
                                  }
                                  
                                  // Limit to 5 characters (HH:MM format)
                                  if (processedValue.length <= 5) {
                                    handleInputChange(entryKey, processedValue);
                                  }
                                }}
                                onFocus={(e) => {
                                  // Auto-select text when focusing on input
                                  e.target.select();
                                  
                                  // Add focus styling
                                  e.target.style.borderColor = '#0052cc';
                                  e.target.style.boxShadow = '0 0 0 2px rgba(0, 82, 204, 0.2)';
                                }}
                                onBlur={(e) => {
                                  // Reset focus styling
                                  e.target.style.borderColor = isHolidayDay ? '#4c9aff' : (isSelectedTask ? '#0052cc' : '#dfe1e6');
                                  e.target.style.boxShadow = 'none';
                                  
                                  // Handle input blur logic
                                  handleInputBlur(entryKey, inputValues[entryKey]);
                                }}
                                onKeyDown={(e) => {
                                  // Handle Enter key to save and move to next cell
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    // Move focus to next input
                                    const nextIndex = dayIndex + 1;
                                    if (nextIndex < weekDays.length) {
                                      const nextInput = timeInputsRef.current[nextIndex];
                                      if (nextInput && nextInput.querySelector('input')) {
                                        nextInput.querySelector('input').focus();
                                      }
                                    }
                                  }
                                  
                                  // Handle Tab key to move to next cell
                                  if (e.key === 'Tab') {
                                    // Let default Tab behavior work
                                  }
                                  
                                  // Handle arrow keys for navigation
                                  if (e.key === 'ArrowRight') {
                                    e.preventDefault();
                                    const nextIndex = dayIndex + 1;
                                    if (nextIndex < weekDays.length) {
                                      const nextInput = timeInputsRef.current[nextIndex];
                                      if (nextInput && nextInput.querySelector('input')) {
                                        nextInput.querySelector('input').focus();
                                      }
                                    }
                                  }
                                  
                                  if (e.key === 'ArrowLeft') {
                                    e.preventDefault();
                                    const prevIndex = dayIndex - 1;
                                    if (prevIndex >= 0) {
                                      const prevInput = timeInputsRef.current[prevIndex];
                                      if (prevInput && prevInput.querySelector('input')) {
                                        prevInput.querySelector('input').focus();
                                      }
                                    }
                                  }
                                  
                                  // Handle backspace to remove colon (same as Quick Entry)
                                  if (e.key === 'Backspace' && displayValue.length === 3 && displayValue.endsWith(':')) {
                                    e.preventDefault();
                                    const newValue = displayValue.slice(0, -1);
                                    handleInputChange(entryKey, newValue);
                                  }
                                }}
                                // Disable for non-selected tasks, locked timesheet, holidays, and weekends
                                disabled={!!isLocked || isHolidayDay || isWeekendDay || !isSelectedTask}
                                className={rawInputValue && !validateTimeFormat(rawInputValue) ? 'error' : ''}
                                style={{
                                  borderColor: isHolidayDay ? '#4c9aff' : (isSelectedTask ? '#0052cc' : '#dfe1e6'),
                                  color: isHolidayDay ? '#4c9aff' : (isSelectedTask ? '#172b4d' : '#9ca3af'),
                                  backgroundColor: isHolidayDay ? '#e6f3ff' : (isWeekendDay ? '#f8f9fa' : (isSelectedTask ? 'white' : '#f3f4f6')),
                                  fontSize: '12px',
                                  padding: '4px 6px',
                                  height: '28px',
                                  textAlign: 'center',
                                  transition: 'all 0.2s ease',
                                  cursor: isSelectedTask ? 'text' : 'not-allowed'
                                }}
                                title={isHolidayDay ? `${holidayName} - Holiday` : (isWeekendDay ? 'Weekend - No entry allowed' : (!isSelectedTask ? 'Task not selected - Select task to enable time entry' : 'Enter hours (HH:MM format) - Press Enter to save'))}
                                                              />
                                
                                {/* Format hint removed as requested */}
                                
                                {/* Info Icon - Only for selected tasks */}
                              {!isNonWorkingDay && isSelectedTask && (
                                <InfoIcon>
                                  <FiInfo size={12} />
                                </InfoIcon>
                              )}
                            </TimeInput>
                          );
                        })}
                      </div>
                      );
                    })}
                    
                    {/* Show More Tasks Button */}
                    {hasMoreTasks && (
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '300px repeat(7, 1fr)',
                        gap: '8px',
                        marginBottom: '8px'
                      }}>
                        <div style={{
                          padding: '4px 8px',
                          textAlign: 'left',
                          cursor: 'pointer',
                          color: '#0052cc',
                          fontSize: '11px',
                          fontWeight: '400',
                          textDecoration: 'underline',
                          background: 'transparent',
                          border: 'none'
                        }} onClick={() => setExpandedProjects(prev => ({
                          ...prev,
                          [project.id]: !prev[project.id]
                        }))}>
                          {isExpanded ? 'Show Less' : `Show ${projectIssues.length - 2} More Tasks`}
                        </div>
                        {weekDays.map((day, dayIndex) => (
                          <div key={`show-more-tasks-${dayIndex}`} style={{
                            padding: '4px 8px',
                            background: 'transparent',
                            border: 'none'
                          }}></div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
              
              {/* Show More Projects Button */}
              {hasMoreProjects && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '300px repeat(7, 1fr)',
                  gap: '8px',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    padding: '4px 8px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: '#0052cc',
                    fontSize: '11px',
                    fontWeight: '400',
                    textDecoration: 'underline',
                    background: 'transparent',
                    border: 'none'
                  }} onClick={() => setShowAllProjects(!showAllProjects)}>
                    {showAllProjects ? 'Show Less Projects' : `Show ${filteredProjects.length - 2} More Projects`}
                  </div>
                  {weekDays.map((day, dayIndex) => (
                    <div key={`show-more-projects-${dayIndex}`} style={{
                      padding: '4px 8px',
                      background: 'transparent',
                      border: 'none'
                    }}></div>
                  ))}
                </div>
              )}
              
              {/* No Results Message */}
              {filteredProjects.length === 0 && (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '300px repeat(7, 1fr)',
                  gap: '8px',
                  marginBottom: '16px',
                  alignItems: 'center'
                }}>
                  <div style={{
                    padding: '20px',
                    textAlign: 'center',
                    color: '#6b778c',
                    fontSize: '14px',
                    background: '#f8f9fa',
                    border: '2px dashed #dfe1e6',
                    borderRadius: '6px',
                    gridColumn: '1 / -1'
                  }}>
                    <div style={{ marginBottom: '8px' }}>
                      <span style={{ fontSize: '18px' }}>🔍</span>
                    </div>
                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                      No projects or tasks found
                    </div>
                    <div style={{ fontSize: '12px', opacity: '0.8' }}>
                      Try adjusting your search criteria or clear the filters
                    </div>
                  </div>
                </div>
              )}
            </>
          );
        })()}
      </TimesheetGrid>

      <StatusLegends>
        {/* Project Efforts Section */}
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#172b4d',
            marginBottom: '12px',
            borderBottom: '2px solid #dfe1e6',
            paddingBottom: '8px'
          }}>
            This Week Efforts Summary
          </div>
          
          {/* Project-wise Efforts */}
          {(() => {
            const projectEfforts = {};
            
            // Calculate efforts for each project
            Object.keys(timeEntries).forEach(key => {
              const [issueId, date] = key.split('-');
              const issue = issues.find(i => i.id === issueId);
              if (issue && timeEntries[key] > 0) {
                const projectKey = issue.projectKey;
                if (!projectEfforts[projectKey]) {
                  projectEfforts[projectKey] = 0;
                }
                projectEfforts[projectKey] += timeEntries[key];
              }
            });
            
            // Get project names
            const projectNames = {};
            projects.forEach(project => {
              projectNames[project.key] = project.name;
            });
            
            return (
              <div style={{ marginBottom: '16px' }}>
                {Object.keys(projectEfforts).length > 0 ? (
                  Object.entries(projectEfforts).map(([projectKey, hours]) => (
                    <div key={projectKey} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      marginBottom: '6px',
                      background: '#f8f9fa',
                      border: '1px solid #e1e5e9',
                      borderRadius: '6px',
                      fontSize: '13px'
                    }}>
                                             <span style={{ color: '#172b4d', fontWeight: '700' }}>
                         {projectNames[projectKey] || projectKey} :
                       </span>
                      <span style={{ color: '#0052cc', fontWeight: '600' }}>
                        {formatHours(hours)}
                      </span>
                    </div>
                  ))
                ) : (
                  <div style={{
                    padding: '12px',
                    textAlign: 'center',
                    color: '#6b778c',
                    fontSize: '13px',
                    background: '#f8f9fa',
                    border: '1px dashed #dfe1e6',
                    borderRadius: '6px'
                  }}>
                    No time entries recorded this week
                  </div>
                )}
              </div>
            );
          })()}
        </div>
        
        {/* Status Legend */}
        <Legend>
          {holidayLegends.map((legend) => (
            <LegendItem key={legend.id}>
              <LegendDot color={legend.color} />
              <span>{legend.label}</span>
            </LegendItem>
          ))}
        </Legend>
        
        {/* Overall Efforts Badge */}
        <OverallEfforts style={{
          background: '#0052cc',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '20px',
          fontWeight: '600',
          fontSize: '14px',
          boxShadow: '0 2px 8px rgba(0, 82, 204, 0.3)',
          border: '2px solid #0747a6'
        }}>
          Overall Efforts - {getDynamicOverallEfforts()}
        </OverallEfforts>
        

      </StatusLegends>

      {tooltipData && (
        <TooltipCard 
          style={{ 
            left: tooltipPosition.x, 
            top: tooltipPosition.y,
            minWidth: '220px'
          }}
          onClick={(e) => e.stopPropagation()}
          ref={tooltipRef}
        >
          <TooltipClose onClick={handleTooltipClose}>×</TooltipClose>
          <TooltipTitle>Task Info</TooltipTitle>
          <TooltipContent>
            <>
              <div><strong>Project Name:</strong> {tooltipData.projectName}</div>
              <div><strong>Task Name:</strong> {tooltipData.taskName}</div>
            </>
          </TooltipContent>
        </TooltipCard>
      )}
      
      {/* Scroll Indicator */}
      <ScrollIndicator className={showScrollIndicator ? 'visible' : ''}>
        Scroll: {Math.round((timesheetRef.current?.scrollTop || 0) / (timesheetRef.current?.scrollHeight || 1) * 100)}%
      </ScrollIndicator>
      
      {/* Scroll to Top Button */}
      <ScrollToTopButton 
        className={showScrollToTop ? 'visible' : ''}
        onClick={() => {
          if (timesheetRef.current) {
            timesheetRef.current.scrollTo({
              top: 0,
              behavior: 'smooth'
            });
          }
        }}
        title="Scroll to top"
      >
        ↑
      </ScrollToTopButton>
    </TimesheetContainer>
  );
});

export default WeeklyTimesheet;

// Weekend badge component removed - no longer needed
