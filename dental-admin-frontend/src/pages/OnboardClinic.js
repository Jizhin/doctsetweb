import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createClinic, getAllSpecialties } from '../api/clinicApi';
import './OnboardClinic.css';

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const steps = [
  { id: 1, title: 'Basic Information', subtitle: 'Clinic name, contact details, and website.' },
  { id: 2, title: 'Address Details', subtitle: 'Physical location of the clinic.' },
  { id: 3, title: 'Timings & Services', subtitle: 'Working hours and services offered.' },
  { id: 4, title: 'Website Content', subtitle: 'About us and SEO.' },
  { id: 5, title: 'Social Links', subtitle: 'Connect your social media profiles.' },
];

const OnboardClinic = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', website: '',
    address: { line1: '', line2: '', city: '', state: '', pincode: '', country: '', latitude: '', longitude: '' },
    timings: daysOfWeek.map(day => ({ day, open_time: '09:00', close_time: '17:00', is_closed: false })),
    services: [{ specialty: '', price: '', duration_minutes: '' }],
    website_content: { about_us: '', banner_image: '', seo_title: '', seo_description: '' },
    social_links: [{ platform: '', url: '', icon: '' }]
  });
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [specialties, setSpecialties] = useState([]);
  const [specialtiesLoading, setSpecialtiesLoading] = useState(true);

  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        setSpecialtiesLoading(true);
        const res = await getAllSpecialties();
        setSpecialties(res.data);
      } catch (err) {
        console.error("Failed to fetch specialties", err);
      } finally {
        setSpecialtiesLoading(false);
      }
    };
    fetchSpecialties();
  }, []);

  const handleChange = (e, index, field, subfield = null) => {
    const { name, value, type, checked } = e.target;
    let updatedFormData = { ...formData };

    if (subfield) {
      updatedFormData[field][index] = { ...updatedFormData[field][index], [subfield]: value };
    } else if (field) {
      updatedFormData[field] = { ...updatedFormData[field], [name]: value };
    } else {
      updatedFormData = { ...updatedFormData, [name]: type === 'checkbox' ? checked : value };
    }
    setFormData(updatedFormData);
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      address: { ...prevData.address, [name]: value }
    }));
  };

  const handleTimingsChange = (e, index) => {
    const { name, value, type, checked } = e.target;
    const updatedTimings = formData.timings.map((timing, i) => {
      if (i === index) {
        return {
          ...timing,
          [name]: type === 'checkbox' ? checked : value
        };
      }
      return timing;
    });
    setFormData({ ...formData, timings: updatedTimings });
  };

  const handleDynamicArrayChange = (e, index, arrayName, fieldName) => {
    const { value } = e.target;
    const updatedArray = formData[arrayName].map((item, i) => {
      if (i === index) {
        return { ...item, [fieldName]: value };
      }
      return item;
    });
    setFormData({ ...formData, [arrayName]: updatedArray });
  };

  const addDynamicItem = (arrayName) => {
    const newItem = arrayName === 'services' ? { specialty: '', price: '', duration_minutes: '' } :
                    { platform: '', url: '', icon: '' };
    const updatedArray = [...formData[arrayName], newItem];
    setFormData({ ...formData, [arrayName]: updatedArray });
  };

  const removeDynamicItem = (index, arrayName) => {
    if ((arrayName === 'services' || arrayName === 'social_links') && formData[arrayName].length <= 1) return;

    const updatedArray = formData[arrayName].filter((_, i) => i !== index);
    setFormData({ ...formData, [arrayName]: updatedArray });
  };

  const nextStep = () => setStep(step => Math.min(step + 1, steps.length));
  const prevStep = () => setStep(step => Math.max(step - 1, 1));
  const setStepByClick = (stepId) => setStep(stepId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createClinic(formData);
      alert('Clinic onboarded successfully!');
      navigate('/');
    } catch (error) {
      alert('Error onboarding clinic');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="form-step-content">
            <h3 className="form-step-title">Basic Information</h3>
            <p className="form-step-subtitle">Let's start with your clinic's key details.</p>
            <div className="input-group">
              <label>Clinic Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label>Phone</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label>Website</label>
              <input type="url" name="website" value={formData.website} onChange={handleChange} />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="form-step-content">
            <h3 className="form-step-title">Address Details</h3>
            <p className="form-step-subtitle">Where is your clinic located?</p>
            <div className="input-group">
              <label>Address Line 1</label>
              <input type="text" name="line1" value={formData.address.line1} onChange={handleAddressChange} />
            </div>
            <div className="input-group">
              <label>Address Line 2</label>
              <input type="text" name="line2" value={formData.address.line2} onChange={handleAddressChange} />
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>City</label>
                <input type="text" name="city" value={formData.address.city} onChange={handleAddressChange} />
              </div>
              <div className="input-group">
                <label>State</label>
                <input type="text" name="state" value={formData.address.state} onChange={handleAddressChange} />
              </div>
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>Pincode</label>
                <input type="text" name="pincode" value={formData.address.pincode} onChange={handleAddressChange} />
              </div>
              <div className="input-group">
                <label>Country</label>
                <input type="text" name="country" value={formData.address.country} onChange={handleAddressChange} />
              </div>
            </div>
            <div className="input-row">
              <div className="input-group">
                <label>Latitude</label>
                <input type="text" name="latitude" value={formData.address.latitude} onChange={handleAddressChange} />
              </div>
              <div className="input-group">
                <label>Longitude</label>
                <input type="text" name="longitude" value={formData.address.longitude} onChange={handleAddressChange} />
              </div>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="form-step-content">
            <h3 className="form-step-title">Working Hours & Services</h3>
            <p className="form-step-subtitle">Configure your clinic's timings and the services you offer.</p>

            <div className="section">
              <h4 className="section-title">Clinic Timings</h4>
              {formData.timings.map((timing, index) => (
                <div key={index} className="timing-item">
                  <span className="day-name">{timing.day}</span>
                  <div className="time-inputs">
                    <input type="time" name="open_time" value={timing.open_time} onChange={(e) => handleTimingsChange(e, index)} disabled={timing.is_closed} />
                    <span>to</span>
                    <input type="time" name="close_time" value={timing.close_time} onChange={(e) => handleTimingsChange(e, index)} disabled={timing.is_closed} />
                  </div>
                  <label className="closed-toggle">
                    <input type="checkbox" name="is_closed" checked={timing.is_closed} onChange={(e) => handleTimingsChange(e, index)} />
                    <span className="toggle-switch"></span> Closed
                  </label>
                </div>
              ))}
            </div>

            <div className="section">
              <h4 className="section-title">Clinic Services</h4>
              {specialtiesLoading ? (
                <p>Loading specialties...</p>
              ) : (
                formData.services.map((service, index) => (
                  <div key={index} className="dynamic-item">
                    <div className="input-row">
                      <div className="input-group">
                        <label>Specialty</label>
                        <select value={service.specialty} onChange={(e) => handleDynamicArrayChange(e, index, 'services', 'specialty')}>
                          <option value="">Select a specialty</option>
                          {specialties.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="input-group">
                        <label>Price</label>
                        <input type="number" value={service.price} onChange={(e) => handleDynamicArrayChange(e, index, 'services', 'price')} />
                      </div>
                      <div className="input-group">
                        <label>Duration (mins)</label>
                        <input type="number" value={service.duration_minutes} onChange={(e) => handleDynamicArrayChange(e, index, 'services', 'duration_minutes')} />
                      </div>
                      <button type="button" className="remove-btn" onClick={() => removeDynamicItem(index, 'services')}>-</button>
                    </div>
                  </div>
                ))
              )}
              <button type="button" className="add-btn" onClick={() => addDynamicItem('services')}>+ Add Service</button>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="form-step-content">
            <h3 className="form-step-title">Website & SEO Content</h3>
            <p className="form-step-subtitle">Details for your clinic's online presence.</p>
            <div className="input-group">
              <label>About Us</label>
              <textarea name="about_us" value={formData.website_content.about_us} onChange={(e) => setFormData({...formData, website_content: {...formData.website_content, about_us: e.target.value}})}></textarea>
            </div>
            <div className="input-group">
              <label>Banner Image URL</label>
              <input type="url" name="banner_image" value={formData.website_content.banner_image} onChange={(e) => setFormData({...formData, website_content: {...formData.website_content, banner_image: e.target.value}})} />
            </div>
            <div className="input-group">
              <label>SEO Title</label>
              <input type="text" name="seo_title" value={formData.website_content.seo_title} onChange={(e) => setFormData({...formData, website_content: {...formData.website_content, seo_title: e.target.value}})} />
            </div>
            <div className="input-group">
              <label>SEO Description</label>
              <textarea name="seo_description" value={formData.website_content.seo_description} onChange={(e) => setFormData({...formData, website_content: {...formData.website_content, seo_description: e.target.value}})}></textarea>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="form-step-content">
            <h3 className="form-step-title">Social Links</h3>
            <p className="form-step-subtitle">Connect your social media accounts.</p>
            {formData.social_links.map((link, index) => (
              <div key={index} className="dynamic-item">
                <div className="input-row">
                  <div className="input-group">
                    <label>Platform</label>
                    <input type="text" value={link.platform} onChange={(e) => handleDynamicArrayChange(e, index, 'social_links', 'platform')} />
                  </div>
                  <div className="input-group">
                    <label>URL</label>
                    <input type="url" value={link.url} onChange={(e) => handleDynamicArrayChange(e, index, 'social_links', 'url')} />
                  </div>
                  <div className="input-group">
                    <label>Icon URL</label>
                    <input type="text" value={link.icon} onChange={(e) => handleDynamicArrayChange(e, index, 'social_links', 'icon')} />
                  </div>
                  <button type="button" className="remove-btn" onClick={() => removeDynamicItem(index, 'social_links')}>-</button>
                </div>
              </div>
            ))}
            <button type="button" className="add-btn" onClick={() => addDynamicItem('social_links')}>+ Add Social Link</button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="full-page-container">
      <div className="onboard-sidebar">
        <div className="sidebar-header">
          <h2 className="main-title">Onboard Clinic</h2>
          <p className="sub-title">Complete the steps to get started.</p>
        </div>
        <ul className="sidebar-steps">
          {steps.map(s => (
            <li
              key={s.id}
              className={`step-item ${step === s.id ? 'active' : ''} ${step > s.id ? 'completed' : ''}`}
              onClick={() => setStepByClick(s.id)}
            >
              <div className="step-circle">{s.id}</div>
              <div className="step-content">
                <span className="step-title">{s.title}</span>
                <span className="step-subtitle">{s.subtitle}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="onboard-main-content">
        <div className="onboard-card">
          <form onSubmit={handleSubmit} className="onboard-form">
            <div className="form-steps-wrapper">
              {renderStepContent()}
            </div>
            <div className="form-navigation">
              {step > 1 && (
                <button key="prev-btn" type="button" className="nav-btn prev-btn" onClick={prevStep}>Previous</button>
              )}
              {step < steps.length ? (
                <button key="next-btn" type="button" className="nav-btn next-btn" onClick={nextStep}>Next</button>
              ) : (
                <button key="submit-btn" type="submit" className="nav-btn submit-btn" disabled={loading}>
                  {loading ? 'Submitting...' : 'Submit'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default OnboardClinic;