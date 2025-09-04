/**
 * Format a date string to dd/mm/yyyy format
 * @param {string|Date} date - The date to format
 * @returns {string} - Formatted date string in dd/mm/yyyy format
 */
export const formatDateToDDMMYYYY = (date) => {
    if (!date) return '-';
    
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return '-';
      
      const day = d.getDate().toString().padStart(2, '0');
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const year = d.getFullYear();
      
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return '-';
    }
  };
  
  /**
   * Format a date string to YYYY-MM-DD format (for internal storage/API)
   * @param {string|Date} date - The date to format
   * @returns {string} - Formatted date string in YYYY-MM-DD format
   */
  export const formatDateToYYYYMMDD = (date) => {
    if (!date) return '';
    
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return '';
      
      const year = d.getFullYear();
      const month = (d.getMonth() + 1).toString().padStart(2, '0');
      const day = d.getDate().toString().padStart(2, '0');
      
      return `${year}-${month}-${day}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return '';
    }
  };
  
  /**
   * Get current date in YYYY-MM-DD format
   * @returns {string} - Current date in YYYY-MM-DD format
   */
  export const getCurrentDateYYYYMMDD = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  };
  
  /**
   * Check if a date string is valid
   * @param {string} dateString - Date string to validate
   * @returns {boolean} - True if valid, false otherwise
   */
  export const isValidDate = (dateString) => {
    if (!dateString) return false;
    
    try {
      const d = new Date(dateString);
      return !isNaN(d.getTime());
    } catch (error) {
      return false;
    }
  };
  