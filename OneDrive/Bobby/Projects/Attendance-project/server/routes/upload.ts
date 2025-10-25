import { RequestHandler } from "express";
import multer from "multer";
import XLSX from "xlsx";
import { pool } from "../db";
import { UploadResponse } from "@shared/types";

const upload = multer({
  dest: "uploads/",
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

export const uploadExcel = upload.single("file");

export const handleUpload: RequestHandler = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      } as UploadResponse);
    }

    const ext = req.file.originalname.split(".").pop()?.toLowerCase();
    if (!["xls", "xlsx"].includes(ext || "")) {
      return res.status(400).json({
        success: false,
        message: "Invalid file format. Please upload .xls or .xlsx",
      } as UploadResponse);
    }

    const workbook = XLSX.readFile(req.file.path, { cellDates: true });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    if (!jsonData || jsonData.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Excel file doesn't have enough data",
      } as UploadResponse);
    }

    // ---------------- METADATA ----------------
    let rawRegulation = "Unknown";
    let rawBranch = "CSE";
    let rawSemester = "1";
    let rawYear = "Unknown";

    for (let i = 0; i < Math.min(jsonData.length, 8); i++) {
      const row = (jsonData[i] as any[]) || [];
      for (const cell of row) {
        const cellText = cell?.toString() || "";
        if (cellText.includes("Regulation:"))
          rawRegulation = cellText.split(":")[1]?.trim() || "Unknown";
        if (cellText.includes("Branch:"))
          rawBranch = cellText.split(":")[1]?.trim() || "CSE";
        if (cellText.includes("Semester:"))
          rawSemester = cellText.split(":")[1]?.trim() || "1";
        if (cellText.includes("Year:"))
          rawYear = cellText.split(":")[1]?.trim() || "Unknown";
      }
    }

    const regulation = rawRegulation;
    const branch = rawBranch;
    const semester = parseInt(rawSemester) || 1;
    const academicYear =
      rawYear !== "Unknown"
        ? rawYear
        : (() => {
            const currentYear = new Date().getFullYear();
            return `${currentYear}-${(currentYear + 1).toString().slice(-2)}`;
          })();

    console.log(
      `Uploading: Sem ${semester}, Year ${academicYear}, Branch ${branch}, Regulation ${regulation}`
    );

    // ---------------- SUBJECTS ----------------
    const headerRow = jsonData[0] as any[];
    const subjects: Array<{ code: string; name: string }> = [];
    for (let colIndex = 3; colIndex < headerRow.length; colIndex += 3) {
      const subjectText = headerRow[colIndex]?.toString()?.trim();
      if (
        subjectText &&
        subjectText.length > 5 &&
        subjectText.includes("-") &&
        !subjectText.toLowerCase().includes("average")
      ) {
        const [code, name] = subjectText.split("-", 2);
        subjects.push({ code: code.trim(), name: (name || code).trim() });
      }
    }

    if (subjects.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid subjects found in Excel file",
      } as UploadResponse);
    }

    // ---------------- STUDENT ROW DETECTION ----------------
    const normalize = (val: any) =>
      (val === null || val === undefined ? "" : String(val)).trim();

    const isLikelyRegd = (val: string) => {
      const s = normalize(val).replace(/\s/g, "");
      if (s.length < 6) return false;
      if (!/^[A-Za-z0-9\-\/]+$/.test(s)) return false;
      if ((s.match(/\d/g) || []).length < 4) return false;
      return true;
    };

    const hasName = (val: string) => normalize(val).length >= 2;

    let firstRow = -1;
    let lastRow = -1;

    for (let i = 0; i < jsonData.length; i++) {
      const regd = jsonData[i]?.[1];
      const name = jsonData[i]?.[2];
      if (isLikelyRegd(regd) && hasName(name)) {
        if (firstRow === -1) firstRow = i;
        lastRow = i;
      }
    }

    if (firstRow === -1 || lastRow === -1 || lastRow < firstRow) {
      return res.status(400).json({
        success: false,
        message: "Could not locate student rows (check regd no & name columns).",
      } as UploadResponse);
    }

    const studentCount = lastRow - firstRow + 1;
    const estimatedRecords = studentCount * subjects.length;

    res.json({
      success: true,
      message: `Upload successful! Processing ${studentCount} students with ${subjects.length} subjects`,
      recordsCount: estimatedRecords,
    } as UploadResponse);

    // ---------------- BACKGROUND DB INSERT ----------------
    processDataInBackground(
      jsonData,
      subjects,
      regulation,
      branch,
      semester,
      academicYear,
      firstRow,
      lastRow
    );
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({
      success: false,
      message: "Error processing Excel file: " + (error as Error).message,
    } as UploadResponse);
  }
};

// ---------------- HELPER FOR BACKGROUND INSERT ----------------
async function processDataInBackground(
  jsonData: any[],
  subjects: Array<{ code: string; name: string }>,
  regulation: string,
  branch: string,
  semester: number,
  academicYear: string,
  firstRow: number,
  lastRow: number
) {
  const normalize = (val: any) =>
    val === null || val === undefined ? "" : String(val).trim();

  // FIX: Accept alphanumeric regd numbers too
  const isValidRegd = (val: string) => /^[A-Za-z0-9\-\/]{6,}$/.test(val);

  const parseNumber = (val: any): number => {
    const num = parseFloat(normalize(val).replace(/[^0-9.]/g, ""));
    return isNaN(num) ? 0 : num;
  };

  try {
    for (let rowIndex = firstRow; rowIndex <= lastRow; rowIndex++) {
      const row = (jsonData[rowIndex] as any[]) || [];
      const regdNo = normalize(row[1]);
      const name = normalize(row[2]);

      if (!isValidRegd(regdNo) || !name) continue;

      for (let subjectIndex = 0; subjectIndex < subjects.length; subjectIndex++) {
        const baseCol = 3 + subjectIndex * 3;
        const held = Math.max(0, Math.round(parseNumber(row[baseCol])));
        const attended = Math.max(0, Math.round(parseNumber(row[baseCol + 1])));
        let percentage = parseNumber(row[baseCol + 2]);

        if (percentage === 0 && held > 0) {
          percentage = (attended / held) * 100;
        }

        await pool.query(
          `INSERT INTO records 
          (regd_no, name, semester, academic_year, regulation, subject_code, subject_name, held, attended, percentage, dept)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
          [
            regdNo,
            name,
            semester,
            academicYear,
            regulation,
            subjects[subjectIndex].code,
            subjects[subjectIndex].name,
            held,
            attended,
            parseFloat(percentage.toFixed(2)),
            branch,
          ]
        );
      }
    }
    console.log("✅ Records inserted successfully");
  } catch (err) {
    console.error("❌ DB insert error:", err);
  }
}
