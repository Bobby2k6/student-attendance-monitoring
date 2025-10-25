import { RequestHandler } from "express";
import { pool } from "../db";

interface DeleteResponse {
  success: boolean;
  message: string;
  deletedCount?: number;
}

// Delete all records
export const handleDeleteAll: RequestHandler = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM records');
    const deletedCount = result.rowCount || 0;
    
    console.log(`Deleted ${deletedCount} records (all)`);
    
    res.json({
      success: true,
      message: `Successfully deleted all ${deletedCount} records`,
      deletedCount
    } as DeleteResponse);

  } catch (error) {
    console.error('Delete all error:', error);
    res.status(500).json({
      success: false,
      message: "Error deleting records: " + (error as Error).message
    } as DeleteResponse);
  }
};

// Delete by regulation
export const handleDeleteByRegulation: RequestHandler = async (req, res) => {
  try {
    const { regulation } = req.body;
    
    if (!regulation) {
      return res.status(400).json({
        success: false,
        message: "Regulation is required"
      } as DeleteResponse);
    }

    const result = await pool.query('DELETE FROM records WHERE regulation = $1', [regulation]);
    const deletedCount = result.rowCount || 0;
    
    console.log(`Deleted ${deletedCount} records for regulation: ${regulation}`);
    
    res.json({
      success: true,
      message: `Successfully deleted ${deletedCount} records for regulation ${regulation}`,
      deletedCount
    } as DeleteResponse);

  } catch (error) {
    console.error('Delete by regulation error:', error);
    res.status(500).json({
      success: false,
      message: "Error deleting records: " + (error as Error).message
    } as DeleteResponse);
  }
};

// Delete by semester
export const handleDeleteBySemester: RequestHandler = async (req, res) => {
  try {
    const { semester } = req.body;
    
    if (!semester) {
      return res.status(400).json({
        success: false,
        message: "Semester is required"
      } as DeleteResponse);
    }

    const result = await pool.query('DELETE FROM records WHERE semester = $1', [parseInt(semester)]);
    const deletedCount = result.rowCount || 0;
    
    console.log(`Deleted ${deletedCount} records for semester: ${semester}`);
    
    res.json({
      success: true,
      message: `Successfully deleted ${deletedCount} records for semester ${semester}`,
      deletedCount
    } as DeleteResponse);

  } catch (error) {
    console.error('Delete by semester error:', error);
    res.status(500).json({
      success: false,
      message: "Error deleting records: " + (error as Error).message
    } as DeleteResponse);
  }
};

// Delete by subject code
export const handleDeleteBySubject: RequestHandler = async (req, res) => {
  try {
    const { subjectCode } = req.body;
    
    if (!subjectCode) {
      return res.status(400).json({
        success: false,
        message: "Subject code is required"
      } as DeleteResponse);
    }

    const result = await pool.query('DELETE FROM records WHERE subject_code = $1', [subjectCode]);
    const deletedCount = result.rowCount || 0;
    
    console.log(`Deleted ${deletedCount} records for subject: ${subjectCode}`);
    
    res.json({
      success: true,
      message: `Successfully deleted ${deletedCount} records for subject ${subjectCode}`,
      deletedCount
    } as DeleteResponse);

  } catch (error) {
    console.error('Delete by subject error:', error);
    res.status(500).json({
      success: false,
      message: "Error deleting records: " + (error as Error).message
    } as DeleteResponse);
  }
};

// Delete by student registration number
export const handleDeleteByStudent: RequestHandler = async (req, res) => {
  try {
    const { regdNo } = req.body;
    
    if (!regdNo) {
      return res.status(400).json({
        success: false,
        message: "Registration number is required"
      } as DeleteResponse);
    }

    const result = await pool.query('DELETE FROM records WHERE regd_no = $1', [regdNo]);
    const deletedCount = result.rowCount || 0;
    
    console.log(`Deleted ${deletedCount} records for student: ${regdNo}`);
    
    res.json({
      success: true,
      message: `Successfully deleted ${deletedCount} records for student ${regdNo}`,
      deletedCount
    } as DeleteResponse);

  } catch (error) {
    console.error('Delete by student error:', error);
    res.status(500).json({
      success: false,
      message: "Error deleting records: " + (error as Error).message
    } as DeleteResponse);
  }
};
