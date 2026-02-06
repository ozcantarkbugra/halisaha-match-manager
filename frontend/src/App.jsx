import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Admin from './pages/Admin';
import MatchPage from './pages/MatchPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Calendar from './pages/Calendar';
import Dashboard from './pages/Dashboard';
import UserProfile from './components/UserProfile';
import Layout from './components/Layout';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<Admin />} />
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="/match/:matchId" element={<MatchPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
