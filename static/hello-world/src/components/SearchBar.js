import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { FiSearch, FiX } from 'react-icons/fi';

// Add CSS animations
const GlobalStyles = styled.div`
  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
  }
  
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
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
  
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-2px); }
    75% { transform: translateX(2px); }
  }
`;

const SearchBarContainer = styled.div`
  background: white;
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  box-sizing: border-box;
  overflow: hidden;
`;

const SearchWrapper = styled.div`
  position: relative;
  max-width: 300px;
  min-width: 200px;
  flex: 1;
  display: flex;
  align-items: center;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 8px 36px 8px 12px;
  border: 1px solid #dfe1e6;
  border-radius: 4px;
  font-size: 13px;
  color: #172b4d;
  background: white;
  transition: border-color 0.2s ease;
  font-weight: 600;
  box-sizing: border-box;
  
  &:focus {
    outline: none;
    border-color: #0052cc;
    box-shadow: 0 0 0 2px rgba(0, 82, 204, 0.1);
  }
  
  &::placeholder {
    color: #6b778c;
    font-weight: 600;
  }
`;

const SearchIcon = styled.div`
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  color: #6b778c;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  pointer-events: none;
`;

const ClearButton = styled.button`
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #6b778c;
  cursor: pointer;
  padding: 2px;
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  transition: all 0.2s ease;
  
  &:hover {
    background: #f4f5f7;
    color: #172b4d;
  }
`;

// New styled components for improved Clear Filter UI
const FilterContainer = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%);
  border: 2px solid #2196f3;
  border-radius: 12px;
  padding: 12px 16px;
  box-shadow: 0 4px 12px rgba(33, 150, 243, 0.15);
  max-width: 400px;
  min-width: 250px;
  flex-shrink: 0;
  transition: all 0.3s ease;
  animation: fadeInUp 0.4s ease-out;
  
  &:hover {
    box-shadow: 0 6px 16px rgba(33, 150, 243, 0.2);
    transform: translateY(-1px);
  }
  
  @media (max-width: 768px) {
    max-width: 320px;
    min-width: 200px;
    padding: 10px 12px;
    gap: 8px;
  }
`;

const FilterInfo = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex: 1;
  min-width: 0;
`;

const FilterIcon = styled.div`
  width: 20px;
  height: 20px;
  background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 10px;
  font-weight: bold;
  flex-shrink: 0;
  box-shadow: 0 2px 4px rgba(33, 150, 243, 0.3);
  animation: pulse 2s infinite;
`;

const FilterText = styled.div`
  font-size: 13px;
  color: #1976d2;
  font-weight: 500;
  line-height: 1.4;
  word-wrap: break-word;
  overflow-wrap: break-word;
  max-width: 280px;
  
  strong {
    color: #0d47a1;
    font-weight: 600;
  }
  
  @media (max-width: 768px) {
    font-size: 12px;
    max-width: 200px;
  }
`;

const ClearFilterButton = styled.button`
  background: linear-gradient(135deg, #ff4757 0%, #ff3742 100%);
  border: none;
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12px;
  color: white;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 3px 8px rgba(255, 71, 87, 0.25);
  flex-shrink: 0;
  min-width: fit-content;
  position: relative;
  overflow: hidden;
  align-self: flex-start;
  
  &:hover {
    background: linear-gradient(135deg, #ff3742 0%, #ff2e3a 100%);
    transform: translateY(-2px);
    box-shadow: 0 5px 12px rgba(255, 71, 87, 0.35);
  }
  
  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 6px rgba(255, 71, 87, 0.3);
  }
  
  &:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(255, 71, 87, 0.2);
  }
  
  &:focus:not(:focus-visible) {
    box-shadow: 0 3px 8px rgba(255, 71, 87, 0.25);
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.5s;
  }
  
  &:hover::before {
    left: 100%;
  }
  
  @media (max-width: 768px) {
    padding: 6px 10px;
    font-size: 11px;
    gap: 4px;
  }
`;

const SuggestionsDropdown = styled.div`
  position: fixed;
  background: white;
  border: 1px solid #dfe1e6;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 9999999;
  max-height: 300px;
  overflow-y: auto;
  width: ${props => props.$width || 'auto'};
  top: ${props => props.$top || 'auto'};
  left: ${props => props.$left || 'auto'};
`;

const SuggestionItem = styled.div`
  padding: 12px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f4f5f7;
  display: flex;
  align-items: center;
  gap: 12px;
  
  &:hover {
    background: #f4f5f7;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const SuggestionIcon = styled.div`
  color: #0052cc;
  display: flex;
  align-items: center;
`;

const SuggestionContent = styled.div`
  flex: 1;
`;

const SuggestionTitle = styled.div`
  font-weight: 600;
  color: #172b4d;
  font-size: 14px;
`;

const SuggestionSubtitle = styled.div`
  font-size: 12px;
  color: #6b778c;
  margin-top: 2px;
`;

const Badge = styled.span`
  display: inline-block;
  padding: 2px 6px;
  font-size: 10px;
  font-weight: 600;
  border-radius: 3px;
  text-transform: uppercase;
  margin-top: 4px;
  ${props => props.type === 'project' ? `
    background-color: #e3f2fd;
    color: #1976d2;
  ` : `
    background-color: #f3e5f5;
    color: #7b1fa2;
  `}
`;

const NoResults = styled.div`
  padding: 16px;
  text-align: center;
  color: #6b778c;
  font-size: 14px;
  font-weight: 600;
`;

const SearchBar = ({ projects, issues, onSelectItem, selectedProject, selectedIssues, onClearFilters, onSubmitTimesheet, onSaveTimesheet, weekTotal, isSubmitting, isSaving }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const [showClearFeedback, setShowClearFeedback] = useState(false);

  // Close dropdown when clicking outside and handle window resize
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) && 
          inputRef.current && !inputRef.current.contains(event.target)) {
        setShowSuggestions(false);
        setSelectedIndex(-1);
      }
    };

    const handleResize = () => {
      if (showSuggestions) {
        calculateDropdownPosition();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleResize);
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleResize);
    };
  }, [showSuggestions]);

  // Generate suggestions based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const term = searchTerm.toLowerCase();
    const results = [];

    // Search in projects - only match starting letters exactly
    projects.forEach(project => {
      const nameMatch = project.name.toLowerCase().startsWith(term);
      const keyMatch = project.key.toLowerCase().startsWith(term);
      
      if (nameMatch || keyMatch) {
        results.push({
          id: project.id,
          title: project.name,
          type: 'project',
          item: project,
          matchType: nameMatch ? 'name' : 'key',
          matchText: nameMatch ? project.name : project.key
        });
      }
    });

    // Search in issues - only match starting letters exactly
    issues.forEach(issue => {
      const summaryMatch = issue.summary.toLowerCase().startsWith(term);
      const keyMatch = issue.key.toLowerCase().startsWith(term);
      
      if (summaryMatch || keyMatch) {
        results.push({
          id: issue.id,
          title: issue.summary,
          type: 'issue',
          item: issue,
          matchType: summaryMatch ? 'summary' : 'key',
          matchText: summaryMatch ? issue.summary : issue.key
        });
      }
    });

    // Sort results by match type priority and then alphabetically by the matched text
    const sortedResults = results.sort((a, b) => {
      // First sort by type: projects first, then issues
      if (a.type !== b.type) {
        return a.type === 'project' ? -1 : 1;
      }
      
      // Then sort by match type: name/summary first, then key
      if (a.matchType !== b.matchType) {
        return (a.matchType === 'name' || a.matchType === 'summary') ? -1 : 1;
      }
      
      // Finally sort alphabetically by the matched text
      return a.matchText.toLowerCase().localeCompare(b.matchText.toLowerCase());
    });

    setSuggestions(sortedResults.slice(0, 10)); // Limit to 10 results
    if (sortedResults.length > 0) {
      calculateDropdownPosition();
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
    setSelectedIndex(-1);
  }, [searchTerm, projects, issues]);

  const calculateDropdownPosition = () => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + window.scrollY,
        left: rect.left + window.scrollX,
        width: rect.width
      });
    }
  };

  const handleInputChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleClear = () => {
    setSearchTerm('');
    setSuggestions([]);
    setShowSuggestions(false);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const handleClearFilters = () => {
    setShowClearFeedback(true);
    setTimeout(() => {
      setShowClearFeedback(false);
      onClearFilters();
    }, 200);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && suggestions[selectedIndex]) {
          handleSelectItem(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const handleSelectItem = (suggestion) => {
    console.log('SearchBar: handleSelectItem called:', suggestion);
    console.log('SearchBar: onSelectItem prop:', onSelectItem);
    
    if (onSelectItem && typeof onSelectItem === 'function') {
      onSelectItem(suggestion.item, suggestion.type);
    } else {
      console.error('SearchBar: onSelectItem is not a function:', onSelectItem);
    }
    
    setSearchTerm('');
    setSuggestions([]);
    setShowSuggestions(false);
    setSelectedIndex(-1);
  };

  const getIcon = (type) => {
    switch (type) {
      case 'project':
        return '📁';
      case 'issue':
        return '📋';
      default:
        return '🔍';
    }
  };

    return (
    <SearchBarContainer>
      {/* Search Section */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
        <SearchWrapper>
          <SearchInput
            ref={inputRef}
            type="text"
            placeholder="Search Projects/Tasks"
            value={searchTerm}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (searchTerm) {
                calculateDropdownPosition();
                setShowSuggestions(true);
              }
            }}
          />
          
          {searchTerm ? (
            <ClearButton onClick={handleClear}>
              <FiX size={16} />
            </ClearButton>
          ) : (
            <SearchIcon>
              <FiSearch size={16} />
            </SearchIcon>
          )}

          {showSuggestions && (
            <SuggestionsDropdown 
              ref={dropdownRef}
              $top={`${dropdownPosition.top}px`}
              $left={`${dropdownPosition.left}px`}
              $width={`${dropdownPosition.width}px`}
            >
              {suggestions.length > 0 ? (
                suggestions.map((suggestion, index) => (
                  <SuggestionItem
                    key={`${suggestion.type}-${suggestion.id}`}
                    onClick={() => handleSelectItem(suggestion)}
                    style={{
                      backgroundColor: index === selectedIndex ? '#f4f5f7' : 'white'
                    }}
                  >
                    <SuggestionIcon>
                      {getIcon(suggestion.type)}
                    </SuggestionIcon>
                    <SuggestionContent>
                      <SuggestionTitle>{suggestion.title}</SuggestionTitle>
                      <Badge type={suggestion.type}>
                        {suggestion.type === 'project' ? 'Project' : 'Task'}
                      </Badge>
                    </SuggestionContent>
                  </SuggestionItem>
                ))
              ) : (
                <NoResults>No projects or tasks found</NoResults>
              )}
            </SuggestionsDropdown>
          )}
        </SearchWrapper>
        
        {/* Clear Filters Button - Only show for search-based selections, not checkbox selections */}
        {selectedProject && (
          <FilterContainer>
            <FilterInfo>
              <FilterIcon>i</FilterIcon>
                             <FilterText
                               title={selectedProject && selectedIssues?.length > 0 
                                 ? `Project: ${selectedProject.name}\nTask: ${selectedIssues[0].summary}`
                                 : `Project: ${selectedProject.name}`
                               }
                             >
                 {selectedProject && selectedIssues?.length > 0 ? (
                   <>
                     <strong>Project:</strong> {selectedProject.name}<br />
                     <strong>Task:</strong> {selectedIssues[0].summary}
                   </>
                 ) : (
                   <>
                     <strong>Project:</strong> {selectedProject.name}
                   </>
                 )}
               </FilterText>
            </FilterInfo>
                         <ClearFilterButton 
               onClick={handleClearFilters} 
               onKeyDown={(e) => {
                 if (e.key === 'Enter' || e.key === ' ') {
                   e.preventDefault();
                   handleClearFilters();
                 }
               }}
               title="Clear all filters and show all projects/tasks"
               aria-label="Clear all filters"
               role="button"
               tabIndex={0}
               style={{
                 animation: showClearFeedback ? 'shake 0.3s ease-in-out' : 'none'
               }}
             >
               <FiX size={12} />
               Clear Filters
             </ClearFilterButton>
          </FilterContainer>
        )}
      </div>
      
            {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexShrink: 0 }}>
        {/* Save Timesheet Button */}
        {onSaveTimesheet && (
          <button
            onClick={onSaveTimesheet}
            disabled={isSaving}
            style={{
              background: '#0052cc',
              color: 'white',
              padding: '6px 12px',
              borderRadius: '6px',
              fontWeight: '600',
              fontSize: '12px',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(0, 82, 204, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              flexShrink: 0,
              whiteSpace: 'nowrap',
              minWidth: 'fit-content',
              maxWidth: '120px',
              position: 'relative',
              height: '32px'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#0747a6';
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 12px rgba(0, 82, 204, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#0052cc';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 2px 8px rgba(0, 82, 204, 0.3)';
            }}
            title="Your Timesheet will be Saved as Draft"
          >
            {isSaving ? (
              <>
                <div style={{
                  width: '12px',
                  height: '12px',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  borderTop: '2px solid white',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}></div>
                Saving...
              </>
            ) : (
              'Save Timesheet'
            )}
          </button>
        )}
        
        {/* Submit Timesheet Button */}
        {onSubmitTimesheet && (
          <button
            onClick={onSubmitTimesheet}
            disabled={isSubmitting}
            style={{
              background: '#36b37e',
              color: 'white',
              padding: '6px 12px',
              borderRadius: '6px',
              fontWeight: '600',
              fontSize: '12px',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 8px rgba(54, 179, 126, 0.3)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              flexShrink: 0,
              whiteSpace: 'nowrap',
              minWidth: 'fit-content',
              maxWidth: '120px',
              height: '32px'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = '#2d9d6b';
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 12px rgba(54, 179, 126, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = '#36b37e';
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 2px 8px rgba(54, 179, 126, 0.3)';
            }}
            title="Submit your timesheet for approval"
          >
            {isSubmitting ? (
              <>
                <div style={{
                  width: '12px',
                  height: '12px',
                  border: '2px solid transparent',
                  borderTop: '2px solid white',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite'
                }}></div>
                Submitting...
              </>
            ) : (
              'Submit Timesheet'
            )}
          </button>
        )}
      </div>
    </SearchBarContainer>
  );
};

export default SearchBar;