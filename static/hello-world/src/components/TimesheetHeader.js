import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { format } from 'date-fns';
import { FiChevronDown, FiCalendar, FiFileText, FiClock, FiEdit3, FiRefreshCw } from 'react-icons/fi';
import { invoke } from '@forge/bridge';

const HeaderContainer = styled.div`
  background: white;
  border-bottom: 1px solid #e1e5e9;
  padding: 0 16px;
  overflow: hidden;
  min-width: 0;
  
  @keyframes fadeInOut {
    0% { opacity: 0; transform: translateY(-10px); }
    20% { opacity: 1; transform: translateY(0); }
    80% { opacity: 1; transform: translateY(0); }
    100% { opacity: 0; transform: translateY(-10px); }
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

const TopTabs = styled.div`
  display: flex;
  border-bottom: 1px solid #e1e5e9;
`;

const Tab = styled.div`
  padding: 6px 12px;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  color: ${props => props.$active ? '#172b4d' : '#6b778c'};
  font-weight: ${props => props.$active ? '600' : '400'};
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  transition: all 0.2s ease;
  user-select: none;
  position: relative;
  z-index: 1;
  
  &:hover {
    color: #0052cc;
    background: rgba(0, 82, 204, 0.05);
  }
  
  &:active {
    transform: translateY(1px);
  }
  
  ${props => props.$active && `
    border-bottom-color: #0052cc;
    background: rgba(0, 82, 204, 0.05);
  `}
  
  ${props => props.$disabled && `
    cursor: not-allowed;
    opacity: 0.6;
    pointer-events: none;
  `}
`;

const TabIcon = styled.div`
  color: #0052cc;
  display: flex;
  align-items: center;
  font-size: 14px;
`;

const MainHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  overflow: hidden;
  min-width: 0;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  overflow: hidden;
  min-width: 0;
  flex: 1;
`;

const HeaderTitle = styled.h1`
  font-size: 16px;
  font-weight: 600;
  color: #172b4d;
  margin: 0;
`;

const WeekPeriod = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 4px 8px;
  border: 1px solid #dfe1e6;
  border-radius: 4px;
  background: white;
  transition: all 0.2s ease;
  user-select: none;
  
  &:hover {
    border-color: #0052cc;
    background: #f8f9fa;
  }
  
  ${props => props.$isOpen && `
    border-color: #0052cc;
    background: #f0f7ff;
    box-shadow: 0 0 0 2px rgba(0, 82, 204, 0.1);
  `}
  
  ${props => props.$hasCustomWeek && `
    border-color: #36b37e;
    background: #f0fff4;
    box-shadow: 0 0 0 2px rgba(54, 179, 126, 0.1);
  `}
`;

const WeekPeriodText = styled.span`
  font-size: 12px;
  color: #172b4d;
  font-weight: 600;
`;

const WeekPeriodLabel = styled.span`
  font-size: 12px;
  color: #172b4d;
  font-weight: 600;
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  overflow: hidden;
  min-width: 0;
  justify-content: flex-end;
`;

const WeekTotal = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #d73a49;
`;

const TotalHours = styled.span`
  font-weight: 600;
  color: #d73a49;
`;

const ExpectedHours = styled.span`
  color: #d73a49;
`;

const ClockIcon = styled.div`
  color: #d73a49;
  display: flex;
  align-items: center;
  font-size: 12px;
`;

const Status = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #172b4d;
`;

const StatusLabel = styled.span`
  color: #172b4d;
`;

const StatusValue = styled.span`
  color: #0052cc;
  font-weight: 600;
`;

const WeekPickerBackdrop = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: transparent;
  z-index: 999998;
`;

const WeekPicker = styled.div`
  position: fixed;
  top: ${props => props.$top}px;
  left: ${props => props.$left}px;
  background: white;
  border: 1px solid #dfe1e6;
  border-radius: 6px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 999999;
  padding: 8px;
  width: 320px;
  margin-top: 2px;
  opacity: 1;
  transform: translateY(0);
  transition: all 0.2s ease;
  animation: slideDown 0.2s ease-out;
  pointer-events: auto;
  
  @keyframes slideDown {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const WeekPickerHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
`;

const WeekPickerInstructions = styled.div`
  font-size: 10px;
  font-weight: 600;
  color: #6b778c;
  margin-bottom: 6px;
  text-align: center;
  line-height: 1.3;
  padding: 4px;
  background: #f8f9fa;
  border-radius: 3px;
`;

const WeekPickerTitle = styled.h3`
  font-size: 12px;
  font-weight: 600;
  margin: 0;
  color: #172b4d;
`;

const WeekPickerClose = styled.button`
  background: none;
  border: none;
  font-size: 14px;
  cursor: pointer;
  color: #6b778c;
  padding: 1px;
  border-radius: 2px;
  transition: all 0.2s ease;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #f4f5f7;
    color: #172b4d;
  }
`;

const WeekPickerGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  margin-top: 2px;
`;

const WeekDay = styled.div`
  text-align: center;
  padding: 4px;
  border-radius: 3px;
  cursor: pointer;
  font-size: 10px;
  font-weight: 600;
  
  &:hover {
    background: #f4f5f7;
  }
  
  ${props => props.selected && `
    background: #0052cc;
    color: white;
  `}
`;

const CalendarGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  margin-top: 2px;
`;

const CalendarHeader = styled.div`
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 1px;
  margin-bottom: 4px;
`;

const CalendarHeaderDay = styled.div`
  text-align: center;
  padding: 3px 1px;
  font-size: 9px;
  font-weight: 600;
  color: #6b778c;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const CalendarDay = styled.div`
  text-align: center;
  padding: 4px 1px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 600;
  min-height: 22px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  border: 1px solid transparent;
  aspect-ratio: 1;
  position: relative;
  
  &:hover {
    background: ${props => props.isHoliday ? '#d1e7ff' : '#f0f7ff'};
    border-color: ${props => props.isHoliday ? '#4c9aff' : '#0052cc'};
    transform: scale(1.02);
  }
  
  ${props => props.otherMonth && `
    color: #c1c7d0;
    background: transparent;
    opacity: 0.4;
  `}
  
  ${props => props.today && `
    background: #deebff;
    color: #0052cc;
    font-weight: 700;
    border-color: #0052cc;
  `}
  
  ${props => props.isWeekend && props.day.getMonth() === props.currentMonth.getMonth() && `
    background: #f8f9fa;
    color: #6b778c;
    font-weight: 600;
  `}
  
  ${props => props.isWeekday && props.day.getMonth() === props.currentMonth.getMonth() && `
    background: #fff3e0;
    color: #ff8b00;
    font-weight: 600;
  `}
  
  ${props => props.isHoliday && `
    background: #e6f3ff !important;
    color: #4c9aff !important;
    font-weight: 600;
  `}
  
  ${props => props.isSelectedWeek && `
    background: #0052cc;
    color: white;
    font-weight: 700;
    border-color: #0052cc;
    box-shadow: 0 1px 4px rgba(0, 82, 204, 0.2);
    transform: scale(1.05);
    z-index: 2;
  `}
  
  ${props => props.isHoliday && props.isSelectedWeek && `
    background: #4c9aff !important;
    color: white !important;
    font-weight: 700;
    border-color: #4c9aff;
    box-shadow: 0 1px 4px rgba(76, 154, 255, 0.2);
    transform: scale(1.05);
    z-index: 2;
  `}
  
  ${props => props.isWeekend && props.isSelectedWeek && `
    background: #6b778c !important;
    color: white !important;
    font-weight: 700;
    border-color: #6b778c;
    box-shadow: 0 1px 4px rgba(107, 119, 140, 0.2);
    transform: scale(1.05);
    z-index: 2;
  `}
`;

const HolidayTooltip = styled.div`
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: #172b4d;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  white-space: nowrap;
  z-index: 1000;
  opacity: 0;
  visibility: hidden;
  transition: all 0.2s ease;
  margin-bottom: 4px;
  
  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 4px solid transparent;
    border-top-color: #172b4d;
  }
  
  ${props => props.$show && `
    opacity: 1;
    visibility: visible;
  `}
`;

const CalendarNavigation = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  gap: 8px;
  padding: 6px;
  background: #f8f9fa;
  border-radius: 6px;
  border: 1px solid #e1e5e9;
  
  @media (max-width: 600px) {
    flex-direction: column;
    gap: 8px;
    padding: 12px;
  }
`;

const CalendarNavLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  
  @media (max-width: 600px) {
    order: 2;
    width: 100%;
    justify-content: center;
  }
`;

const CalendarNavCenter = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 1;
  justify-content: center;
  
  @media (max-width: 600px) {
    order: 1;
    width: 100%;
    justify-content: center;
  }
`;

const CalendarNavButton = styled.button`
  background: white;
  border: 1px solid #dfe1e6;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  color: #6b778c;
  font-size: 11px;
  font-weight: 700;
  transition: all 0.2s ease;
  position: relative;
  min-width: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #f4f5f7;
    color: #172b4d;
    border-color: #0052cc;
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  &:active {
    transform: translateY(0) scale(0.95);
  }
  
  @media (max-width: 600px) {
    min-width: 40px;
    padding: 8px 12px;
    font-size: 14px;
  }
`;

const CalendarMonthYear = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 700;
  color: #172b4d;
  padding: 3px 6px;
  border-radius: 4px;
  background: #f0f7ff;
  border: 1px solid #0052cc;
  position: relative;
`;

const MonthYearLabel = styled.span`
  text-transform: capitalize;
  color: #6b778c;
  font-weight: 500;
  font-size: 9px;
`;

const MonthYearSelect = styled.select`
  background: white;
  border: 1px solid #dfe1e6;
  border-radius: 4px;
  padding: 3px 6px;
  font-size: 10px;
  font-weight: 600;
  color: #172b4d;
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 60px;
  
  &:hover {
    border-color: #0052cc;
    background: #f8f9fa;
  }
  
  &:focus {
    outline: none;
    border-color: #0052cc;
    box-shadow: 0 0 0 2px rgba(0, 82, 204, 0.1);
    background: white;
  }
  
  @media (max-width: 600px) {
    min-width: 80px;
    padding: 6px 10px;
    font-size: 12px;
  }
`;

const RelativeContainer = styled.div`
  position: relative;
  display: inline-block;
`;

const RefreshButton = styled.button`
  background: #0052cc;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 3px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 4px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #0747a6;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
`;

const TimesheetHeader = ({ 
  weekPeriod, 
  weekTotal, 
  expectedHours, 
  status, 
  onWeekChange, 
  activeTab, 
  onTabChange,
  onRefresh,
  isLoading
}) => {
  const [showWeekPicker, setShowWeekPicker] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [currentMonth, setCurrentMonth] = useState(() => {
    // Start with the current month
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [showWeekSelectionFeedback, setShowWeekSelectionFeedback] = useState(false);
  const [holidays, setHolidays] = useState([]);
  const [hoveredHoliday, setHoveredHoliday] = useState(null);
  const [isWeekSelectionInProgress, setIsWeekSelectionInProgress] = useState(false);
  const weekPeriodButtonRef = useRef(null);
  const weekChangeDebounceRef = useRef(null);

  // Ensure proper positioning when component mounts
  useEffect(() => {
    if (showWeekPicker && weekPeriodButtonRef.current) {
      // Add a small delay to ensure DOM is fully updated
      setTimeout(() => {
        const button = weekPeriodButtonRef.current;
        if (button) {
          const rect = button.getBoundingClientRect();
          let top = rect.bottom + window.scrollY + 8;
          let left = rect.left + window.scrollX;
          
          const dropdownWidth = 280;
          const dropdownHeight = 320;
          
          if (left + dropdownWidth > window.innerWidth) {
            left = window.innerWidth - dropdownWidth - 20;
          }
          
          if (top + dropdownHeight > window.innerHeight + window.scrollY) {
            top = rect.top + window.scrollY - dropdownHeight - 8;
          }
          
          setDropdownPosition({ top, left });
        }
      }, 10);
    }
      }, [showWeekPicker]);

  // Fetch holidays for the current month
  useEffect(() => {
    const fetchHolidays = async () => {
      try {
        // Use the new enhanced getUserHolidays API
        const result = await invoke('getUserHolidays');
        if (result && result.success && result.holidays) {
          setHolidays(result.holidays);
          console.log('Fetched user holidays in header:', result.holidays);
          console.log('User info:', result.userInfo);
          console.log('Summary:', result.summary);
        } else {
          console.error('Failed to fetch user holidays:', result);
          // Fallback to basic holidays if getUserHolidays fails
          try {
            const fallbackResult = await invoke('getHolidays');
            if (fallbackResult && fallbackResult.holidays) {
              setHolidays(fallbackResult.holidays);
            }
          } catch (fallbackError) {
            console.error('Error fetching fallback holidays:', fallbackError);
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
      }
    };
    
    fetchHolidays();
  }, []);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (weekChangeDebounceRef.current) {
        clearTimeout(weekChangeDebounceRef.current);
        weekChangeDebounceRef.current = null;
      }
    };
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showWeekPicker && !event.target.closest('.week-picker-container') && !event.target.closest('[data-week-picker]')) {
        setShowWeekPicker(false);
      }
    };

    const handleResize = () => {
      if (showWeekPicker && weekPeriodButtonRef.current) {
        // Reposition dropdown on window resize with a small delay
        setTimeout(() => {
          const button = weekPeriodButtonRef.current;
          if (button) {
            const rect = button.getBoundingClientRect();
            let top = rect.bottom + window.scrollY + 8;
            let left = rect.left + window.scrollX;
            
            const dropdownWidth = 240;
            const dropdownHeight = 260;
            
            if (left + dropdownWidth > window.innerWidth) {
              left = window.innerWidth - dropdownWidth - 20;
            }
            
            if (top + dropdownHeight > window.innerHeight + window.scrollY) {
              top = rect.top + window.scrollY - dropdownHeight - 8;
            }
            
            setDropdownPosition({ top, left });
          }
        }, 10);
      }
    };

    const handleScroll = () => {
      if (showWeekPicker && weekPeriodButtonRef.current) {
        // Reposition dropdown on scroll with a small delay
        setTimeout(() => {
          const button = weekPeriodButtonRef.current;
          if (button) {
            const rect = button.getBoundingClientRect();
            let top = rect.bottom + window.scrollY + 8;
            let left = rect.left + window.scrollX;
            
            const dropdownWidth = 240;
            const dropdownHeight = 260;
            
            if (left + dropdownWidth > window.innerWidth) {
              left = window.innerWidth - dropdownWidth - 20;
            }
            
            if (top + dropdownHeight > window.innerHeight + window.scrollY) {
              top = rect.top + window.scrollY - dropdownHeight - 8;
            }
            
            setDropdownPosition({ top, left });
          }
        }, 10);
      }
    };

    if (showWeekPicker) {
      document.addEventListener('click', handleClickOutside);
      window.addEventListener('resize', handleResize);
      window.addEventListener('scroll', handleScroll);
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('click', handleClickOutside);
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('scroll', handleScroll);
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [showWeekPicker]);

  const formatWeekPeriod = (start, end) => {
    try {
      return `${format(start, 'dd MMM yyyy')} to ${format(end, 'dd MMM yyyy')}`;
    } catch (error) {
      console.error('Error formatting week period:', error);
      return 'Invalid date range';
    }
  };

  const formatHours = (hours) => {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const handleWeekSelect = (startDate) => {
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 6);
    onWeekChange({ start: startDate, end: endDate });
    setShowWeekPicker(false);
  };

  const getWeekDays = () => {
    const days = [];
    const start = new Date(weekPeriod.start);
    for (let i = 0; i < 7; i++) {
      const day = new Date(start);
      day.setDate(start.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getAvailableWeeks = () => {
    const weeks = [];
    const currentDate = new Date();
    const startOfCurrentWeek = new Date(currentDate);
    startOfCurrentWeek.setDate(currentDate.getDate() - currentDate.getDay() + 1); // Monday
    
    // Generate 8 weeks (current week + 7 previous weeks)
    for (let i = 0; i < 8; i++) {
      const weekStart = new Date(startOfCurrentWeek);
      weekStart.setDate(startOfCurrentWeek.getDate() - (i * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weeks.push({ start: weekStart, end: weekEnd });
    }
    return weeks.reverse();
  };

  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    
    // Get the day of week (0 = Sunday, 1 = Monday, etc.)
    const firstDayOfWeek = firstDayOfMonth.getDay();
    
    // Calculate days to subtract to get to Monday (1)
    // If first day is Sunday (0), subtract 6 to get to previous Monday
    // If first day is Monday (1), subtract 0
    // If first day is Tuesday (2), subtract 1, etc.
    const daysToSubtract = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
    
    const startDate = new Date(firstDayOfMonth);
    startDate.setDate(firstDayOfMonth.getDate() - daysToSubtract);
    
    const days = [];
    for (let i = 0; i < 42; i++) {
      const day = new Date(startDate);
      day.setDate(startDate.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    // Generate years from 5 years ago to 5 years in the future
    for (let i = -5; i <= 5; i++) {
      years.push(currentYear + i);
    }
    return years;
  };

  const getMonthOptions = () => {
    const months = [];
    for (let i = 0; i < 12; i++) {
      months.push({
        value: i,
        label: format(new Date(currentMonth.getFullYear(), i, 1), 'MMMM')
      });
    }
    return months;
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isHoliday = (date) => {
    const dateString = date.toISOString().split('T')[0];
    
    // Debug: Log holidays data
    console.log('Checking holiday for date:', dateString);
    console.log('Available holidays:', holidays);
    
    const isHolidayDay = holidays.some(holiday => 
      holiday && holiday.date === dateString && holiday.isActive !== false
    );
    
    // Debug logging
    if (isHolidayDay) {
      console.log('✅ Holiday detected:', dateString, holidays.find(h => h.date === dateString));
    } else {
      console.log('❌ No holiday for:', dateString);
    }
    
    return isHolidayDay;
  };

  const getHolidayName = (date) => {
    const dateString = date.toISOString().split('T')[0];
    const holiday = holidays.find(h => 
      h && h.date === dateString && h.isActive !== false
    );
    return holiday ? holiday.holidayName : null;
  };

  const isSelectedWeek = (date) => {
    // Only highlight dates that are exactly within the current week period
    if (!weekPeriod || !weekPeriod.start || !weekPeriod.end) {
      return false;
    }
    
    const startDate = new Date(weekPeriod.start);
    const endDate = new Date(weekPeriod.end);
    
    // Reset time to start of day for accurate comparison
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    
    return compareDate >= startDate && compareDate <= endDate;
  };

  const isInCurrentWeek = (date) => {
    const startDate = new Date(weekPeriod.start);
    const endDate = new Date(weekPeriod.end);
    
    // Reset time to start of day for accurate comparison
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);
    
    return compareDate >= startDate && compareDate <= endDate;
  };

  const handleDayClick = (date) => {
    // Simple validation and prevention of multiple clicks
    if (!showWeekPicker || isWeekSelectionInProgress) {
      console.log('Week selection blocked - picker closed or operation in progress');
      return;
    }
    
    console.log('🎯 Processing week selection for date:', date.toISOString().split('T')[0]);
    console.log('📅 Original date object:', date);
    console.log('📅 Date day of week:', date.getDay(), '(0=Sunday, 1=Monday, etc.)');
    console.log('📅 Date constructor:', date.constructor.name);
    console.log('📅 Date timezone offset:', date.getTimezoneOffset());
    console.log('📅 Date UTC methods:', {
      getUTCDate: date.getUTCDate(),
      getUTCDay: date.getUTCDay(),
      getUTCFullYear: date.getUTCFullYear(),
      getUTCMonth: date.getUTCMonth()
    });
    
    // Set flag immediately to prevent multiple clicks
    setIsWeekSelectionInProgress(true);
    
    // Clear any pending operations
    if (weekChangeDebounceRef.current) {
      clearTimeout(weekChangeDebounceRef.current);
      weekChangeDebounceRef.current = null;
    }
    
    // Calculate week dates
    console.log('🔢 Date calculation details:');
    console.log('🔢 Original date:', date);
    console.log('🔢 Original date ISO:', date.toISOString());
    console.log('🔢 Original date local:', date.toString());
    
    // Create a fresh copy of the date to avoid mutations
    const originalDate = new Date(date.getTime());
    const dayOfWeek = originalDate.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    console.log('🔢 dayOfWeek:', dayOfWeek, '(0=Sunday, 1=Monday, etc.)');
    console.log('🔢 daysToMonday:', daysToMonday);
    
    // Calculate start of week (Monday)
    const startOfWeek = new Date(originalDate.getTime());
    startOfWeek.setDate(originalDate.getDate() - daysToMonday);
    startOfWeek.setHours(0, 0, 0, 0);
    
    console.log('🔢 startOfWeek after calculation:', startOfWeek);
    console.log('🔢 startOfWeek ISO:', startOfWeek.toISOString());
    
    // Calculate end of week (Sunday)
    const endOfWeek = new Date(startOfWeek.getTime());
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    console.log('🔢 endOfWeek after calculation:', endOfWeek);
    console.log('🔢 endOfWeek ISO:', endOfWeek.toISOString());
    
    console.log('🔍 Week calculation details:', {
      originalDate: date.toISOString().split('T')[0],
      dayOfWeek: dayOfWeek,
      daysToMonday: daysToMonday,
      startOfWeek: startOfWeek.toISOString().split('T')[0],
      endOfWeek: endOfWeek.toISOString().split('T')[0]
    });
    
    // Immediate UI updates
    setShowWeekPicker(false);
    setShowWeekSelectionFeedback(true);
    setTimeout(() => setShowWeekSelectionFeedback(false), 1500);
    
    console.log('📊 Week calculated:', {
      start: startOfWeek.toISOString().split('T')[0],
      end: endOfWeek.toISOString().split('T')[0]
    });
    
    // SINGLE timeout for week change - no nested timeouts
    weekChangeDebounceRef.current = setTimeout(() => {
      try {
        console.log('🚀 Executing week change...');
        onWeekChange({ start: startOfWeek, end: endOfWeek });
        console.log('✅ Week change sent to parent');
      } catch (error) {
        console.error('❌ Error during week change:', error);
      } finally {
        // Reset flag after brief delay
        setTimeout(() => {
          setIsWeekSelectionInProgress(false);
          console.log('🏁 Week selection completed');
        }, 50);
      }
    }, 100); // Reduced delay to 100ms
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleCalendarKeyDown = (e) => {
    switch (e.key) {
      case 'ArrowLeft':
        e.preventDefault();
        goToPreviousMonth();
        break;
      case 'ArrowRight':
        e.preventDefault();
        goToNextMonth();
        break;
      default:
        break;
    }
  };

  const toggleWeekPicker = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!showWeekPicker) {
      // Calculate position when opening with a small delay to ensure DOM is ready
      setTimeout(() => {
        const button = weekPeriodButtonRef.current;
        if (button) {
          const rect = button.getBoundingClientRect();
          let top = rect.bottom + window.scrollY + 8;
          let left = rect.left + window.scrollX;
          
          // Ensure dropdown doesn't go off-screen
          const dropdownWidth = 320; // Updated width for new navigation
          const dropdownHeight = 260; // Reduced height with compact sizing
          
          if (left + dropdownWidth > window.innerWidth) {
            left = window.innerWidth - dropdownWidth - 20;
          }
          
          if (top + dropdownHeight > window.innerHeight + window.scrollY) {
            top = rect.top + window.scrollY - dropdownHeight - 8;
          }
          
          setDropdownPosition({ top, left });
        }
      }, 10);
    }
    
    setShowWeekPicker(prev => !prev);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape' && showWeekPicker) {
      closeWeekPicker();
    }
    
    // Focus trap for dropdown
    if (showWeekPicker && e.key === 'Tab') {
      const focusableElements = document.querySelectorAll(
        '.week-picker-container button, .week-picker-container [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  };

  const closeWeekPicker = () => {
    setShowWeekPicker(false);
    // Return focus to the button when closing
    if (weekPeriodButtonRef.current) {
      weekPeriodButtonRef.current.focus();
    }
  };

  return (
    <HeaderContainer>
      <TopTabs>
        <Tab 
          $active={activeTab === 'timesheet-entry'}
          onClick={() => {
            if (activeTab === 'timesheet-entry' && typeof onRefresh === 'function') {
              onRefresh();
            } else {
              onTabChange('timesheet-entry');
            }
          }}
        >
          <TabIcon>
            <FiEdit3 size={18} />
          </TabIcon>
          Timesheet Entry
        </Tab>
        <Tab 
          $active={activeTab === 'my-timesheet'}
          onClick={() => onTabChange('my-timesheet')}
        >
          <TabIcon>
            <FiCalendar size={18} />
          </TabIcon>
          My Timesheet
        </Tab>
      </TopTabs>
      
      {activeTab === 'timesheet-entry' && (
      <MainHeader>
        <HeaderLeft>
          <HeaderTitle>Timesheet Entry</HeaderTitle>
          
          <RelativeContainer className="week-picker-container">
            <WeekPeriod 
              ref={weekPeriodButtonRef}
              $isOpen={showWeekPicker} 
              $hasCustomWeek={weekPeriod && (
                // Check if the current week is different from the default current week
                weekPeriod.start.toDateString() !== (() => {
                  const today = new Date();
                  const dayOfWeek = today.getDay();
                  const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
                  const monday = new Date(today);
                  monday.setDate(today.getDate() - daysToMonday);
                  return monday.toDateString();
                })()
              )}
              onClick={toggleWeekPicker}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleWeekPicker(e);
                }
              }}
              role="button"
              tabIndex={0}
              aria-expanded={showWeekPicker}
              aria-haspopup="dialog"
              aria-label="Select week period"
            >
              <FiCalendar size={16} />
              <WeekPeriodLabel>Week Period - </WeekPeriodLabel>
              <WeekPeriodText>
                {formatWeekPeriod(weekPeriod.start, weekPeriod.end)}
              </WeekPeriodText>
              <FiChevronDown size={16} />
            </WeekPeriod>
            
            {showWeekPicker && (
              <>
                <WeekPickerBackdrop onClick={closeWeekPicker} data-week-picker />
                <WeekPicker 
                  $top={dropdownPosition.top}
                  $left={dropdownPosition.left}
                  role="dialog"
                  aria-label="Week selection calendar"
                  aria-modal="true"
                  data-week-picker
                >
                  <WeekPickerHeader>
                    <WeekPickerTitle>Select Week</WeekPickerTitle>
                    <WeekPickerClose 
                      onClick={closeWeekPicker} 
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          closeWeekPicker();
                        }
                      }}
                      aria-label="Close week picker"
                    >
                      ×
                    </WeekPickerClose>
                  </WeekPickerHeader>
                  
                  <WeekPickerInstructions>
                    Click any date to select its week (Mon-Sun). Selected week highlighted in blue.
                  </WeekPickerInstructions>

                  <CalendarNavigation
                    onKeyDown={handleCalendarKeyDown}
                    tabIndex={0}
                    role="navigation"
                    aria-label="Calendar navigation"
                  >
                    <CalendarNavLeft>
                      <CalendarNavButton 
                        onClick={goToPreviousMonth}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            goToPreviousMonth();
                          }
                        }}
                        aria-label="Previous month"
                      >
                        ‹
                      </CalendarNavButton>
                      <CalendarMonthYear>
                        <MonthYearLabel>Year:</MonthYearLabel>
                        <MonthYearSelect
                          value={currentMonth.getFullYear()}
                          onChange={(e) => setCurrentMonth(new Date(e.target.value, currentMonth.getMonth(), 1))}
                          aria-label="Select year"
                          title="Select year for calendar navigation"
                        >
                          {getYearOptions().map(year => (
                            <option key={year} value={year}>{year}</option>
                          ))}
                        </MonthYearSelect>
                        <MonthYearLabel>Month:</MonthYearLabel>
                        <MonthYearSelect
                          value={currentMonth.getMonth()}
                          onChange={(e) => setCurrentMonth(new Date(currentMonth.getFullYear(), parseInt(e.target.value, 10), 1))}
                          aria-label="Select month"
                          title="Select month for calendar navigation"
                        >
                          {getMonthOptions().map(month => (
                            <option key={month.value} value={month.value}>{month.label}</option>
                          ))}
                        </MonthYearSelect>
                      </CalendarMonthYear>
                    </CalendarNavLeft>
                    <CalendarNavCenter>
                      <CalendarNavButton 
                        onClick={goToNextMonth}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            goToNextMonth();
                          }
                        }}
                        aria-label="Next month"
                      >
                        ›
                      </CalendarNavButton>
                    </CalendarNavCenter>
                  </CalendarNavigation>
                  
                  <CalendarHeader>
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                      <CalendarHeaderDay key={day}>{day}</CalendarHeaderDay>
                    ))}
                  </CalendarHeader>
                  
                  <CalendarGrid>
                    {getCalendarDays().map((day, index) => {
                      const isWeekendDay = day.getDay() === 0 || day.getDay() === 6; // Sunday or Saturday
                      const isWeekday = !isWeekendDay && day.getMonth() === currentMonth.getMonth();
                      const isInSelectedWeek = isInCurrentWeek(day);
                      const isHolidayDay = isHoliday(day);
                      const holidayName = getHolidayName(day);
                      
                      return (
                        <CalendarDay
                          key={day.toISOString()}
                          day={day}
                          currentMonth={currentMonth}
                          isSelectedWeek={isInSelectedWeek}
                          isHoliday={isHolidayDay}
                          isWeekend={isWeekendDay}
                          isWeekday={isWeekday}
                          onClick={() => handleDayClick(day)}
                          title={isHolidayDay ? `${holidayName} - Holiday` : `${format(day, 'EEEE, MMMM d, yyyy')}`}
                          style={{
                            ...(isHolidayDay ? {
                              background: '#e6f3ff !important',
                              color: '#4c9aff !important',
                              fontWeight: '600'
                            } : {}),
                            ...(isWeekSelectionInProgress ? {
                              pointerEvents: 'none',
                              opacity: '0.6',
                              cursor: 'not-allowed'
                            } : {})
                          }}
                        >
                          {day.getDate()}
                          {/* Debug info */}
                          {isHolidayDay && (
                            <div style={{
                              position: 'absolute',
                              top: '-2px',
                              right: '-2px',
                              width: '4px',
                              height: '4px',
                              background: 'red',
                              borderRadius: '50%',
                              fontSize: '6px'
                            }}>H</div>
                          )}
                        </CalendarDay>
                      );
                    })}
                  </CalendarGrid>
                </WeekPicker>
              </>
            )}
          </RelativeContainer>
          
          <WeekTotal>
            <ClockIcon>
              <FiClock size={16} />
            </ClockIcon>
            Week Total | Expected Hours: <TotalHours>{formatHours(weekTotal)}</TotalHours> | <ExpectedHours>{formatHours(expectedHours)}</ExpectedHours>
          </WeekTotal>
        </HeaderLeft>
        
        <HeaderRight>
          <Status>
            <StatusLabel>Timesheet Status - </StatusLabel>
            <StatusValue>{status}</StatusValue>
          </Status>
          
          <HeaderActions>
            <RefreshButton onClick={onRefresh} disabled={!!isLoading} title={isLoading ? 'Refreshing…' : 'Refresh'}>
              <span style={{ display: 'inline-flex', alignItems: 'center' }}>
                <FiRefreshCw size={12} style={{ animation: isLoading ? 'spin 0.9s linear infinite' : 'none' }} />
              </span>
              {isLoading ? 'Refreshing…' : 'Refresh'}
            </RefreshButton>
          </HeaderActions>
          
          {/* Week Selection Feedback */}
          {showWeekSelectionFeedback && (
            <div style={{
              background: '#36b37e',
              color: 'white',
              padding: '6px 12px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600',
              animation: 'fadeInOut 2s ease-in-out',
              position: 'absolute',
              top: '100%',
              right: '0',
              marginTop: '8px',
              zIndex: 1000
            }}>
              ✓ Week Updated Successfully
            </div>
          )}
        </HeaderRight>
      </MainHeader>
      )}
    </HeaderContainer>
  );
};

export default TimesheetHeader;
