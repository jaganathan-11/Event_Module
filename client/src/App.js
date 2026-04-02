import React from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout';
import AdminEventList from './pages/AdminEventList';
import AdminEventDetails from './pages/AdminEventDetails';
import CreateEvent from './pages/CreateEvent';
import Participants from './pages/Participants';
import PublicRegistration from './pages/PublicRegistration';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/admin/events" replace />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="events" replace />} />
          <Route path="events" element={<AdminEventList />} />
          <Route path="events/:id" element={<AdminEventDetails />} />
          <Route path="events/:id/participants" element={<Participants />} />
          <Route path="create-event" element={<CreateEvent />} />
        </Route>
        <Route path="/event/:slug" element={<PublicRegistration />} />
        <Route path="/register/:slug" element={<PublicRegistration />} />
        <Route path="*" element={<Navigate to="/admin/events" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
