// Test script for Individual Timesheet Functionality
// Run this in the browser console to test the timesheet features

const testIndividualTimesheet = async () => {
  console.log('🧪 Testing Individual Timesheet Functionality...');
  
  const results = {
    passed: 0,
    failed: 0,
    tests: []
  };

  const addTest = (name, passed, details = '') => {
    results.tests.push({ name, passed, details });
    if (passed) {
      results.passed++;
      console.log(`✅ ${name}`);
    } else {
      results.failed++;
      console.log(`❌ ${name}: ${details}`);
    }
  };

  // Test 1: Check if WeeklyTimesheet component exists
  try {
    if (typeof window.debugWeeklyTimesheet === 'function') {
      const debugInfo = window.debugWeeklyTimesheet();
      addTest('WeeklyTimesheet Component Available', true);
      addTest('Projects Loaded', debugInfo.projects > 0, `Found ${debugInfo.projects} projects`);
      addTest('Issues Loaded', debugInfo.issues > 0, `Found ${debugInfo.issues} issues`);
    } else {
      addTest('WeeklyTimesheet Component Available', false, 'debugWeeklyTimesheet function not found');
    }
  } catch (error) {
    addTest('WeeklyTimesheet Component Available', false, error.message);
  }

  // Test 2: Check if time input validation works
  try {
    // Test valid time formats
    const validTimes = ['08:00', '12:30', '16:45', '00:00', '23:59'];
    const invalidTimes = ['25:00', '12:60', 'abc', '8:30', '08:5'];
    
    let validCount = 0;
    let invalidCount = 0;
    
    // This would need to be tested in the actual component context
    // For now, we'll simulate the validation logic
    const validateTimeFormat = (time) => {
      if (!time || time === '') return true;
      if (time.length < 5) return true;
      const timeRegex = /^([0-9]|0[0-9]|1[0-9]|2[0-3]):([0-5][0-9])$/;
      if (!timeRegex.test(time)) return false;
      const [hours, minutes] = time.split(':').map(Number);
      if (hours > 24 || minutes > 59) return false;
      if (hours === 24 && minutes > 0) return false;
      return true;
    };
    
    validTimes.forEach(time => {
      if (validateTimeFormat(time)) validCount++;
    });
    
    invalidTimes.forEach(time => {
      if (!validateTimeFormat(time)) invalidCount++;
    });
    
    addTest('Time Validation - Valid Times', validCount === validTimes.length, `${validCount}/${validTimes.length} valid times passed`);
    addTest('Time Validation - Invalid Times', invalidCount === invalidTimes.length, `${invalidCount}/${invalidTimes.length} invalid times correctly rejected`);
  } catch (error) {
    addTest('Time Validation', false, error.message);
  }

  // Test 3: Check localStorage functionality
  try {
    const testData = { test: 'data', timestamp: Date.now() };
    localStorage.setItem('timesheet_test', JSON.stringify(testData));
    const retrieved = JSON.parse(localStorage.getItem('timesheet_test'));
    localStorage.removeItem('timesheet_test');
    
    addTest('LocalStorage Read/Write', retrieved.test === 'data', 'LocalStorage is working');
  } catch (error) {
    addTest('LocalStorage Read/Write', false, error.message);
  }

  // Test 4: Check if debug functions are available
  try {
    const debugFunctions = [
      'debugWeeklyTimesheet',
      'debugRefreshMyTimesheet',
      'debugCheckLocalStorage',
      'debugCheckSavedEntries',
      'debugTimesheetData'
    ];
    
    let availableFunctions = 0;
    debugFunctions.forEach(funcName => {
      if (typeof window[funcName] === 'function') {
        availableFunctions++;
      }
    });
    
    addTest('Debug Functions Available', availableFunctions > 0, `${availableFunctions}/${debugFunctions.length} debug functions available`);
  } catch (error) {
    addTest('Debug Functions Available', false, error.message);
  }

  // Test 5: Check browser compatibility
  try {
    const userAgent = navigator.userAgent;
    const isChrome = userAgent.includes('Chrome');
    const isFirefox = userAgent.includes('Firefox');
    const isSafari = userAgent.includes('Safari') && !userAgent.includes('Chrome');
    const isEdge = userAgent.includes('Edge');
    
    const isSupported = isChrome || isFirefox || isSafari || isEdge;
    addTest('Browser Compatibility', isSupported, `Browser: ${navigator.userAgent.split(' ')[0]}`);
  } catch (error) {
    addTest('Browser Compatibility', false, error.message);
  }

  // Test 6: Check if required APIs are available
  try {
    const requiredAPIs = [
      'localStorage',
      'sessionStorage',
      'JSON',
      'Date',
      'console'
    ];
    
    let availableAPIs = 0;
    requiredAPIs.forEach(apiName => {
      if (window[apiName] !== undefined) {
        availableAPIs++;
      }
    });
    
    addTest('Required APIs Available', availableAPIs === requiredAPIs.length, `${availableAPIs}/${requiredAPIs.length} APIs available`);
  } catch (error) {
    addTest('Required APIs Available', false, error.message);
  }

  // Summary
  console.log('\n📊 Test Results Summary:');
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📈 Success Rate: ${Math.round((results.passed / (results.passed + results.failed)) * 100)}%`);
  
  if (results.failed === 0) {
    console.log('🎉 All tests passed! Individual timesheet functionality should work correctly.');
  } else {
    console.log('⚠️ Some tests failed. Check the troubleshooting guide for solutions.');
  }
  
  return results;
};

// Run the test
testIndividualTimesheet().catch(error => {
  console.error('Test execution failed:', error);
});

// Export for manual testing
window.testIndividualTimesheet = testIndividualTimesheet;

