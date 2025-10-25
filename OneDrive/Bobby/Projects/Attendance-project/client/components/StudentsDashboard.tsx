//StudentsDashboard
import React, { useState, useEffect } from 'react';
import { ArrowLeft, Search, Filter, Download, Users, BookOpen } from 'lucide-react';
import DeleteRecords from '@/components/DeleteRecords';
import ResizableTable from '@/components/ResizableTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { StudentRecord, FilterOptions, StudentFilters, StudentsResponse } from '@shared/types';

interface StudentsDashboardProps {
  onBack: () => void;
}

export default function StudentsDashboard({ onBack }: StudentsDashboardProps) {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [subjects, setSubjects] = useState<Array<{ code: string; name: string }>>([]);
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    semesters: [],
    regulations: [],
    subjects: [],
    academic_years: []
  });
  const [filters, setFilters] = useState<StudentFilters>({});
  const [customRangeMin, setCustomRangeMin] = useState<string>('');
  const [customRangeMax, setCustomRangeMax] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load filter options on component mount
  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const response = await fetch('/api/filter-options');
        const options: FilterOptions = await response.json();
        setFilterOptions(options);
      } catch (err) {
        setError('Failed to load filter options');
      }
    };
    
    loadFilterOptions();
  }, []);

  // Load students whenever filters change
  useEffect(() => {
    const loadStudents = async () => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();

        if (filters.semester) params.append('semester', filters.semester.toString());
        if (filters.regulation) params.append('regulation', filters.regulation);
        if (filters.subject) params.append('subject', filters.subject);
        if (filters.regd_no) params.append('regd_no', filters.regd_no);
        if (filters.percentage_range) params.append('percentage_range', filters.percentage_range);

        console.log('Fetching students with params:', params.toString());

        const response = await fetch(`/api/students?${params.toString()}`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: StudentsResponse = await response.json();

        console.log('Received data:', {
          studentsCount: data.students?.length || 0,
          subjectsCount: data.subjects?.length || 0,
          total: data.total
        });

        setStudents(data.students || []);
        setSubjects(data.subjects || []);
        setError(null);
      } catch (err) {
        console.error('Error loading student data:', err);
        setError(`Failed to load student data: ${(err as Error).message}`);
        setStudents([]);
        setSubjects([]);
      } finally {
        setLoading(false);
      }
    };

    loadStudents();
  }, [filters]);

  const updateFilter = (key: keyof StudentFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined
    }));
  };

  const clearFilters = () => {
    setFilters({});
  };

  const refreshData = () => {
    // Force reload students data and filter options
    const loadData = async () => {
      try {
        // Reload filter options
        const optionsResponse = await fetch('/api/filter-options');
        const options = await optionsResponse.json();
        setFilterOptions(options);

        // Reload students (this will trigger the useEffect)
        setFilters({ ...filters }); // Trigger reload
      } catch (err) {
        setError('Failed to refresh data');
      }
    };
    loadData();
  };

  const getPercentageBadgeColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-100 text-green-800 hover:bg-green-200';
    if (percentage >= 60) return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
    if (percentage >= 40) return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
    return 'bg-red-100 text-red-800 hover:bg-red-200';
  };

  const activeFiltersCount = Object.values(filters).filter(value => value !== undefined && value !== '').length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <Button 
              variant="ghost" 
              onClick={onBack}
              className="mr-4 hover:bg-white/50"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Student Attendance Records</h1>
              <p className="text-gray-600">Filter and view student attendance data</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="flex items-center bg-white rounded-lg px-3 py-2 shadow-sm">
              <Users className="h-4 w-4 text-gray-500 mr-2" />
              <span className="text-sm font-medium text-gray-700">
                {students.length} records
              </span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Filter className="h-5 w-5 mr-2 text-blue-600" />
                <CardTitle>Filters</CardTitle>
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {activeFiltersCount} active
                  </Badge>
                )}
              </div>
              {activeFiltersCount > 0 && (
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  Clear All
                </Button>
              )}
            </div>
            <CardDescription>
              Filter students by semester, regulation, subject, and attendance percentage
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
              {/* Registration Number Search */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Registration Number
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search by reg no..."
                    value={filters.regd_no || ''}
                    onChange={(e) => updateFilter('regd_no', e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Semester Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Semester
                </label>
                <Select value={filters.semester?.toString() || 'all'} onValueChange={(value) => updateFilter('semester', value === 'all' ? undefined : parseInt(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="All semesters" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All semesters</SelectItem>
                  {filterOptions.semesters.map(sem => (
                    <SelectItem key={sem} value={sem.toString()}>
                      Semester {sem}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              </div>

              {/* Regulation Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Regulation
                </label>
                <Select value={filters.regulation || 'all'} onValueChange={(value) => updateFilter('regulation', value === 'all' ? undefined : value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All regulations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All regulations</SelectItem>
                  {filterOptions.regulations.map(reg => (
                    <SelectItem key={reg} value={reg}>
                      {reg}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              </div>

              {/* Academic Year Filter */}
<div>
  <label className="text-sm font-medium text-gray-700 mb-2 block">
    Academic Year
  </label>
  <Select
    value={filters.academic_year || 'all'}
    onValueChange={(value) => updateFilter('academic_year', value === 'all' ? undefined : value)}
  >
    <SelectTrigger>
      <SelectValue placeholder="All years" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="all">All years</SelectItem>
      {filterOptions.academic_years?.map((year) => (
        <SelectItem key={year} value={year}>
          {year}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>


              {/* Subject Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Subject
                </label>
                <Select value={filters.subject || 'all'} onValueChange={(value) => updateFilter('subject', value === 'all' ? undefined : value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All subjects</SelectItem>
                  {filterOptions.subjects.map(subject => (
                    <SelectItem key={subject.code} value={subject.code}>
                      {subject.code} - {subject.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              </div>

              {/* Percentage Range Filter */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">
                  Attendance Range
                </label>
                <Select value={filters.percentage_range || 'all'} onValueChange={(value) => updateFilter('percentage_range', value === 'all' ? undefined : value)}>
                <SelectTrigger>
                  <SelectValue placeholder="All ranges" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ranges</SelectItem>
                  <SelectItem value="below_40">Below 40%</SelectItem>
                  <SelectItem value="40_60">40% - 60%</SelectItem>
                  <SelectItem value="60_80">60% - 80%</SelectItem>
                  <SelectItem value="above_80">80% and above</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
              </div>

              {/* Custom Range Inputs */}
              {filters.percentage_range === 'custom' && (
                <div className="col-span-full">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Custom Percentage Range
                  </label>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Min %"
                      value={customRangeMin}
                      onChange={(e) => setCustomRangeMin(e.target.value)}
                      className="w-20"
                    />
                    <span className="text-gray-500">to</span>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="Max %"
                      value={customRangeMax}
                      onChange={(e) => setCustomRangeMax(e.target.value)}
                      className="w-20"
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        if (customRangeMin && customRangeMax) {
                          updateFilter('percentage_range', `${customRangeMin}_${customRangeMax}`);
                        }
                      }}
                      disabled={!customRangeMin || !customRangeMax}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Delete Records Section */}
        <DeleteRecords onDeleteComplete={refreshData} />

        {/* Results */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <BookOpen className="h-5 w-5 mr-2 text-blue-600" />
                <CardTitle>Student Records</CardTitle>
              </div>
              {/* {students.length > 0 && (
                // <Button variant="outline" size="sm">
                //   <Download className="h-4 w-4 mr-2" />
                //   Export CSV
                // </Button>
              )} */}
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading student records...</p>
              </div>
            ) : students.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg mb-2">No student records found</p>
                <p className="text-gray-500">Try adjusting your filters or upload some data first</p>
              </div>
            ) : students.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg mb-2">No student records found</p>
                <p className="text-gray-500">Try adjusting your filters or upload some data first</p>
              </div>
            ) : (
              <ResizableTable
                students={students || []}
                subjects={subjects || []}
                getPercentageBadgeColor={getPercentageBadgeColor}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}