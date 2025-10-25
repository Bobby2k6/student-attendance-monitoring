import { RequestHandler } from "express";
import { pool } from "../db";
import { FilterOptions, StudentFilters } from "@shared/types";

interface StudentRecord {
  regd_no: string;
  name: string;
  parent_email?: string;
  parent_phone?: string;
  semester: number;
  regulation: string;
  academic_year: string;
  dept: string;
  subjects: Record<
    string,
    {
      subject_name: string;
      held: number;
      attended: number;
      percentage: number;
    }
  >;
  overall_percentage: number;
}

interface StudentsResponse {
  students: StudentRecord[];
  total: number;
  subjects: Array<{ code: string; name: string }>;
}

/**
 * Fetch students with optional filters.
 */
export const handleGetStudents: RequestHandler = async (req, res) => {
  try {
    const filters = req.query as StudentFilters;

    let query = `
      SELECT regd_no, name, parent_email, parent_phone, semester, regulation,
             subject_code, subject_name, held, attended, percentage, dept, academic_year
      FROM records
      WHERE 1=1
    `;

    const params: any[] = [];
    let paramCount = 0;

    // Semester filter
    if (filters.semester) {
      paramCount++;
      query += ` AND semester = $${paramCount}`;
      params.push(filters.semester);
    }

    // Regulation filter
    if (filters.regulation) {
      paramCount++;
      query += ` AND regulation = $${paramCount}`;
      params.push(filters.regulation);
    }

    // Academic year filter
    if (filters.academic_year) {
      paramCount++;
      query += ` AND academic_year = $${paramCount}`;
      params.push(filters.academic_year);
    }

    // Subject filter
    if (filters.subject) {
      paramCount++;
      query += ` AND (subject_code = $${paramCount} OR subject_name ILIKE $${paramCount + 1})`;
      params.push(filters.subject, `%${filters.subject}%`);
      paramCount++;
    }

    // Registration number filter
    if (filters.regd_no) {
      paramCount++;
      query += ` AND regd_no ILIKE $${paramCount}`;
      params.push(`%${filters.regd_no}%`);
    }

    // Percentage range filter
    if (filters.percentage_range) {
      switch (filters.percentage_range) {
        case "below_40":
          query += ` AND percentage < 40`;
          break;
        case "40_60":
          query += ` AND percentage >= 40 AND percentage < 60`;
          break;
        case "60_80":
          query += ` AND percentage >= 60 AND percentage < 80`;
          break;
        case "above_80":
          query += ` AND percentage >= 80`;
          break;
        default:
          if (filters.percentage_range.includes("_")) {
            const [min, max] = filters.percentage_range.split("_").map(Number);
            if (!isNaN(min) && !isNaN(max)) {
              paramCount++;
              query += ` AND percentage >= $${paramCount}`;
              params.push(min);
              paramCount++;
              query += ` AND percentage <= $${paramCount}`;
              params.push(max);
            }
          }
      }
    }

    query += ` ORDER BY regd_no, subject_code`;

    const result = await pool.query(query, params);

    // Group by student
    const studentMap = new Map<string, StudentRecord>();
    const subjectsMap = new Map<string, { code: string; name: string }>();

    result.rows.forEach((row) => {
      const key = row.regd_no;

      if (!studentMap.has(key)) {
        studentMap.set(key, {
          regd_no: row.regd_no,
          name: row.name,
          parent_email: row.parent_email,
          parent_phone: row.parent_phone,
          semester: row.semester,
          regulation: row.regulation,
          dept: row.dept,
          academic_year: row.academic_year,
          subjects: {},
          overall_percentage: 0,
        });
      }

      const student = studentMap.get(key)!;

      student.subjects[row.subject_code] = {
        subject_name: row.subject_name,
        held: row.held,
        attended: row.attended,
        percentage: Number(row.percentage) || 0,
      };

      subjectsMap.set(row.subject_code, {
        code: row.subject_code,
        name: row.subject_name,
      });
    });

    // Calculate overall percentage for each student
    const students = Array.from(studentMap.values()).map((student) => {
      const percentages = Object.values(student.subjects).map(
        (s) => Number(s.percentage) || 0
      );
      const avg =
        percentages.length > 0
          ? percentages.reduce((sum, p) => sum + p, 0) / percentages.length
          : 0;

      return {
        ...student,
        overall_percentage: Math.round(avg * 100) / 100,
      };
    });

    const subjects = Array.from(subjectsMap.values()).sort((a, b) =>
      a.code.localeCompare(b.code)
    );

    res.json({
      students,
      total: students.length,
      subjects,
    } as StudentsResponse);
  } catch (error) {
    console.error("Get students error:", error);
    res.status(500).json({
      students: [],
      total: 0,
      subjects: [],
      error: (error as Error).message,
    });
  }
};

/**
 * Fetch distinct filter options (semester, regulation, academic year, subjects).
 */
export const handleGetFilterOptions: RequestHandler = async (_req, res) => {
  try {
    const semesterResult = await pool.query(
      "SELECT DISTINCT semester FROM records ORDER BY semester"
    );

    const regulationResult = await pool.query(
      "SELECT DISTINCT regulation FROM records ORDER BY regulation"
    );

    const subjectResult = await pool.query(
      "SELECT DISTINCT subject_code, subject_name FROM records ORDER BY subject_code"
    );

    const yearResult = await pool.query(
      "SELECT DISTINCT academic_year FROM records ORDER BY academic_year DESC"
    );

    const filterOptions: FilterOptions = {
      semesters: semesterResult.rows.map((row) => row.semester),
      regulations: regulationResult.rows.map((row) => row.regulation),
      subjects: subjectResult.rows.map((row) => ({
        code: row.subject_code,
        name: row.subject_name,
      })),
      academic_years: yearResult.rows.map((row) => row.academic_year),
    };

    res.json(filterOptions);
  } catch (error) {
    console.error("Get filter options error:", error);
    res.status(500).json({
      semesters: [],
      regulations: [],
      subjects: [],
      academic_years: [],
      error: (error as Error).message,
    });
  }
};
