import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import OnboardClinic from './pages/OnboardClinic';
import Header from './pages/Header';
import Sidebar from './pages/Sidebar';
import ClinicDetailsPage from './pages/ClinicDetailsPage';


function App() {
  return (
    <Router>
      <Header />
      {/* <Sidebar/> */}
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/onboard" element={<OnboardClinic />} />
        <Route path="/clinic/:id" element={<ClinicDetailsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
