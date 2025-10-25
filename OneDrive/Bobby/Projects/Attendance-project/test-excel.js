const XLSX = require('xlsx');

// Create sample data
const data = [
  {
    'Regd No': '20CS001',
    'Name': 'John Doe',
    'Semester': 3,
    'Regulation': 'R20',
    'Parent Email': 'john.parent@email.com',
    'Parent Phone': '9876543210',
    'CS301_H': 45,
    'CS301_A': 42,
    'CS302_H': 50,
    'CS302_A': 48,
    'CS303_H': 40,
    'CS303_A': 35
  },
  {
    'Regd No': '20CS002', 
    'Name': 'Jane Smith',
    'Semester': 3,
    'Regulation': 'R20',
    'Parent Email': 'jane.parent@email.com',
    'Parent Phone': '9876543211',
    'CS301_H': 45,
    'CS301_A': 40,
    'CS302_H': 50,
    'CS302_A': 45,
    'CS303_H': 40,
    'CS303_A': 38
  }
];

// Create workbook and worksheet
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(data);

// Add worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, "Attendance");

// Write file
XLSX.writeFile(wb, "test-attendance.xlsx");
console.log("Test Excel file created: test-attendance.xlsx");
