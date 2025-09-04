import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { format } from 'date-fns';
import { invoke } from '@forge/bridge';
import { FiEye, FiEdit, FiCopy, FiMoreVertical, FiCalendar, FiClock, FiCheckCircle, FiXCircle, FiAlertCircle, FiPlus, FiFilter, FiRefreshCw } from 'react-icons/fi';

const MyTimesheetContainer = styled.div`
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  position: relative;
  
  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;

const HeaderSection = styled.div`
  background: #f4f5f7;
  padding: 12px 16px;
  border-radius: 4px;
  margin-bottom: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const HeaderTitle = styled.h2`
  font-size: 16px;
  font-weight: 600;
  color: #172b4d;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const HeaderSubtitle = styled.p`
  font-size: 12px;
  color: #6b778c;
  margin: 2px 0 0 0;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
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
`;

const StatsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
  margin-bottom: 16px;
`;

const StatCard = styled.div`
  background: #f8f9fa;
  padding: 12px;
  border-radius: 4px;
  border: 1px solid #e1e5e9;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f0f7ff;
    border-color: #0052cc;
  }
`;

const StatIcon = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: white;
  background: ${props => {
    switch (props.type) {
      case 'total': return '#0052cc';
      case 'approved': return '#36b37e';
      case 'pending': return '#ffab00';
      case 'rejected': return '#ff5630';
      default: return '#6b778c';
    }
  }};
`;

const StatContent = styled.div`
  flex: 1;
`;

const StatNumber = styled.div`
  font-size: 20px;
  font-weight: 600;
  color: #172b4d;
  line-height: 1;
`;

const StatLabel = styled.div`
  font-size: 11px;
  color: #6b778c;
  font-weight: 500;
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  width: 100%;
`;

const FilterSection = styled.div`
  background: #f8f9fa;
  padding: 16px 20px;
  border-radius: 6px;
  margin-bottom: 20px;
  border: 1px solid #e1e5e9;
`;

const FilterTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #172b4d;
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  gap: 6px;
`;

const FilterButtons = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const FilterButton = styled.button`
  background: ${props => props.active ? '#0052cc' : 'white'};
  color: ${props => props.active ? 'white' : '#172b4d'};
  border: 1px solid ${props => props.active ? '#0052cc' : '#dfe1e6'};
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 4px;
  
  &:hover {
    background: ${props => props.active ? '#0747a6' : '#f0f7ff'};
    border-color: #0052cc;
  }
`;

const TableContainer = styled.div`
  width: 100%;
  overflow-x: auto;
  overflow-y: auto;
  max-height: calc(100vh - 500px);
  background: white;
  border: 1px solid #e1e5e9;
  border-radius: 6px;
`;

const TableHeader = styled.div`
  padding: 8px 12px;
  background: #f4f5f7;
  border-bottom: 1px solid #e1e5e9;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const TableTitle = styled.h3`
  font-size: 13px;
  font-weight: 600;
  color: #172b4d;
  margin: 0;
`;

const TableSubtitle = styled.p`
  font-size: 11px;
  color: #6b778c;
  margin: 1px 0 0 0;
`;

const TimesheetTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: white;
  font-size: 13px;
`;

const TableHead = styled.thead`
  background: #f4f5f7;
  position: sticky;
  top: 0;
  z-index: 10;
`;

const TableBody = styled.tbody`
  background: white;
`;

const Th = styled.th`
  padding: 10px 12px;
  text-align: left;
  font-weight: 600;
  color: #172b4d;
  border-bottom: 1px solid #dfe1e6;
  white-space: nowrap;
  font-size: 12px;
  background: #f8f9fa;
  text-transform: uppercase;
  letter-spacing: 0.3px;
`;

const Td = styled.td`
  padding: 10px 12px;
  border-bottom: 1px solid #f4f5f7;
  color: #172b4d;
  vertical-align: middle;
  transition: background-color 0.2s ease;
  font-size: 12px;
`;

const TableRow = styled.tr`
  transition: all 0.2s ease;
  
  &:hover {
    background: #f8f9fa;
  }
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.3px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s ease;
  }
  
  &:hover::before {
    left: 100%;
  }
  
  ${props => {
    switch (props.status) {
      case 'Approved':
        return `
          background: linear-gradient(135deg, #36b37e, #2d9d6b);
          color: white;
          border: 1px solid #2d9d6b;
          
          &:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 8px rgba(54, 179, 126, 0.3);
          }
        `;
      case 'Rejected':
        return `
          background: linear-gradient(135deg, #ff5630, #de350b);
          color: white;
          border: 1px solid #de350b;
          
          &:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 8px rgba(255, 86, 48, 0.3);
          }
        `;
      case 'Submitted':
        return `
          background: linear-gradient(135deg, #ffab00, #ff8b00);
          color: white;
          border: 1px solid #ff8b00;
          
          &:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 8px rgba(255, 171, 0, 0.3);
          }
        `;
      case 'Pending':
        return `
          background: linear-gradient(135deg, #6b778c, #5a6c7d);
          color: white;
          border: 1px solid #5a6c7d;
          
          &:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 8px rgba(107, 119, 140, 0.3);
          }
        `;
      default:
        return `
          background: linear-gradient(135deg, #6b778c, #5a6c7d);
          color: white;
          border: 1px solid #5a6c7d;
          
          &:hover {
            transform: translateY(-1px);
            box-shadow: 0 4px 8px rgba(107, 119, 140, 0.3);
          }
        `;
    }
  }}
`;

const StatusIcon = styled.span`
  font-size: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const PeriodLink = styled.a`
  color: #0052cc;
  text-decoration: underline;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
  
  &:hover {
    color: #0747a6;
  }
`;

const ActionButton = styled.button`
  background: none;
  border: none;
  color: #0052cc;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background: #f0f7ff;
  }
`;

const PaginationContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  gap: 12px;
  background: white;
  border-top: 1px solid #dfe1e6;
`;

const PaginationButton = styled.button`
  background: ${props => props.active ? '#0052cc' : 'white'};
  color: ${props => props.active ? 'white' : '#172b4d'};
  border: 1px solid ${props => props.active ? '#0052cc' : '#dfe1e6'};
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  
  &:hover:not(:disabled) {
    background: ${props => props.active ? '#0747a6' : '#f4f5f7'};
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 300px;
  color: #6b778c;
  text-align: center;
  background: #f8f9fa;
  border-radius: 6px;
  margin: 20px 0;
`;

const EmptyStateIcon = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: linear-gradient(135deg, #e9ecef, #dee2e6);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-bottom: 20px;
  color: #6b778c;
`;

const EmptyStateText = styled.div`
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 10px;
  color: #172b4d;
`;

const EmptyStateSubtext = styled.div`
  font-size: 14px;
  opacity: 0.7;
  margin-bottom: 24px;
  max-width: 400px;
  line-height: 1.5;
`;

const EmptyStateAction = styled.button`
  background: #0052cc;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #0747a6;
    transform: translateY(-1px);
  }
`;

const formatHours = (hours) => {
  if (!hours || hours === 0) return '00:00';
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  return `${wholeHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
};

const formatDate = (dateString) => {
  try {
    let date;
    
    // Check if date is ISO string (contain 'T' or 'Z')
    if (typeof dateString === 'string' && (dateString.includes('T') || dateString.includes('Z'))) {
      date = new Date(dateString);
    } else {
      date = new Date(dateString);
    }
    
    // Validate date
    if (isNaN(date.getTime())) {
      console.error('Invalid date:', dateString);
      return dateString;
    }
    
    return format(date, 'dd MMM yyyy');
  } catch (error) {
    console.error('Error formatting date:', error, { dateString });
    return dateString;
  }
};

const formatPeriod = (startDate, endDate) => {
  try {
    // Handle different date formats
    let start, end;
    
    // Check if dates are ISO strings (contain 'T' or 'Z')
    if (typeof startDate === 'string' && (startDate.includes('T') || startDate.includes('Z'))) {
      start = new Date(startDate);
    } else {
      start = new Date(startDate);
    }
    
    if (typeof endDate === 'string' && (endDate.includes('T') || endDate.includes('Z'))) {
      end = new Date(endDate);
    } else {
      end = new Date(endDate);
    }
    
    // Validate dates
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      console.error('Invalid dates:', { startDate, endDate, start, end });
      return `${startDate} to ${endDate}`;
    }
    
    return `${format(start, 'dd-MMM-yyyy')} to ${format(end, 'dd-MMM-yyyy')}`;
  } catch (error) {
    console.error('Error formatting period:', error, { startDate, endDate });
    return `${startDate} to ${endDate}`;
  }
};

const getDisplayStatus = (status) => {
  switch (status) {
    case 'Submitted':
      return 'Pending';
    case 'Approved':
      return 'Approved';
    case 'Rejected':
      return 'Rejected';
    default:
      return status;
  }
};

// Remove generic/hard-coded remarks like "Approved", "Rejected", or "Approved By ..."
const sanitizeRemark = (remark, status) => {
  if (!remark || typeof remark !== 'string') return '-';
  const normalized = remark.trim().toLowerCase();
  if (status === 'Approved') {
    if (normalized === 'approved' || normalized === 'approved.' || normalized.startsWith('approved by')) {
      return '-';
    }
  }
  if (status === 'Rejected') {
    if (normalized === 'rejected' || normalized === 'rejected.' || normalized.startsWith('rejected by')) {
      return '-';
    }
  }
  return remark;
};

const MyTimesheet = () => {
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage] = useState(10);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPosition, setContextMenuPosition] = useState({ x: 0, y: 0 });
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchTimesheetEntries();
    
    // Listen for refresh events from other components
    const handleRefresh = () => {
      console.log('MyTimesheet: Received refresh event, fetching latest data...');
      // Use setTimeout to make the refresh non-blocking
      setTimeout(() => {
        fetchTimesheetEntries();
      }, 0);
    };
    
    window.addEventListener('refreshMyTimesheet', handleRefresh);
    
    return () => {
      window.removeEventListener('refreshMyTimesheet', handleRefresh);
    };
  }, []);

  // Add debug functions that can be called from browser console for debugging
  useEffect(() => {
    window.debugRefreshMyTimesheet = () => {
      console.log('Manual refresh triggered from console');
      fetchTimesheetEntries();
    };
    
    window.debugCheckLocalStorage = () => {
      const entries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
      console.log('Current localStorage entries:', entries);
      return entries;
    };
    
    window.debugCheckSavedEntries = () => {
      const entries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
      const savedEntries = entries.filter(entry => entry.status === 'Saved');
      console.log('Saved entries:', savedEntries);
      return savedEntries;
    };
    
    return () => {
      delete window.debugRefreshMyTimesheet;
      delete window.debugCheckLocalStorage;
      delete window.debugCheckSavedEntries;
    };
  }, []);

  const fetchTimesheetEntries = async () => {
    setLoading(true);
    try {
      // Try to fetch from backend first (with timeout to prevent hanging)
      const backendPromise = invoke('getTimesheetEntries');
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Backend timeout')), 3000)
      );
      
      const result = await Promise.race([backendPromise, timeoutPromise]);
      
      if (result && result.success) {
        // Debug: Log the first few entries to check date formats
        if (result.entries && result.entries.length > 0) {
          console.log('Debug: First few timesheet entries:', 
            result.entries.slice(0, 3).map(entry => ({
              id: entry.id,
              periodStart: entry.periodStart,
              periodEnd: entry.periodEnd,
              submittedDate: entry.submittedDate,
              status: entry.status
            }))
          );
        }
        setEntries(result.entries || []);
        setError('');
        setLastRefreshed(new Date());
      } else {
        // If backend fails, try localStorage
        const localStorageEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
        // Debug: Log localStorage entries
        console.log('MyTimesheet: Loading from localStorage, total entries:', localStorageEntries.length);
        if (localStorageEntries.length > 0) {
          console.log('MyTimesheet: All localStorage entries:', 
            localStorageEntries.map(entry => ({
              id: entry.id,
              periodStart: entry.periodStart,
              periodEnd: entry.periodEnd,
              submittedDate: entry.submittedDate,
              status: entry.status,
              totalHours: entry.totalHours
            }))
          );
        }
        setEntries(localStorageEntries);
        setError('');
        setLastRefreshed(new Date());
      }
    } catch (error) {
      console.error('Error fetching timesheet entries:', error);
      // Fallback to localStorage
      try {
        const localStorageEntries = JSON.parse(localStorage.getItem('timesheetEntries') || '[]');
        console.log('MyTimesheet: Fallback loading from localStorage, total entries:', localStorageEntries.length);
        setEntries(localStorageEntries);
        setError('');
        setLastRefreshed(new Date());
      } catch (localStorageError) {
        console.error('Error reading from localStorage:', localStorageError);
        setError('Failed to fetch timesheet entries');
      }
    } finally {
      setLoading(false);
    }
  };

  // Calculate statistics
  const stats = {
    total: entries.length,
    approved: entries.filter(entry => entry.status === 'Approved').length,
    pending: entries.filter(entry => entry.status === 'Submitted').length,
    saved: entries.filter(entry => entry.status === 'Saved').length,
    rejected: entries.filter(entry => entry.status === 'Rejected').length
  };

  // Filter entries based on status
  const filteredEntries = statusFilter === 'all' 
    ? entries 
    : entries.filter(entry => entry.status === statusFilter);

  const handleEditEntry = (entry) => {
    // TODO: Implement edit functionality
    console.log('Edit entry:', entry);
  };

  const handleViewHistory = (entry) => {
    // TODO: Implement history view
    console.log('View history:', entry);
  };

  const handleCopyImage = (entry) => {
    // TODO: Implement copy image functionality
    console.log('Copy image:', entry);
  };

  const handleContextMenu = (event, entry) => {
    event.preventDefault();
    setSelectedEntry(entry);
    setContextMenuPosition({ x: event.clientX, y: event.clientY });
    setShowContextMenu(true);
  };

  const closeContextMenu = () => {
    setShowContextMenu(false);
    setSelectedEntry(null);
  };

  // Pagination
  const totalPages = Math.ceil(filteredEntries.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const endIndex = startIndex + entriesPerPage;
  const currentEntries = filteredEntries.slice(startIndex, endIndex);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleStatusFilter = (status) => {
    setStatusFilter(status);
    setCurrentPage(1); // Reset to first page when filtering
  };



  if (error) {
    return (
      <MyTimesheetContainer>
        <div style={{
          padding: '20px',
          color: '#ff5630',
          textAlign: 'center'
        }}>
          Error: {error}
        </div>
      </MyTimesheetContainer>
    );
  }

  if (loading) {
    return (
      <MyTimesheetContainer>
        <LoadingContainer>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: '24px', color: '#6b778c', marginBottom: '10px' }}>
              <FiRefreshCw />
            </div>
            <div style={{ fontSize: '16px', color: '#6b778c' }}>
              Loading timesheet entries...
            </div>
          </div>
        </LoadingContainer>
      </MyTimesheetContainer>
    );
  }


  return (
    <MyTimesheetContainer>

      <HeaderSection>
        <div>
          <HeaderTitle>
            <FiCalendar size={16} />
            My Timesheet
          </HeaderTitle>
          <HeaderSubtitle>
            View and manage your submitted timesheets
            {lastRefreshed && (
              <span style={{ marginLeft: '8px', fontSize: '11px', color: '#97a0af' }}>
                • Last updated: {lastRefreshed.toLocaleTimeString()}
              </span>
            )}
          </HeaderSubtitle>
        </div>
        <HeaderActions>
          <RefreshButton onClick={fetchTimesheetEntries}>
            <FiRefreshCw size={12} />
            Refresh
          </RefreshButton>
        </HeaderActions>
      </HeaderSection>

      <StatsContainer>
        <StatCard>
          <StatIcon type="total">
            <FiCalendar size={16} />
          </StatIcon>
          <StatContent>
            <StatNumber>{stats.total}</StatNumber>
            <StatLabel>Total Entries</StatLabel>
          </StatContent>
        </StatCard>
        
        <StatCard>
          <StatIcon type="approved">
            <FiCheckCircle size={16} />
          </StatIcon>
          <StatContent>
            <StatNumber>{stats.approved}</StatNumber>
            <StatLabel>Approved</StatLabel>
          </StatContent>
        </StatCard>
        
        <StatCard>
          <StatIcon type="pending">
            <FiAlertCircle size={16} />
          </StatIcon>
          <StatContent>
            <StatNumber>{stats.pending}</StatNumber>
            <StatLabel>Pending</StatLabel>
          </StatContent>
        </StatCard>
        
        <StatCard>
          <StatIcon type="rejected">
            <FiXCircle size={16} />
          </StatIcon>
          <StatContent>
            <StatNumber>{stats.rejected}</StatNumber>
            <StatLabel>Rejected</StatLabel>
          </StatContent>
        </StatCard>
        
      </StatsContainer>

      <FilterSection>
        <FilterTitle>
          <FiFilter size={14} />
          Filter by Status
        </FilterTitle>
        <FilterButtons>
          <FilterButton 
            active={statusFilter === 'all'} 
            onClick={() => handleStatusFilter('all')}
          >
            All ({stats.total})
          </FilterButton>
          <FilterButton 
            active={statusFilter === 'Approved'} 
            onClick={() => handleStatusFilter('Approved')}
          >
            <FiCheckCircle size={12} />
            Approved ({stats.approved})
          </FilterButton>
          <FilterButton 
            active={statusFilter === 'Submitted'} 
            onClick={() => handleStatusFilter('Submitted')}
          >
            <FiAlertCircle size={12} />
            Pending ({stats.pending})
          </FilterButton>
          <FilterButton 
            active={statusFilter === 'Rejected'} 
            onClick={() => handleStatusFilter('Rejected')}
          >
            <FiXCircle size={12} />
            Rejected ({stats.rejected})
          </FilterButton>
        </FilterButtons>
      </FilterSection>

      <TableHeader>
        <div>
          <TableTitle>Timesheet Entries</TableTitle>
          <TableSubtitle>Showing {currentEntries.length} of {filteredEntries.length} entries</TableSubtitle>
        </div>
      </TableHeader>

      <TableContainer>
        <TimesheetTable>
          <TableHead>
            <tr>
              <Th>Submitted Date</Th>
              <Th>Period</Th>
              <Th>Hours</Th>
              <Th>Status</Th>
              <Th>Submitted By</Th>
              <Th>Approved By</Th>
              <Th>Rejected By</Th>
              <Th>Remark</Th>
              <Th style={{ width: '50px' }}>Actions</Th>
            </tr>
          </TableHead>
          <TableBody>
            {currentEntries.map((entry) => (
              <TableRow key={entry.id}>
                <Td>{formatDate(entry.submittedDate)}</Td>
                <Td>
                  <PeriodLink onClick={() => handleEditEntry(entry)}>
                    {formatPeriod(entry.periodStart, entry.periodEnd)}
                    <FiEdit size={12} />
                  </PeriodLink>
                </Td>
                <Td>{formatHours(entry.totalHours)}</Td>
                <Td>
                  <StatusBadge status={entry.status}>
                    <StatusIcon>
                      {entry.status === 'Approved' && <FiCheckCircle size={8} />}
                      {entry.status === 'Rejected' && <FiXCircle size={8} />}
                      {entry.status === 'Submitted' && <FiAlertCircle size={8} />}
                      {entry.status === 'Pending' && <FiClock size={8} />}
                    </StatusIcon>
                    {getDisplayStatus(entry.status)}
                  </StatusBadge>
                </Td>
                <Td>{entry.userDisplayName || '-'}</Td>
                <Td>{entry.approvedBy || '-'}</Td>
                <Td>{entry.rejectedBy || '-'}</Td>
                <Td>
                  {entry.status === 'Approved' 
                    ? sanitizeRemark(entry.approvedRemark, 'Approved') 
                    : entry.status === 'Rejected' 
                      ? sanitizeRemark(entry.rejectedRemark, 'Rejected') 
                      : '-'}
                </Td>
                <Td>
                  <div style={{ display: 'flex', gap: '4px', justifyContent: 'center' }}>
                    <ActionButton onClick={() => handleViewHistory(entry)} title="View History">
                      <FiEye size={14} />
                    </ActionButton>
                    <ActionButton 
                      onClick={(e) => handleContextMenu(e, entry)}
                      onContextMenu={(e) => handleContextMenu(e, entry)}
                      title="More Actions"
                    >
                      <FiMoreVertical size={14} />
                    </ActionButton>
                  </div>
                </Td>
              </TableRow>
             ))}
          </TableBody>
        </TimesheetTable>
      </TableContainer>

      {/* Pagination */}
      {totalPages > 1 && (
        <PaginationContainer>
          <PaginationButton
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            ←
          </PaginationButton>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <PaginationButton
              key={page}
              active={page === currentPage}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </PaginationButton>
          ))}
          
          <PaginationButton
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            →
          </PaginationButton>
        </PaginationContainer>
      )}

      {/* Context Menu */}
      {showContextMenu && selectedEntry && (
        <div
          style={{
            position: 'fixed',
            top: contextMenuPosition.y,
            left: contextMenuPosition.x,
            background: 'white',
            border: '1px solid #dfe1e6',
            borderRadius: '4px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            zIndex: 1000,
            minWidth: '150px'
          }}
          onClick={closeContextMenu}
        >
          <div
            style={{
              padding: '8px 12px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              color: '#172b4d'
            }}
            onClick={() => handleCopyImage(selectedEntry)}
          >
            <FiCopy size={14} />
            Copy image
          </div>
        </div>
      )}

      {/* Overlay to close context menu */}
      {showContextMenu && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 999
          }}
          onClick={closeContextMenu}
        />
      )}
    </MyTimesheetContainer>
  );
};

export default MyTimesheet;
