// Dashboard.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllClinics, getClinicById, IMAGE_BASE_URL } from '../api/clinicApi';
import './Dashboard.css';

const Dashboard = () => {
  const [clinics, setClinics] = useState([]);
  const [filteredClinics, setFilteredClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchClinics = async () => {
      try {
        const res = await getAllClinics();
        setClinics(res.data);
        setFilteredClinics(res.data);
      } catch (err) {
        console.error("Failed to fetch clinics", err);
        setClinics([]);
        setFilteredClinics([]);
      } finally {
        setLoading(false);
      }
    };
    fetchClinics();
  }, []);

  useEffect(() => {
    let currentClinics = clinics;
    if (filter !== 'all') {
      currentClinics = currentClinics.filter(clinic => clinic.status.toLowerCase() === filter);
    }
    const filtered = currentClinics.filter(clinic =>
      clinic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      clinic.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredClinics(filtered);
  }, [searchTerm, filter, clinics]);

  const handleViewDetails = async (clinicId) => {
    try {
      const res = await getClinicById(clinicId);
      const clinicData = res.data;
      navigate(`/clinic/${clinicId}`, { state: { clinic: clinicData } });
    } catch (err) {
      console.error(`Failed to fetch clinic details for ID ${clinicId}`, err);
    }
  };

  const clinicStats = {
    total: clinics.length,
    active: clinics.filter(c => c.status === 'Active').length,
    inactive: clinics.filter(c => c.status === 'Inactive').length,
  };

  const renderClinicCards = () => {
    if (loading) {
      return (
        <div className="clinic-grid">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="clinic-card-skeleton">
              <div className="skeleton-header"></div>
              <div className="skeleton-line-long"></div>
              <div className="skeleton-line-short"></div>
              <div className="skeleton-footer"></div>
            </div>
          ))}
        </div>
      );
    }

    if (filteredClinics.length === 0) {
      return (
        <div className="empty-state">
          <h2 className="empty-title">No Clinics Found</h2>
          <p className="empty-subtitle">
            {searchTerm || filter !== 'all'
              ? "Your search or filter returned no results."
              : "It looks like you haven't onboarded any clinics yet. Click the button below to get started!"
            }
          </p>
          <button onClick={() => navigate('/onboard')} className="onboard-btn large">
            + Onboard Your First Clinic
          </button>
        </div>
      );
    }

    return (
      <div className="clinic-grid">
        {filteredClinics.map((clinic) => (
          <div key={clinic.id} className="clinic-card fade-in">
            <div className="card-header">
              <div className="card-header-left">
                {clinic.logo && (
                  <div className="clinic-logo-container">
                    <img
                      src={`${IMAGE_BASE_URL}${clinic.logo}`}
                      alt={`${clinic.name} logo`}
                      className="clinic-logo"
                    />
                  </div>
                )}
                <h3 className="clinic-name">{clinic.name}</h3>
              </div>
              <span className={`status-badge ${clinic.status ? clinic.status.toLowerCase() : 'unknown'}`}>
                {clinic.status || 'Unknown'}
              </span>
            </div>
            <div className="clinic-details">
              <p className="detail-item"><strong>Email:</strong> {clinic.email}</p>
              <p className="detail-item"><strong>Phone:</strong> {clinic.phone}</p>
              <p className="detail-item">
                <strong>Website:</strong> 
                <a href={clinic.website} target="_blank" rel="noopener noreferrer" className="website-link">
                  {clinic.website}
                </a>
              </p>
            </div>
            <button 
              onClick={() => handleViewDetails(clinic.id)} 
              className="view-details-btn"
            >
              View Details
            </button>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1 className="dashboard-title">Clinics Dashboard</h1>
        {clinics.length > 0 && (
          <button onClick={() => navigate('/onboard')} className="onboard-btn">
            + Onboard New Clinic
          </button>
        )}
      </header>

      <div className="summary-section">
        <div className="summary-card">
          <span className="summary-value">{clinicStats.total}</span>
          <span className="summary-label">Total Clinics</span>
        </div>
        <div className="summary-card active-card">
          <span className="summary-value">{clinicStats.active}</span>
          <span className="summary-label">Active</span>
        </div>
        <div className="summary-card inactive-card">
          <span className="summary-value">{clinicStats.inactive}</span>
          <span className="summary-label">Inactive</span>
        </div>
      </div>

      <div className="filter-controls">
        <input 
          type="text" 
          placeholder="Search clinics by name or email..." 
          className="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="filter-buttons">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button 
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
          <button 
            className={`filter-btn ${filter === 'inactive' ? 'active' : ''}`}
            onClick={() => setFilter('inactive')}
          >
            Inactive
          </button>
        </div>
      </div>

      {renderClinicCards()}
    </div>
  );
};

export default Dashboard;