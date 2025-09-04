import React from 'react';
import styled from 'styled-components';

const SummaryContainer = styled.div`
  background: white;
  border-radius: 6px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  height: fit-content;
`;

const LegendSection = styled.div`
  margin-bottom: 20px;
`;

const LegendTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #172b4d;
  margin-bottom: 10px;
`;

const LegendGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 6px;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: #6b778c;
`;

const LegendDot = styled.div`
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: ${props => props.color};
`;

const ProjectEffortsSection = styled.div`
  margin-bottom: 20px;
`;

const ProjectEffortsTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #172b4d;
  margin-bottom: 10px;
`;

const ProjectItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px solid #f4f5f7;
  font-size: 13px;
`;

const ProjectName = styled.span`
  color: #172b4d;
  flex: 1;
`;

const ProjectHours = styled.span`
  font-weight: 600;
  color: #0052cc;
`;

const OverallEffortsSection = styled.div`
  border-top: 1px solid #e1e5e9;
  padding-top: 12px;
`;

const OverallEffortsTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #172b4d;
  margin-bottom: 10px;
`;

const OverallTotal = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 14px;
  font-weight: 600;
  color: #172b4d;
`;

const TotalHours = styled.span`
  color: #0052cc;
  font-size: 16px;
`;

const ProjectSummary = ({ weekData, selectedProject, weekTotal }) => {
  const formatHours = (hours) => {
    if (!hours || hours === 0) return '00:00';
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const getProjectHours = () => {
    // Calculate hours for the selected project
    // In a real app, this would be based on actual logged work
    return weekTotal;
  };

  return (
    <SummaryContainer>
      <LegendSection>
        <LegendTitle>Legend</LegendTitle>
        <LegendGrid>
          <LegendItem>
            <LegendDot color="#ff8b00" />
            <span>Working</span>
          </LegendItem>
          <LegendItem>
            <LegendDot color="#4c9aff" />
            <span>Holiday</span>
          </LegendItem>
          <LegendItem>
            <LegendDot color="#0052cc" />
            <span>Leave</span>
          </LegendItem>
          <LegendItem>
            <LegendDot color="#6b778c" />
            <span>Weekly Off</span>
          </LegendItem>
        </LegendGrid>
      </LegendSection>

      <ProjectEffortsSection>
        <ProjectEffortsTitle>This Week Project Efforts</ProjectEffortsTitle>
        {selectedProject && (
          <ProjectItem>
            <ProjectName>{selectedProject.name}:</ProjectName>
            <ProjectHours>{formatHours(getProjectHours())}</ProjectHours>
          </ProjectItem>
        )}
      </ProjectEffortsSection>

      <OverallEffortsSection>
        <OverallEffortsTitle>Overall Efforts</OverallEffortsTitle>
        <OverallTotal>
          <span>- {formatHours(weekTotal)}</span>
          <TotalHours>{formatHours(weekTotal)}</TotalHours>
        </OverallTotal>
      </OverallEffortsSection>
    </SummaryContainer>
  );
};

export default ProjectSummary;



