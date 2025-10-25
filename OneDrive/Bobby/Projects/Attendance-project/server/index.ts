import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Import route handlers
import { handleDemo } from './routes/demo';
import { uploadExcel, handleUpload } from './routes/upload';
import { handleGetStudents, handleGetFilterOptions } from './routes/students';
import {
  handleDeleteAll,
  handleDeleteByRegulation,
  handleDeleteBySemester,
  handleDeleteBySubject,
  handleDeleteByStudent
} from './routes/delete';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createServer() {
  const app = express();
  
  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  
  // API Routes
  app.get('/api/demo', handleDemo);
  app.get('/api/ping', (req, res) => {
    res.json({ message: 'pong' });
  });
  
  // Teacher attendance dashboard routes
  app.post('/api/upload', uploadExcel, handleUpload);
  app.get('/api/students', handleGetStudents);
  app.get('/api/filter-options', handleGetFilterOptions);

  // Delete routes
  app.delete('/api/records/all', handleDeleteAll);
  app.delete('/api/records/by-regulation', handleDeleteByRegulation);
  app.delete('/api/records/by-semester', handleDeleteBySemester);
  app.delete('/api/records/by-subject', handleDeleteBySubject);
  app.delete('/api/records/by-student', handleDeleteByStudent);
  
  // Serve static files in production
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '../spa')));
    
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../spa/index.html'));
    });
  }
  
  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = process.env.PORT || 8080;
  const server = createServer();
  
  server.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}
