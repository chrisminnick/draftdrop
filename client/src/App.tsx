import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProjectPickerPage } from './pages/ProjectPickerPage';
import { NewProjectPage } from './pages/NewProjectPage';
import { PlayPage } from './pages/PlayPage';
import { WritePage } from './pages/WritePage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ProjectPickerPage />} />
      <Route path="/new-project" element={<NewProjectPage />} />
      <Route path="/project/:projectId/play" element={<PlayPage />} />
      <Route path="/project/:projectId/write" element={<WritePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
