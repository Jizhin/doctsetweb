import axios from 'axios';
import { API_BASE_URL } from '../config';

const api = axios.create({
  baseURL: API_BASE_URL,
});
export const IMAGE_BASE_URL = 'http://127.0.0.1:8000';

export const getAllClinics = () => api.get('/clinics/');
export const getAllSpecialties = () => api.get('/specialties/');
export const createClinic = (payload) => api.post('/clinics/onboard/', payload);
export const getClinicById = (id) => api.get(`/clinics/${id}/`);
export const putClinicById = (id, payload) => api.put(`/clinics/${id}/`, payload);
export const deleteClinicById = (id) => api.delete(`/clinics/${id}/`);
export const createSocialMedia = (payload) => api.post('social-media-links/add/', payload);
export const editSocialMedia = (id, payload) => api.put(`social-media-links/${id}/`, payload);
export const getGalleryImages = (clinicId) => api.get(`/gallery/?clinic_id=${clinicId}`);
export const getGalleryImageById = (id) => api.get(`/gallery/${id}/`);
export const editGalleryImage = (id, payload) => api.put(`/gallery/${id}/`, payload);
export const deleteGalleryImage = (id) => api.delete(`/gallery/${id}/`);
export const createGalleryImage = (payload) => api.post('/gallery/add/', payload);
export const getClinicAnalytics = (clinicId) => api.get(`/clinics/${clinicId}/analytics/`);
export const createClinicReview = (payload) => api.post('/reviews/', payload);
export const editClinicReview = (id, payload) => api.put(`/reviews/${id}/`, payload);
export const deleteClinicReview = (id) => api.delete(`/reviews/${id}/`);
// This function assumes a backend endpoint exists to get reviews for a specific clinic.
export const getClinicReviews = (clinicId) => api.get(`/reviews/?clinic_id=${clinicId}`);
