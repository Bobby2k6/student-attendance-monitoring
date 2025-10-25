import React, { useState } from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { DeleteResponse } from '@shared/types';

interface DeleteRecordsProps {
  onDeleteComplete: () => void; // Callback to refresh data
}

export default function DeleteRecords({ onDeleteComplete }: DeleteRecordsProps) {
  const [deleteType, setDeleteType] = useState<string>('');
  const [deleteValue, setDeleteValue] = useState<string>('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteResult, setDeleteResult] = useState<DeleteResponse | null>(null);

  const handleDeleteAll = async () => {
    // Simple confirmation using window.confirm
    const confirmed = window.confirm(
      "Are you sure you want to delete ALL attendance records?\n\nThis action cannot be undone and will permanently remove all student data from the database."
    );
    
    if (!confirmed) return;

    setIsDeleting(true);
    setDeleteResult(null);

    try {
      const response = await fetch('/api/records/all', {
        method: 'DELETE',
      });

      const result: DeleteResponse = await response.json();
      setDeleteResult(result);
      
      if (result.success) {
        onDeleteComplete(); // Refresh the data
      }
    } catch (error) {
      setDeleteResult({
        success: false,
        message: 'Network error: Could not delete records'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteByCriteria = async () => {
    if (!deleteType || !deleteValue.trim()) {
      setDeleteResult({
        success: false,
        message: 'Please select a delete type and enter a value'
      });
      return;
    }

    // Simple confirmation using window.confirm
    const confirmed = window.confirm(
      `Are you sure you want to delete all records where ${getDeleteTypeLabel(deleteType)} = "${deleteValue}"?\n\nThis action cannot be undone.`
    );
    
    if (!confirmed) return;

    setIsDeleting(true);
    setDeleteResult(null);

    try {
      let endpoint = '';
      let body: any = {};

      switch (deleteType) {
        case 'regulation':
          endpoint = '/api/records/by-regulation';
          body = { regulation: deleteValue.trim() };
          break;
        case 'semester':
          endpoint = '/api/records/by-semester';
          body = { semester: deleteValue.trim() };
          break;
        case 'subject':
          endpoint = '/api/records/by-subject';
          body = { subjectCode: deleteValue.trim() };
          break;
        case 'student':
          endpoint = '/api/records/by-student';
          body = { regdNo: deleteValue.trim() };
          break;
        default:
          throw new Error('Invalid delete type');
      }

      const response = await fetch(endpoint, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const result: DeleteResponse = await response.json();
      setDeleteResult(result);
      
      if (result.success) {
        setDeleteValue(''); // Clear input on success
        onDeleteComplete(); // Refresh the data
      }
    } catch (error) {
      setDeleteResult({
        success: false,
        message: 'Network error: Could not delete records'
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const getDeleteTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      regulation: 'Regulation',
      semester: 'Semester',
      subject: 'Subject Code',
      student: 'Student Registration No'
    };
    return labels[type] || '';
  };

  const getDeleteTypePlaceholder = (type: string) => {
    const placeholders: Record<string, string> = {
      regulation: 'Enter regulation (e.g., R22)',
      semester: 'Enter semester (e.g., 5)',
      subject: 'Enter subject code (e.g., 22CT1112)',
      student: 'Enter registration number (e.g., 322103310001)'
    };
    return placeholders[type] || 'Enter value';
  };

  return (
    <Card className="border-red-200 mb-6">
      <CardHeader>
        <div className="flex items-center">
          <Trash2 className="h-5 w-5 mr-2 text-red-600" />
          <CardTitle className="text-red-800">Delete Records</CardTitle>
        </div>
        <CardDescription>
          Remove attendance records from the database. Use with caution!
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Clear All Data Section */}
        <div className="border border-red-300 rounded-lg p-4 bg-red-50">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-red-900 mb-1">Clear All Data</h4>
              <p className="text-sm text-red-700">
                Permanently delete all attendance records from the database
              </p>
            </div>
            <Button 
              variant="destructive" 
              size="sm"
              disabled={isDeleting}
              onClick={handleDeleteAll}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {isDeleting ? 'Deleting...' : 'Clear All'}
            </Button>
          </div>
        </div>

        {/* Delete by Criteria Section */}
        <div>
          <h4 className="font-medium text-gray-900 mb-4">Delete by Criteria</h4>
          
          <div className="grid md:grid-cols-3 gap-4">
            {/* Delete Type Selector */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Delete By
              </label>
              <Select value={deleteType} onValueChange={setDeleteType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select criteria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="regulation">Regulation</SelectItem>
                  <SelectItem value="semester">Semester</SelectItem>
                  <SelectItem value="subject">Subject Code</SelectItem>
                  <SelectItem value="student">Student (Regd. No)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Value Input */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                {deleteType ? getDeleteTypeLabel(deleteType) : 'Value'}
              </label>
              <Input
                placeholder={deleteType ? getDeleteTypePlaceholder(deleteType) : 'Select criteria first'}
                value={deleteValue}
                onChange={(e) => setDeleteValue(e.target.value)}
                disabled={!deleteType || isDeleting}
              />
            </div>

            {/* Delete Button */}
            <div className="flex items-end">
              <Button 
                variant="destructive" 
                className="w-full"
                disabled={!deleteType || !deleteValue.trim() || isDeleting}
                onClick={handleDeleteByCriteria}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                {isDeleting ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </div>

        {/* Result Display */}
        {deleteResult && (
          <Alert className={`${deleteResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
            {deleteResult.success ? (
              <div className="text-green-800">
                <AlertDescription>
                  ✅ {deleteResult.message}
                  {deleteResult.deletedCount !== undefined && (
                    <div className="mt-1 font-medium">
                      Deleted {deleteResult.deletedCount} records
                    </div>
                  )}
                </AlertDescription>
              </div>
            ) : (
              <div className="text-red-800 flex items-start">
                <AlertTriangle className="h-4 w-4 mr-2 mt-0.5 flex-shrink-0" />
                <AlertDescription>
                  ❌ {deleteResult.message}
                </AlertDescription>
              </div>
            )}
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
