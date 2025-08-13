// ClinicDetailsPage.js
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getClinicById, createSocialMedia, editSocialMedia, IMAGE_BASE_URL, putClinicById, deleteClinicById } from '../api/clinicApi';
import { getGalleryImages, createGalleryImage, editGalleryImage, deleteGalleryImage } from '../api/clinicApi';
import { getClinicAnalytics } from '../api/clinicApi';
import {
    getClinicReviews,
    createClinicReview,
    editClinicReview,
    deleteClinicReview
} from '../api/clinicApi';
import { Bar, Pie } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
} from 'chart.js';

import './ClinicDetailsPage.css';
import './Sidebar.css';

// Register Chart.js components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const AnalyticsDashboard = ({ clinicId }) => {
    const [analyticsData, setAnalyticsData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await getClinicAnalytics(clinicId);
                setAnalyticsData(res.data);
            } catch (err) {
                console.error("Failed to fetch analytics data", err);
                setError("Failed to load analytics data.");
            } finally {
                setLoading(false);
            }
        };

        if (clinicId) {
            fetchAnalytics();
        }
    }, [clinicId]);

    // Dummy data for when there is no real data
    const dummyData = {
        website_analytics: [
            { analytics_date: '2023-01-01', sessions: 150, users: 120, pageviews: 500, top_pages: [], traffic_sources: [] },
            { analytics_date: '2023-01-02', sessions: 180, users: 140, pageviews: 650, top_pages: [], traffic_sources: [] },
            { analytics_date: '2023-01-03', sessions: 200, users: 160, pageviews: 720, top_pages: [], traffic_sources: [] },
        ],
        top_pages: [
            { page_path: '/home', pageviews: 250 },
            { page_path: '/services', pageviews: 180 },
            { page_path: '/contact', pageviews: 70 },
        ],
        traffic_sources: [
            { source: 'Direct', users: 80 },
            { source: 'Organic Search', users: 50 },
            { source: 'Social', users: 30 },
        ]
    };

    if (loading) {
        return <p>Loading analytics data...</p>;
    }

    if (error) {
        return <p className="error-message">{error}</p>;
    }

    // Determine which data to use: real data or dummy data
    const hasData = analyticsData && analyticsData.length > 0;
    const dataToRender = hasData ? analyticsData : dummyData.website_analytics;
    const topPagesToRender = hasData && analyticsData[0]?.top_pages ? analyticsData[0].top_pages : dummyData.top_pages;
    const trafficSourcesToRender = hasData && analyticsData[0]?.traffic_sources ? analyticsData[0].traffic_sources : dummyData.traffic_sources;


    const latestData = dataToRender[0]; // Get the most recent snapshot

    const sessionsChartData = {
        labels: dataToRender.map(item => item.analytics_date).reverse(),
        datasets: [
            {
                label: 'Sessions',
                data: dataToRender.map(item => item.sessions).reverse(),
                backgroundColor: 'rgba(75, 192, 192, 0.6)',
                borderColor: 'rgba(75, 192, 192, 1)',
                borderWidth: 1,
            },
        ],
    };

    const pageviewsChartData = {
        labels: topPagesToRender.map(page => page.page_path),
        datasets: [
            {
                label: 'Pageviews',
                data: topPagesToRender.map(page => page.pageviews),
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'
                ],
            },
        ],
    };

    const trafficSourceChartData = {
        labels: trafficSourcesToRender.map(source => source.source),
        datasets: [
            {
                label: 'Users by Source',
                data: trafficSourcesToRender.map(source => source.users),
                backgroundColor: [
                    '#FF9F40', '#FFCD56', '#4BC0C0', '#36A2EB', '#9966FF'
                ],
            },
        ],
    };

    return (
        <div className="analytics-dashboard">
            <h2 className="section-title">Website Analytics</h2>
            {!hasData && (
                <p className="no-data-message">No real analytics data available for this clinic. Displaying dummy data.</p>
            )}
            <div className="analytics-summary">
                <div className="summary-card">
                    <h3>Total Sessions</h3>
                    <p>{latestData.sessions}</p>
                </div>
                <div className="summary-card">
                    <h3>Total Users</h3>
                    <p>{latestData.users}</p>
                </div>
                <div className="summary-card">
                    <h3>Total Pageviews</h3>
                    <p>{latestData.pageviews}</p>
                </div>
            </div>
            <div className="analytics-charts">
                <div className="chart-container">
                    <h3>Sessions Over Time</h3>
                    <Bar data={sessionsChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
                <div className="chart-container">
                    <h3>Top Pages by Pageviews</h3>
                    <Pie data={pageviewsChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
                <div className="chart-container">
                    <h3>Users by Traffic Source</h3>
                    <Pie data={trafficSourceChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
            </div>
        </div>
    );
};

// Main ClinicDetailsPage component
const ClinicDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [clinic, setClinic] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingLink, setEditingLink] = useState(null);
    const [linkFormData, setLinkFormData] = useState({
        platform: '',
        url: '',
        is_connected: false
    });
    const [modalLoading, setModalLoading] = useState(false);
    const [galleryImages, setGalleryImages] = useState([]);
    const [editingImage, setEditingImage] = useState(null);
    const [galleryModalVisible, setGalleryModalVisible] = useState(false);
    const [galleryFormData, setGalleryFormData] = useState({ title: '', image: null });
    const [galleryLoading, setGalleryLoading] = useState(false);
    const [activeSection, setActiveSection] = useState('details');

    const [reviews, setReviews] = useState([]);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [editingReview, setEditingReview] = useState(null);
    const [reviewFormData, setReviewFormData] = useState({
        reviewer_name: '',
        rating: 5,
        comment: '',
        platform: '',
        review_url: ''
    });
    const [reviewModalLoading, setReviewModalLoading] = useState(false);

    // State for editing clinic details
    const [isEditing, setIsEditing] = useState(false);
    const [clinicFormData, setClinicFormData] = useState({});

    useEffect(() => {
        const fetchClinicDetails = async () => {
            if (!id) {
                setLoading(false);
                return;
            }
            try {
                const res = await getClinicById(id);
                setClinic(res.data);
                setClinicFormData(res.data);
            } catch (err) {
                console.error("Failed to fetch clinic details", err);
                setClinic(null);
            } finally {
                setLoading(false);
            }
        };

        const fetchGallery = async () => {
            if (!id) return;
            try {
                const res = await getGalleryImages(id);
                setGalleryImages(res.data);
            } catch (err) {
                console.error("Failed to fetch gallery images", err);
            }
        };

        const fetchReviews = async () => {
            if (!id) return;
            try {
                const res = await getClinicReviews(id);
                setReviews(res.data);
            } catch (err) {
                console.error("Failed to fetch reviews", err);
            }
        };

        fetchClinicDetails();
        fetchGallery();
        fetchReviews();
    }, [id]);

    const handleOpenAddModal = () => {
        setEditingLink(null);
        setLinkFormData({ platform: '', url: '', is_connected: false });
        setShowModal(true);
    };

    const handleOpenEditModal = (link) => {
        setEditingLink(link);
        setLinkFormData({
            platform: link.platform,
            url: link.url,
            is_connected: link.is_connected
        });
        setShowModal(true);
    };

    const handleAddOrEditLink = async (e) => {
        e.preventDefault();
        setModalLoading(true);

        const payload = {
            ...linkFormData,
            clinic: clinic.id
        };

        try {
            let res;
            if (editingLink) {
                res = await editSocialMedia(editingLink.id, payload);
                setClinic(prevClinic => ({
                    ...prevClinic,
                    social_links: prevClinic.social_links.map(link =>
                        link.id === editingLink.id ? res.data : link
                    )
                }));
            } else {
                res = await createSocialMedia(payload);
                setClinic(prevClinic => ({
                    ...prevClinic,
                    social_links: [...prevClinic.social_links, res.data]
                }));
            }
            setShowModal(false);
        } catch (err) {
            console.error(`Failed to ${editingLink ? 'edit' : 'add'} social media link`, err);
        } finally {
            setModalLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setLinkFormData(prevData => ({
            ...prevData,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleGalleryInputChange = (e) => {
        const { name, value, files } = e.target;
        setGalleryFormData(prevData => ({
            ...prevData,
            [name]: files ? files[0] : value,
        }));
    };

    const handleOpenAddGalleryModal = () => {
        setEditingImage(null);
        setGalleryFormData({ title: '', image: null });
        setGalleryModalVisible(true);
    };

    const handleOpenEditGalleryModal = (image) => {
        setEditingImage(image);
        setGalleryFormData({ title: image.title, gallery_image: null });
        setGalleryModalVisible(true);
    };

    const handleAddOrEditGalleryImage = async (e) => {
        e.preventDefault();
        setGalleryLoading(true);

        const formData = new FormData();
        formData.append('title', galleryFormData.title);
        formData.append('clinic', id);
        if (galleryFormData.image) {
            formData.append('gallery_image', galleryFormData.image);
        }

        try {
            let res;
            if (editingImage) {
                res = await editGalleryImage(editingImage.id, formData);
                setGalleryImages(prevImages => prevImages.map(img =>
                    img.id === editingImage.id ? res.data : img
                ));
            } else {
                res = await createGalleryImage(formData);
                setGalleryImages(prevImages => [...prevImages, res.data]);
            }
            setGalleryModalVisible(false);
        } catch (err) {
            console.error(`Failed to ${editingImage ? 'edit' : 'add'} gallery image`, err);
        } finally {
            setGalleryLoading(false);
        }
    };

    const handleDeleteGalleryImage = async (imageId) => {
        if (window.confirm("Are you sure you want to delete this image?")) {
            try {
                await deleteGalleryImage(imageId);
                setGalleryImages(prevImages => prevImages.filter(img => img.id !== imageId));
            } catch (err) {
                console.error("Failed to delete gallery image", err);
            }
        }
    };

    // Review Handlers
    const handleOpenAddReviewModal = () => {
        setEditingReview(null);
        setReviewFormData({
            reviewer_name: '',
            rating: 5,
            comment: '',
            platform: '',
            review_url: ''
        });
        setShowReviewModal(true);
    };

    const handleOpenEditReviewModal = (review) => {
        setEditingReview(review);
        setReviewFormData({
            reviewer_name: review.reviewer_name,
            rating: review.rating,
            comment: review.comment,
            platform: review.platform,
            review_url: review.review_url
        });
        setShowReviewModal(true);
    };

    const handleAddOrEditReview = async (e) => {
        e.preventDefault();
        setReviewModalLoading(true);
        const payload = { ...reviewFormData, clinic: id };

        try {
            let res;
            if (editingReview) {
                res = await editClinicReview(editingReview.id, payload);
                setReviews(prevReviews =>
                    prevReviews.map(rev => (rev.id === editingReview.id ? res.data : rev))
                );
            } else {
                res = await createClinicReview(payload);
                setReviews(prevReviews => [...prevReviews, res.data]);
            }
            setShowReviewModal(false);
        } catch (err) {
            console.error(`Failed to ${editingReview ? 'edit' : 'add'} review`, err);
        } finally {
            setReviewModalLoading(false);
        }
    };

    const handleDeleteReview = async (reviewId) => {
        if (window.confirm("Are you sure you want to delete this review?")) {
            try {
                await deleteClinicReview(reviewId);
                setReviews(prevReviews => prevReviews.filter(rev => rev.id !== reviewId));
            } catch (err) {
                console.error("Failed to delete review", err);
            }
        }
    };

    const handleReviewInputChange = (e) => {
        const { name, value } = e.target;
        setReviewFormData(prevData => ({
            ...prevData,
            [name]: value
        }));
    };

    // Clinic Edit/Delete Handlers
    const handleClinicInputChange = (e) => {
        const { name, value } = e.target;
        setClinicFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleUpdateClinic = async () => {
        try {
            const updatedClinic = await putClinicById(id, clinicFormData);
            setClinic(updatedClinic.data);
            setIsEditing(false);
        } catch (err) {
            console.error("Failed to update clinic details.", err);
        }
    };

    const handleDeleteClinic = async () => {
        if (window.confirm("Are you sure you want to delete this clinic?")) {
            try {
                await deleteClinicById(id);
                navigate('/'); // Redirect to the clinics list after deletion
            } catch (err) {
                console.error("Failed to delete clinic.", err);
            }
        }
    };

    // --- UPDATED SOCIAL AUTHENTICATION HANDLER ---
    // This function now correctly forms the redirect URI with the clinic ID
    const handleSocialConnect = (provider) => {
        const backendUrl = 'http://localhost:8000'; // Replace with your actual backend URL
        // The redirect URI now matches the backend URL pattern
        const redirectUri = `${backendUrl}/api/social-auth/callback/${id}/`;
        
        // The URL format for social-django to initiate the OAuth flow
        window.location.href = `${backendUrl}/oauth/login/${provider}/?next=${redirectUri}`;
    };

    if (loading) {
        return (
            <div className="clinic-details-container">
                <div className="empty-state">
                    <h2 className="empty-title">Loading Clinic Details...</h2>
                    <p className="empty-subtitle">Please wait while we fetch the clinic's information.</p>
                </div>
            </div>
        );
    }

    if (!clinic) {
        return (
            <div className="clinic-details-container">
                <div className="empty-state">
                    <h2 className="empty-title">Clinic Not Found</h2>
                    <p className="empty-subtitle">The clinic details could not be loaded. Please go back to the dashboard.</p>
                </div>
            </div>
        );
    }

    const renderSection = () => {
        // --- ADDED: A map to translate platform names to backend provider names ---
        const providerMap = {
            'Google': 'google-oauth2',
            'Facebook': 'facebook',
            'Instagram': 'instagram',
            'Justdial': 'justdial',
            // Add other social platforms and their provider keys as needed
        };

        switch (activeSection) {
            case 'details':
                return (
                    <>
                        <header className="clinic-details-header">
                            <div className="clinic-logo-container-large">
                                <img src={`${IMAGE_BASE_URL}${clinic.logo}`} alt={`${clinic.name} logo`} className="clinic-logo-large" />
                            </div>
                            <div className="header-info">
                                <h1 className="clinic-name-title">{clinic.name}</h1>
                                <span className={`status-badge-details ${clinic.status ? clinic.status.toLowerCase() : 'unknown'}`}>
                                    {clinic.status || 'Unknown'}
                                </span>
                                <div className="contact-info">
                                    <span><strong>Email:</strong> {clinic.email}</span>
                                    <span><strong>Phone:</strong> {clinic.phone}</span>
                                    <span><strong>Website:</strong> <a href={clinic.website} target="_blank" rel="noopener noreferrer">{clinic.website}</a></span>
                                </div>
                            </div>
                        </header>

                        <div className="clinic-action-buttons">
                            <button onClick={() => setIsEditing(!isEditing)} className="edit-clinic-btn">
                                {isEditing ? "Cancel Edit" : "Edit Clinic"}
                            </button>
                            <button onClick={handleDeleteClinic} className="delete-clinic-btn">
                                Delete Clinic
                            </button>
                        </div>

                        {isEditing ? (
                            <section className="clinic-section edit-details-section">
                                <h2 className="section-title">Edit Clinic Details</h2>
                                <div className="clinic-form-group">
                                    <label htmlFor="name">Name:</label>
                                    <input type="text" id="name" name="name" value={clinicFormData.name || ''} onChange={handleClinicInputChange} />
                                </div>
                                <div className="clinic-form-group">
                                    <label htmlFor="email">Email:</label>
                                    <input type="email" id="email" name="email" value={clinicFormData.email || ''} onChange={handleClinicInputChange} />
                                </div>
                                <div className="clinic-form-group">
                                    <label htmlFor="phone">Phone:</label>
                                    <input type="text" id="phone" name="phone" value={clinicFormData.phone || ''} onChange={handleClinicInputChange} />
                                </div>
                                <div className="clinic-form-group">
                                    <label htmlFor="website">Website:</label>
                                    <input type="url" id="website" name="website" value={clinicFormData.website || ''} onChange={handleClinicInputChange} />
                                </div>
                                <button onClick={handleUpdateClinic} className="save-changes-btn">Save Changes</button>
                            </section>
                        ) : (
                            <>
                                {clinic.website_content?.about_us && (
                                    <section className="clinic-section about-us-section">
                                        <h2 className="section-title">About Us</h2>
                                        <p className="section-content">{clinic.website_content.about_us}</p>
                                    </section>
                                )}
                                <section className="clinic-section services-section">
                                    <h2 className="section-title">Services Offered</h2>
                                    <ul className="service-details-list">
                                        {clinic.services && clinic.services.length > 0 ? clinic.services.map(service => (
                                            <li key={service.id} className="service-details-item">
                                                <span className="service-details-name">{service.service_name}</span>
                                                <span className="service-details-price">₹{service.price}</span>
                                            </li>
                                        )) : <p>No services available.</p>}
                                    </ul>
                                </section>
                            </>
                        )}
                    </>
                );
            case 'timings':
                return (
                    <section className="clinic-section timings-section">
                        <h2 className="section-title">Clinic Timings</h2>
                        <div className="timing-grid">
                            {clinic.timings && clinic.timings.length > 0 ? clinic.timings.map(timing => (
                                <div key={timing.id} className="timing-item-horizontal">
                                    <strong>{timing.day}:</strong>
                                    <span className="timing-hours">
                                        {timing.open_time && timing.close_time ? `${timing.open_time.substring(0, 5)} - ${timing.close_time.substring(0, 5)}` : 'Closed'}
                                    </span>
                                </div>
                            )) : <p>No timings available.</p>}
                        </div>
                    </section>
                );
            case 'social':
                return (
                    <section className="clinic-section social-section">
                        <div className="section-header-with-button">
                            <h2 className="section-title">Social Media</h2>
                            <button onClick={handleOpenAddModal} className="add-social-btn">
                                + Add Social Link
                            </button>
                        </div>
                        <div className="social-links-container">
                            {clinic.social_links && clinic.social_links.length > 0 ? clinic.social_links.map(link => (
                                <div key={link.id} className="social-link-item">
                                    <div>
                                        <strong>{link.platform}:</strong>
                                        <p className="social-url">{link.url}</p>
                                    </div>
                                    <div className="social-action-group">
                                        {link.is_connected ? (
                                            <>
                                                <a href={link.url} target="_blank" rel="noopener noreferrer">View Page</a>
                                                <span className="social-status connected">Connected</span>
                                            </>
                                        ) : (
                                            // --- UPDATED: Use providerMap to get the correct provider key for the URL ---
                                            <button className="connect-button" onClick={() => handleSocialConnect(providerMap[link.platform])}>
                                                Connect
                                            </button>
                                        )}
                                        <button onClick={() => handleOpenEditModal(link)} className="edit-social-btn">
                                            Edit
                                        </button>
                                    </div>
                                </div>
                            )) : <p>No social links available.</p>}
                        </div>
                    </section>
                );
            case 'gallery':
                return (
                    <section className="clinic-section gallery-section">
                        <div className="section-header-with-button">
                            <h2 className="section-title">Gallery</h2>
                            <button onClick={handleOpenAddGalleryModal} className="add-social-btn">
                                + Add Image
                            </button>
                        </div>
                        {galleryImages.length > 0 ? (
                            <div className="gallery-grid">
                                {galleryImages.map(image => (
                                    <div key={image.id} className="gallery-item">
                                        <img src={`${IMAGE_BASE_URL}${image.gallery_image}`} alt={image.title} className="gallery-image" />
                                        <div className="gallery-actions">
                                            <button onClick={() => handleOpenEditGalleryModal(image)} className="edit-gallery-btn">Edit</button>
                                            <button onClick={() => handleDeleteGalleryImage(image.id)} className="delete-gallery-btn">Delete</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <p className="empty-subtitle">No gallery images available.</p>
                            </div>
                        )}
                    </section>
                );
            case 'reviews':
                return (
                    <section className="clinic-section reviews-section">
                        <div className="section-header-with-button">
                            <h2 className="section-title">Customer Reviews</h2>
                            <button onClick={handleOpenAddReviewModal} className="add-social-btn">
                                + Add Review
                            </button>
                        </div>
                        {reviews.length > 0 ? (
                            <div className="review-list">
                                {reviews.map(review => (
                                    <div key={review.id} className="review-item">
                                        <div className="review-header">
                                            <p className="review-author">{review.reviewer_name}</p>
                                            <span className="review-rating">{review.rating} ⭐</span>
                                        </div>
                                        <p className="review-platform">Source: {review.platform}</p>
                                        <p className="review-text">{review.comment || 'No review text provided.'}</p>
                                        <div className="review-actions">
                                            {review.review_url && (
                                                <a href={review.review_url} target="_blank" rel="noopener noreferrer" className="review-link">
                                                    View Review
                                                </a>
                                            )}
                                            <button onClick={() => handleOpenEditReviewModal(review)} className="edit-review-btn">
                                                Edit
                                            </button>
                                            <button onClick={() => handleDeleteReview(review.id)} className="delete-review-btn">
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <p className="empty-subtitle">No reviews available.</p>
                            </div>
                        )}
                    </section>
                );
            case 'analytics':
                return <AnalyticsDashboard clinicId={id} />;
            default:
                return null;
        }
    };

    return (
        <div className="clinic-details-wrapper">
            <aside className="clinic-sidebar">
                <nav>
                    <ul>
                        <li><button className={activeSection === 'details' ? 'active' : ''} onClick={() => setActiveSection('details')}>Clinic Details</button></li>
                        <li><button className={activeSection === 'timings' ? 'active' : ''} onClick={() => setActiveSection('timings')}>Timings Slots</button></li>
                        <li><button className={activeSection === 'social' ? 'active' : ''} onClick={() => setActiveSection('social')}>Social Media</button></li>
                        <li><button className={activeSection === 'gallery' ? 'active' : ''} onClick={() => setActiveSection('gallery')}>Gallery</button></li>
                        <li><button className={activeSection === 'reviews' ? 'active' : ''} onClick={() => setActiveSection('reviews')}>Reviews</button></li>
                        <li><button className={activeSection === 'analytics' ? 'active' : ''} onClick={() => setActiveSection('analytics')}>Analytics</button></li>
                    </ul>
                </nav>
            </aside>
            <div className="clinic-details-content">
                {renderSection()}
            </div>

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>{editingLink ? 'Edit Social Media Link' : 'Add New Social Media Link'}</h3>
                        <form onSubmit={handleAddOrEditLink}>
                            <div className="form-group">
                                <label htmlFor="platform">Platform</label>
                                <input
                                    type="text"
                                    id="platform"
                                    name="platform"
                                    value={linkFormData.platform}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="url">URL</label>
                                <input
                                    type="url"
                                    id="url"
                                    name="url"
                                    value={linkFormData.url}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>
                            <div className="form-group-checkbox">
                                <input
                                    type="checkbox"
                                    id="is_connected"
                                    name="is_connected"
                                    checked={linkFormData.is_connected}
                                    onChange={handleInputChange}
                                />
                                <label htmlFor="is_connected">Is Connected</label>
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowModal(false)} className="cancel-btn">
                                    Cancel
                                </button>
                                <button type="submit" className="submit-btn" disabled={modalLoading}>
                                    {modalLoading ? (editingLink ? 'Saving...' : 'Adding...') : (editingLink ? 'Save Changes' : 'Add Link')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Gallery Modal */}
            {galleryModalVisible && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>{editingImage ? 'Edit' : 'Add'} Gallery Image</h3>
                        <form onSubmit={handleAddOrEditGalleryImage}>
                            <div className="form-group">
                                <label htmlFor="gallery-title">Image Title</label>
                                <input
                                    type="text"
                                    id="gallery-title"
                                    name="title"
                                    placeholder="Image Title"
                                    value={galleryFormData.title}
                                    onChange={handleGalleryInputChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="gallery-image">Image File</label>
                                <input
                                    type="file"
                                    id="gallery-image"
                                    name="image"
                                    accept="image/*"
                                    onChange={handleGalleryInputChange}
                                    required={!editingImage}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setGalleryModalVisible(false)} className="cancel-btn">
                                    Cancel
                                </button>
                                <button type="submit" className="submit-btn" disabled={galleryLoading}>
                                    {galleryLoading ? 'Saving...' : (editingImage ? 'Save Changes' : 'Add Image')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Reviews Modal */}
            {showReviewModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>{editingReview ? 'Edit Review' : 'Add New Review'}</h3>
                        <form onSubmit={handleAddOrEditReview}>
                            <div className="form-group">
                                <label htmlFor="reviewer_name">Reviewer Name</label>
                                <input
                                    type="text"
                                    id="reviewer_name"
                                    name="reviewer_name"
                                    value={reviewFormData.reviewer_name}
                                    onChange={handleReviewInputChange}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="rating">Rating</label>
                                <select
                                    id="rating"
                                    name="rating"
                                    value={reviewFormData.rating}
                                    onChange={handleReviewInputChange}
                                    required
                                >
                                    {[1, 2, 3, 4, 5].map(num => (
                                        <option key={num} value={num}>{num} Stars</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor="comment">Comment</label>
                                <textarea
                                    id="comment"
                                    name="comment"
                                    value={reviewFormData.comment}
                                    onChange={handleReviewInputChange}
                                    rows="4"
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="platform">Platform</label>
                                <input
                                    type="text"
                                    id="platform"
                                    name="platform"
                                    value={reviewFormData.platform}
                                    onChange={handleReviewInputChange}
                                />
                            </div>
                            <div className="form-group">
                                <label htmlFor="review_url">Review URL</label>
                                <input
                                    type="url"
                                    id="review_url"
                                    name="review_url"
                                    value={reviewFormData.review_url}
                                    onChange={handleReviewInputChange}
                                />
                            </div>
                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowReviewModal(false)} className="cancel-btn">
                                    Cancel
                                </button>
                                <button type="submit" className="submit-btn" disabled={reviewModalLoading}>
                                    {reviewModalLoading ? 'Saving...' : (editingReview ? 'Save Changes' : 'Add Review')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClinicDetailsPage;