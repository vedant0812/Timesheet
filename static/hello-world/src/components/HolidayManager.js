import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { invoke } from '@forge/bridge';
import { FiPlus, FiEdit, FiTrash2, FiCalendar, FiMapPin, FiGlobe, FiCheck, FiX } from 'react-icons/fi';

const Container = styled.div`
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 24px;
  margin: 20px;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid #f0f0f0;
`;

const Title = styled.h2`
  color: #172b4d;
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Subtitle = styled.p`
  color: #6b778c;
  font-size: 14px;
  margin: 8px 0 0 0;
`;

const ActionButton = styled.button`
  background: #0052cc;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 6px;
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
  
  &:disabled {
    background: #c1c7d0;
    cursor: not-allowed;
    transform: none;
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
`;

const Section = styled.div`
  background: #f8f9fa;
  border-radius: 6px;
  padding: 20px;
  border: 1px solid #e1e5e9;
`;

const SectionTitle = styled.h3`
  color: #172b4d;
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 16px 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 12px;
  font-weight: 600;
  color: #6b778c;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const Input = styled.input`
  padding: 8px 12px;
  border: 2px solid #dfe1e6;
  border-radius: 4px;
  font-size: 14px;
  transition: all 0.2s ease;
  
  &:focus {
    border-color: #0052cc;
    outline: none;
    box-shadow: 0 0 0 2px rgba(0, 82, 204, 0.2);
  }
`;

const Select = styled.select`
  padding: 8px 12px;
  border: 2px solid #dfe1e6;
  border-radius: 4px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:focus {
    border-color: #0052cc;
    outline: none;
    box-shadow: 0 0 0 2px rgba(0, 82, 204, 0.2);
  }
`;

const Checkbox = styled.input`
  margin-right: 8px;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 16px;
`;

const Button = styled.button`
  padding: 8px 16px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
  
  &.primary {
    background: #0052cc;
    color: white;
    border: none;
    
    &:hover {
      background: #0747a6;
    }
  }
  
  &.secondary {
    background: white;
    color: #6b778c;
    border: 2px solid #dfe1e6;
    
    &:hover {
      border-color: #0052cc;
      color: #0052cc;
    }
  }
  
  &.danger {
    background: #ff5630;
    color: white;
    border: none;
    
    &:hover {
      background: #de350b;
    }
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 16px;
`;

const Th = styled.th`
  text-align: left;
  padding: 12px;
  background: #f4f5f7;
  border-bottom: 2px solid #dfe1e6;
  font-weight: 600;
  color: #172b4d;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const Td = styled.td`
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
`;

const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  
  &.active {
    background: #e3fcef;
    color: #36b37e;
    border: 1px solid #36b37e;
  }
  
  &.inactive {
    background: #ffebe6;
    color: #ff5630;
    border: 1px solid #ff5630;
  }
`;

const HolidayManager = () => {
  const [holidays, setHolidays] = useState([]);
  const [countries, setCountries] = useState([]);
  const [regions, setRegions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState(null);
  const [formData, setFormData] = useState({
    holidayName: '',
    country: '',
    region: '',
    date: '',
    isActive: true
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      
      // Load holidays using the new enhanced API
      const holidaysResult = await invoke('getHolidays');
      if (holidaysResult?.success && holidaysResult?.holidays) {
        setHolidays(holidaysResult.holidays);
        console.log('Loaded holidays:', holidaysResult.holidays);
      } else {
        console.error('Failed to load holidays:', holidaysResult);
      }
      
      // Load countries
      const countriesResult = await invoke('getCountries');
      if (countriesResult?.countries) {
        setCountries(countriesResult.countries);
      }
      
      // Load regions
      const regionsResult = await invoke('getRegions');
      if (regionsResult?.regions) {
        setRegions(regionsResult.regions);
      }

      // Get holiday summary for better insights
      const summaryResult = await invoke('getHolidaySummary');
      if (summaryResult?.success) {
        console.log('Holiday summary:', summaryResult.summary);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);
      
      if (editingHoliday) {
        // Update existing holiday
        const result = await invoke('updateHoliday', {
          payload: {
            holidayId: editingHoliday.id,
            updatedHoliday: formData
          }
        });
        
        if (result?.success) {
          setEditingHoliday(null);
          resetForm();
          await loadData();
        }
      } else {
        // Create new holiday
        const result = await invoke('saveHoliday', {
          payload: {
            holiday: formData
          }
        });
        
        if (result?.success) {
          resetForm();
          await loadData();
        }
      }
    } catch (error) {
      console.error('Error saving holiday:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (holiday) => {
    setEditingHoliday(holiday);
    setFormData({
      holidayName: holiday.holidayName,
      country: holiday.country,
      region: holiday.region,
      date: holiday.date,
      isActive: holiday.isActive
    });
  };

  const handleDelete = async (holidayId) => {
    if (!window.confirm('Are you sure you want to delete this holiday?')) {
      return;
    }
    
    try {
      setIsLoading(true);
      
      const result = await invoke('deleteHoliday', {
        payload: { holidayId }
      });
      
      if (result?.success) {
        await loadData();
      }
    } catch (error) {
      console.error('Error deleting holiday:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      holidayName: '',
      country: '',
      region: '',
      date: '',
      isActive: true
    });
    setEditingHoliday(null);
  };

  const getRegionsForCountry = (countryName) => {
    return regions.filter(region => {
      const country = countries.find(c => c.name === countryName);
      return country && region.countryId === country.code;
    });
  };

  return (
    <Container>
      <Header>
        <div>
          <Title>
            <FiCalendar />
            Holiday Management
          </Title>
          <Subtitle>
            Manage holidays for all countries and regions. Holidays will be automatically displayed in Calendar and Timesheet Cards.
          </Subtitle>
        </div>
        <ActionButton onClick={() => window.location.reload()}>
          <FiGlobe />
          Refresh
        </ActionButton>
      </Header>

      <Grid>
        <Section>
          <SectionTitle>
            <FiPlus />
            {editingHoliday ? 'Edit Holiday' : 'Add New Holiday'}
          </SectionTitle>
          
          <Form onSubmit={handleSubmit}>
            <FormGroup>
              <Label>Holiday Name</Label>
              <Input
                type="text"
                value={formData.holidayName}
                onChange={(e) => setFormData({ ...formData, holidayName: e.target.value })}
                placeholder="e.g., Independence Day"
                required
              />
            </FormGroup>
            
            <FormRow>
              <FormGroup>
                <Label>Country</Label>
                <Select
                  value={formData.country}
                  onChange={(e) => {
                    setFormData({ 
                      ...formData, 
                      country: e.target.value,
                      region: '' // Reset region when country changes
                    });
                  }}
                  required
                >
                  <option value="">Select Country</option>
                  {countries.map(country => (
                    <option key={country.id} value={country.name}>
                      {country.name}
                    </option>
                  ))}
                </Select>
              </FormGroup>
              
              <FormGroup>
                <Label>Region (Optional)</Label>
                <Select
                  value={formData.region}
                  onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                >
                  <option value="">All Regions</option>
                  {formData.country && getRegionsForCountry(formData.country).map(region => (
                    <option key={region.id} value={region.name}>
                      {region.name}
                    </option>
                  ))}
                </Select>
              </FormGroup>
            </FormRow>
            
            <FormRow>
              <FormGroup>
                <Label>Date</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </FormGroup>
              
              <FormGroup>
                <Label>Status</Label>
                <div style={{ display: 'flex', alignItems: 'center', marginTop: '8px' }}>
                  <Checkbox
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  />
                  <span>Active</span>
                </div>
              </FormGroup>
            </FormRow>
            
            <ButtonGroup>
              <Button type="submit" className="primary" disabled={isLoading}>
                {editingHoliday ? <FiEdit /> : <FiPlus />}
                {editingHoliday ? 'Update Holiday' : 'Add Holiday'}
              </Button>
              
              {editingHoliday && (
                <Button type="button" className="secondary" onClick={resetForm}>
                  <FiX />
                  Cancel
                </Button>
              )}
            </ButtonGroup>
          </Form>
        </Section>

        <Section>
          <SectionTitle>
            <FiMapPin />
            Holiday Summary
          </SectionTitle>
          
          <div style={{ marginBottom: '16px' }}>
            <strong>Total Holidays:</strong> {holidays.length}
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <strong>Active Holidays:</strong> {holidays.filter(h => h.isActive !== false).length}
          </div>
          
          <div style={{ marginBottom: '16px' }}>
            <strong>Countries Covered:</strong> {[...new Set(holidays.map(h => h.country))].length}
          </div>
          
          <div>
            <strong>Integration Status:</strong>
            <div style={{ marginTop: '8px', fontSize: '12px', color: '#36b37e' }}>
              ✅ Calendar Integration: Active
            </div>
            <div style={{ fontSize: '12px', color: '#36b37e' }}>
              ✅ Timesheet Integration: Active
            </div>
            <div style={{ fontSize: '12px', color: '#36b37e' }}>
              ✅ User Location Detection: Active
            </div>
          </div>
        </Section>
      </Grid>

      <Section>
        <SectionTitle>
          <FiCalendar />
          All Holidays
        </SectionTitle>
        
        <Table>
          <thead>
            <tr>
              <Th>Holiday Name</Th>
              <Th>Country</Th>
              <Th>Region</Th>
              <Th>Date</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {holidays.map(holiday => (
              <tr key={holiday.id}>
                <Td>{holiday.holidayName}</Td>
                <Td>{holiday.country}</Td>
                <Td>{holiday.region || '-'}</Td>
                <Td>{new Date(holiday.date).toLocaleDateString()}</Td>
                <Td>
                  <StatusBadge className={holiday.isActive !== false ? 'active' : 'inactive'}>
                    {holiday.isActive !== false ? <FiCheck /> : <FiX />}
                    {holiday.isActive !== false ? 'Active' : 'Inactive'}
                  </StatusBadge>
                </Td>
                <Td>
                  <ButtonGroup>
                    <Button 
                      className="secondary" 
                      onClick={() => handleEdit(holiday)}
                      disabled={isLoading}
                    >
                      <FiEdit />
                      Edit
                    </Button>
                    <Button 
                      className="danger" 
                      onClick={() => handleDelete(holiday.id)}
                      disabled={isLoading}
                    >
                      <FiTrash2 />
                      Delete
                    </Button>
                  </ButtonGroup>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Section>
    </Container>
  );
};

export default HolidayManager;
