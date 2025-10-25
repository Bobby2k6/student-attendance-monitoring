import React, { useState } from 'react';
import { Upload, Database, Users, FileSpreadsheet } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import ExcelUpload from '@/components/ExcelUpload';
import StudentsDashboard from '@/components/StudentsDashboard';

type ViewMode = 'home' | 'upload' | 'dashboard';

export default function Index() {
  const [viewMode, setViewMode] = useState<ViewMode>('home');

  const renderHome = () => (
    <div className="relative min-h-screen bg-college">
      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-0"></div>

      {/* Page content */}
      <div className="relative z-10 max-w-4xl mx-auto pt-16 p-4">
        {/* Header */}
        <div className="text-center mb-12"></div>

        {/* Main Options */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Upload Option */}
          <Card
            className="hover:shadow-lg transition-shadow cursor-pointer group"
            onClick={() => setViewMode('upload')}
          >
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="bg-green-100 group-hover:bg-green-200 p-4 rounded-2xl transition-colors">
                  <Upload className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <CardTitle className="text-2xl text-gray-900">Upload Excel Sheet</CardTitle>
              <CardDescription className="text-gray-600">
                Upload a new attendance Excel file to store student records in the database
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button className="w-full bg-green-600 hover:bg-green-700">
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Choose Excel File
              </Button>
              <div className="mt-4 text-sm text-gray-500">
                <p>Supports: .xlsx, .xls files</p>
                <p>Auto-detects: Reg No, Name, Subject attendance</p>
              </div>
            </CardContent>
          </Card>

          {/* Continue Option */}
          <Card
            className="hover:shadow-lg transition-shadow cursor-pointer group"
            onClick={() => setViewMode('dashboard')}
          >
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className="bg-blue-100 group-hover:bg-blue-200 p-4 rounded-2xl transition-colors">
                  <Database className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              <CardTitle className="text-2xl text-gray-900">View Attendance Data</CardTitle>
              <CardDescription className="text-gray-600">
                Access existing student records with advanced filtering and search capabilities
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                <Users className="h-4 w-4 mr-2" />
                View Students
              </Button>
              <div className="mt-4 text-sm text-gray-500">
                <p>Filter by: Semester, Subject, Percentage</p>
                <p>Search by: Registration Number, Name</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  if (viewMode === 'upload') {
    return <ExcelUpload onBack={() => setViewMode('home')} />;
  }

  if (viewMode === 'dashboard') {
    return <StudentsDashboard onBack={() => setViewMode('home')} />;
  }

  return renderHome();
}
