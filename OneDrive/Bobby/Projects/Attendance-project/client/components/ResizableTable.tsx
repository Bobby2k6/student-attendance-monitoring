//ResizableTable.tsx
import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { StudentRecord } from '@shared/types';

interface ResizableTableProps {
  students: StudentRecord[];
  subjects: Array<{ code: string; name: string }>;
  getPercentageBadgeColor: (percentage: number) => string;
}

export default function ResizableTable({ students, subjects, getPercentageBadgeColor }: ResizableTableProps) {
  // Safety checks
  if (!students || !Array.isArray(students)) {
    console.warn('ResizableTable: students is not an array', students);
    return <div>Error: Invalid student data</div>;
  }
  
  if (!subjects || !Array.isArray(subjects)) {
    console.warn('ResizableTable: subjects is not an array', subjects);
    return <div>Error: Invalid subjects data</div>;
  }

  // Initialize column widths
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    const initialWidths: Record<string, number> = {
      regNo: 140,
      name: 220,
      semester: 100,
      regulation: 120,
      overall: 100,
      parentContact: 180
    };
    
    // Set initial width for each subject column
    if (subjects && Array.isArray(subjects)) {
      subjects.forEach(subject => {
        if (subject && subject.code) {
          initialWidths[subject.code] = 180;
        }
      });
    }
    
    return initialWidths;
  });

  const [isResizing, setIsResizing] = useState<string | null>(null);
  const [startX, setStartX] = useState(0);
  const [startWidth, setStartWidth] = useState(0);

  const handleMouseDown = (columnKey: string, e: React.MouseEvent) => {
    setIsResizing(columnKey);
    setStartX(e.clientX);
    setStartWidth(columnWidths[columnKey]);
    e.preventDefault();
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizing) return;
    
    const diff = e.clientX - startX;
    const newWidth = Math.max(100, startWidth + diff); // Minimum width of 100px
    
    setColumnWidths(prev => ({
      ...prev,
      [isResizing]: newWidth
    }));
  };

  const handleMouseUp = () => {
    setIsResizing(null);
  };

  // Add event listeners for mouse move and up
  React.useEffect(() => {
    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isResizing, startX, startWidth]);

  const ResizeHandle = ({ columnKey }: { columnKey: string }) => (
    <div
      className="absolute right-0 top-0 bottom-0 w-2 bg-transparent hover:bg-blue-500 cursor-col-resize transition-colors z-30"
      onMouseDown={(e) => handleMouseDown(columnKey, e)}
      title="Drag to resize column"
    />
  );

  // Calculate total width of sticky columns for proper positioning
  const stickyColumnsWidth = columnWidths.regNo + columnWidths.name;

  return (
  <div className="overflow-auto border rounded-lg bg-white" style={{ maxHeight: '80vh' }}>
    <table className="w-full border-collapse">
      <thead className="bg-gray-50 sticky top-0 z-50">
        <tr>
          {/* Registration Number - Sticky in both directions */}
          <th 
            className="sticky left-0 top-0 bg-gray-50 border-b border-r-2 border-gray-300 text-left font-medium text-gray-700 relative group z-60"
            style={{ 
              width: `${columnWidths.regNo}px`,
              minWidth: `${columnWidths.regNo}px`,
              maxWidth: `${columnWidths.regNo}px`,
              padding: '12px 8px'
            }}
          >
            Reg No
            <ResizeHandle columnKey="regNo" />
          </th>

          {/* Name - Regular */}
          <th 
            className="bg-gray-50 border-b border-r border-gray-200 text-left font-medium text-gray-700 relative group"
            style={{ 
              width: `${columnWidths.name}px`,
              minWidth: `${columnWidths.name}px`,
              maxWidth: `${columnWidths.name}px`,
              padding: '12px 8px'
            }}
          >
            Name
            <ResizeHandle columnKey="name" />
          </th>

          {/* Semester - Regular */}
          <th 
            className="bg-gray-50 border-b border-r border-gray-200 text-center font-medium text-gray-700 relative group"
            style={{ 
              width: `${columnWidths.semester}px`,
              minWidth: `${columnWidths.semester}px`,
              maxWidth: `${columnWidths.semester}px`,
              padding: '12px 8px'
            }}
          >
            Semester
            <ResizeHandle columnKey="semester" />
          </th>

          {/* Regulation - Regular */}
          <th 
            className="bg-gray-50 border-b border-r border-gray-200 text-center font-medium text-gray-700 relative group"
            style={{ 
              width: `${columnWidths.regulation}px`,
              minWidth: `${columnWidths.regulation}px`,
              maxWidth: `${columnWidths.regulation}px`,
              padding: '12px 8px'
            }}
          >
            Regulation
            <ResizeHandle columnKey="regulation" />
          </th>

          {/* Subject Columns */}
          {subjects.map((subject) => (
            <th 
              key={subject.code}
              className="bg-gray-50 border-b border-l border-gray-200 text-center font-medium text-gray-700 relative group"
              style={{ 
                width: `${columnWidths[subject.code]}px`,
                minWidth: `${columnWidths[subject.code]}px`,
                maxWidth: `${columnWidths[subject.code]}px`,
                padding: '8px 4px'
              }}
            >
              <div className="text-xs">
                <div className="font-semibold">{subject.code}</div>
                <div className="text-gray-600 mt-1 leading-tight text-wrap">
                  {subject.name}
                </div>
                <div className="grid grid-cols-3 gap-1 mt-2 text-gray-500">
                  <div>H</div>
                  <div>A</div>
                  <div>%</div>
                </div>
              </div>
              <ResizeHandle columnKey={subject.code} />
            </th>
          ))}

          {/* Overall Percentage */}
          <th 
            className="bg-blue-100 border-b border-l-2 border-blue-400 text-center font-medium text-blue-800 relative group"
            style={{ 
              width: `${columnWidths.overall}px`,
              minWidth: `${columnWidths.overall}px`,
              maxWidth: `${columnWidths.overall}px`,
              padding: '12px 8px'
            }}
          >
            <div className="text-sm">
              <div className="font-semibold">Overall</div>
              <div className="text-xs text-blue-600">Average %</div>
            </div>
            <ResizeHandle columnKey="overall" />
          </th>

          {/* Parent Contact */}
          <th 
            className="bg-gray-50 border-b border-l border-gray-400 text-left font-medium text-gray-700 relative group"
            style={{ 
              width: `${columnWidths.parentContact}px`,
              minWidth: `${columnWidths.parentContact}px`,
              maxWidth: `${columnWidths.parentContact}px`,
              padding: '12px 8px'
            }}
          >
            Parent Contact
            <ResizeHandle columnKey="parentContact" />
          </th>
        </tr>
      </thead>

      <tbody>
        {students.map((student, index) => (
          <tr key={student.regd_no} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
            {/* Registration Number - Sticky horizontally only */}
            <td 
              className="sticky left-0 bg-inherit border-b border-r-2 border-gray-300 font-medium z-40"
              style={{ 
                width: `${columnWidths.regNo}px`,
                minWidth: `${columnWidths.regNo}px`,
                maxWidth: `${columnWidths.regNo}px`,
                padding: '8px'
              }}
            >
              <div className="truncate" title={student.regd_no}>
                {student.regd_no}
              </div>
            </td>

            {/* Name - Regular */}
            <td 
              className="border-b border-r border-gray-200"
              style={{ 
                width: `${columnWidths.name}px`,
                padding: '8px'
              }}
            >
              <div className="truncate" title={student.name}>
                {student.name}
              </div>
            </td>

            {/* Semester */}
            <td 
              className="border-b border-r border-gray-200 text-center"
              style={{ 
                width: `${columnWidths.semester}px`,
                padding: '8px'
              }}
            >
              {student.semester}
            </td>

            {/* Regulation */}
            <td 
              className="border-b border-r border-gray-200 text-center"
              style={{ 
                width: `${columnWidths.regulation}px`,
                padding: '8px'
              }}
            >
              <div className="truncate" title={student.regulation}>
                {student.regulation}
              </div>
            </td>

            {/* Subject Columns */}
            {subjects.map((subject) => {
              const subjectData = student.subjects[subject.code];
              return (
                <td 
                  key={subject.code}
                  className="border-b border-l border-gray-200 text-center"
                  style={{ 
                    width: `${columnWidths[subject.code]}px`,
                    padding: '4px 2px'
                  }}
                >
                  {subjectData ? (
                    <div className="grid grid-cols-3 gap-1 text-xs">
                      <div className="font-medium">{subjectData.held}</div>
                      <div className="font-medium">{subjectData.attended}</div>
                      <div className="flex justify-center">
                        <Badge 
                          className={`text-xs py-0 px-1 ${getPercentageBadgeColor(subjectData.percentage)}`}
                          variant="secondary"
                        >
                          {subjectData.percentage.toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                  ) : (
                    <div className="text-gray-400 text-xs">-</div>
                  )}
                </td>
              );
            })}

            {/* Overall Percentage */}
            <td 
              className="border-b border-l-2 border-blue-400 bg-blue-50 text-center"
              style={{ 
                width: `${columnWidths.overall}px`,
                padding: '8px'
              }}
            >
              <Badge 
                className={`font-medium ${getPercentageBadgeColor(student.overall_percentage)}`}
                variant="secondary"
              >
                {student.overall_percentage.toFixed(1)}%
              </Badge>
            </td>

            {/* Parent Contact */}
            <td 
              className="border-b border-l border-gray-400"
              style={{ 
                width: `${columnWidths.parentContact}px`,
                padding: '8px'
              }}
            >
              <div className="text-xs">
                {student.parent_email && (
                  <div className="text-gray-600 truncate" title={student.parent_email}>
                    {student.parent_email}
                  </div>
                )}
                {student.parent_phone && (
                  <div className="text-gray-600">{student.parent_phone}</div>
                )}
                {!student.parent_email && !student.parent_phone && (
                  <span className="text-gray-400">No contact</span>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
  );
}
