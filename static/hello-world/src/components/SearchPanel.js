import React, { useState } from 'react';
import styled from 'styled-components';
import { FiInfo, FiSettings, FiCheck } from 'react-icons/fi';

const SearchPanelContainer = styled.div`
  background: white;
  border-radius: 6px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  height: fit-content;
  overflow-y: auto;
  max-height: 600px;
`;



const QuickEntrySection = styled.div`
  margin-bottom: 24px;
`;

const QuickEntryTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #172b4d;
  margin-bottom: 12px;
`;

const QuickEntryRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
`;

const QuickEntryLabel = styled.label`
  font-size: 14px;
  color: #172b4d;
  min-width: 80px;
`;

const QuickEntryInput = styled.input`
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #dfe1e6;
  border-radius: 4px;
  font-size: 14px;
  
  &:focus {
    border-color: #0052cc;
    outline: none;
  }
  
  &.error {
    border-color: #d73a49;
  }
`;

const QuickEntryButton = styled.button`
  padding: 8px 12px;
  background: #0052cc;
  color: white;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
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

const ProjectsSection = styled.div`
  margin-bottom: 24px;
`;

const ProjectsTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #172b4d;
  margin-bottom: 12px;
`;

const ProjectItem = styled.div`
  margin-bottom: 12px;
`;

const ProjectHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
  cursor: pointer;
`;

const ProjectCheckbox = styled.input`
  margin: 0;
`;

const ProjectName = styled.span`
  flex: 1;
  font-size: 13px;
  color: #0052cc;
  text-decoration: underline;
  cursor: pointer;
  word-wrap: break-word;
  overflow-wrap: break-word;
  line-height: 1.3;
`;

const ProjectIcon = styled.div`
  color: #6b778c;
  cursor: pointer;
  
  &:hover {
    color: #172b4d;
  }
`;

const TasksList = styled.div`
  margin-left: 20px;
`;

const TaskItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
  cursor: pointer;
  
  &:hover {
    background: #f4f5f7;
  }
`;

const TaskCheckbox = styled.input`
  margin: 0;
`;

const TaskName = styled.span`
  flex: 1;
  font-size: 13px;
  color: ${props => props.selected ? '#0052cc' : '#172b4d'};
  text-decoration: ${props => props.selected ? 'underline' : 'none'};
  opacity: ${props => props.disabled ? 0.5 : 1};
  word-wrap: break-word;
  overflow-wrap: break-word;
  line-height: 1.3;
`;

const TaskIcon = styled.div`
  color: #6b778c;
  cursor: pointer;
  
  &:hover {
    color: #172b4d;
  }
`;

const ErrorMessage = styled.div`
  color: #d73a49;
  font-size: 11px;
  margin-top: 3px;
`;

const SearchPanel = ({ 
  projects, 
  issues, 
  selectedProject, 
  selectedIssue, 
  filters, 
  onProjectSelect, 
  onIssueSelect, 
  onFilterChange, 
  onQuickEntry 
}) => {
  const [quickEntryValue, setQuickEntryValue] = useState('');
  const [quickEntryError, setQuickEntryError] = useState('');

  const validateTimeFormat = (time) => {
    const timeRegex = /^([0-9]|0[0-9]|1[0-9]|2[0-3]):([0-5][0-9])$/;
    if (!timeRegex.test(time)) {
      return false;
    }
    
    const [hours, minutes] = time.split(':').map(Number);
    if (hours > 24 || minutes > 59) {
      return false;
    }
    
    return true;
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

    onQuickEntry(totalHours);
    setQuickEntryValue('');
    setQuickEntryError('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleQuickEntry();
    }
  };

  const handleQuickEntryChange = (e) => {
    setQuickEntryValue(e.target.value);
    if (quickEntryError) {
      setQuickEntryError('');
    }
  };



  return (
    <SearchPanelContainer>
      <QuickEntrySection>
        <QuickEntryTitle>Quick Entry</QuickEntryTitle>
        <QuickEntryRow>
          <QuickEntryLabel>Quick Entry:</QuickEntryLabel>
          <QuickEntryInput
            type="text"
            placeholder="HH:MM"
            value={quickEntryValue}
            onChange={handleQuickEntryChange}
            onKeyDown={handleKeyDown}
            className={quickEntryError ? 'error' : ''}
          />
          <QuickEntryButton 
            onClick={handleQuickEntry}
            disabled={!quickEntryValue.trim()}
          >
            <FiCheck size={16} />
          </QuickEntryButton>
        </QuickEntryRow>
        {quickEntryError && <ErrorMessage>{quickEntryError}</ErrorMessage>}
      </QuickEntrySection>

      <ProjectsSection>
        <ProjectsTitle>Projects</ProjectsTitle>
        
        {projects.map((project) => (
          <ProjectItem key={project.id}>
            <ProjectHeader onClick={() => onProjectSelect(project)}>
              <ProjectCheckbox 
                type="checkbox" 
                checked={selectedProject && selectedProject.id === project.id} 
                readOnly 
              />
              <ProjectName title={project.name}>
                {project.name}
              </ProjectName>
              <ProjectIcon>
                <FiInfo size={16} />
              </ProjectIcon>
              <ProjectIcon>
                <FiSettings size={16} />
              </ProjectIcon>
            </ProjectHeader>
            
                         {selectedProject && selectedProject.id === project.id && (
               <TasksList>
                 {issues
                   .filter(issue => issue.projectKey === project.key)
                   .map((issue) => (
                    <TaskItem key={issue.id} onClick={() => onIssueSelect(issue)}>
                      <TaskCheckbox 
                        type="checkbox" 
                        checked={selectedIssue && selectedIssue.id === issue.id} 
                        readOnly 
                      />
                      <TaskName 
                        selected={selectedIssue && selectedIssue.id === issue.id}
                        disabled={!selectedProject || selectedProject.id !== project.id}
                        title={issue.summary}
                      >
                        {issue.summary}
                      </TaskName>
                      <TaskIcon>
                        <FiInfo size={16} />
                      </TaskIcon>
                      <TaskIcon>
                        <FiSettings size={16} />
                      </TaskIcon>
                    </TaskItem>
                  ))}
              </TasksList>
            )}
          </ProjectItem>
        ))}
      </ProjectsSection>
    </SearchPanelContainer>
  );
};

export default SearchPanel;
