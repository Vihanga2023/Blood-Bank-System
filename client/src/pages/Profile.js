import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import Layout from '../components/shared/Layout/Layout';
import API from '../services/API';
import { getCurrentUser } from '../redux/features/auth/authActions';
import { toast } from 'react-toastify';
import moment from 'moment';

const Profile = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bloodGroup: '',
    address: '',
    age: '',
    gender: '',
    weight: '',
    lastDonationDate: '',
    medicalConditions: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        bloodGroup: user.bloodGroup || '',
        address: user.address || '',
        age: user.age || '',
        gender: user.gender || '',
        weight: user.weight || '',
        lastDonationDate: user.lastDonationDate || '',
        medicalConditions: user.medicalConditions || ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.put('/auth/update-profile', formData);
      if (data?.success) {
        dispatch(getCurrentUser(data));
        toast.success('Profile updated successfully!');
        setIsEditing(false);
      } else {
        toast.error(data?.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error updating profile');
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    // Reset form data to original user data
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        bloodGroup: user.bloodGroup || '',
        address: user.address || '',
        age: user.age || '',
        gender: user.gender || '',
        weight: user.weight || '',
        lastDonationDate: user.lastDonationDate || '',
        medicalConditions: user.medicalConditions || ''
      });
    }
  };

  return (
    <Layout>
      <div className="profile-container">
        <div className="profile-header">
          <h2>My Profile</h2>
          <button
            className={`btn ${isEditing ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </button>
        </div>

        <div className="profile-content">
          <div className="profile-avatar-section">
            <div className="profile-avatar-large">
              <i className="fas fa-user-circle"></i>
            </div>
            <h3>{user?.name}</h3>
            <p className="role-badge">Blood Donor</p>
          </div>

          <div className="profile-details-section">
            {isEditing ? (
              <form onSubmit={handleSubmit} className="profile-edit-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Blood Group</label>
                    <select
                      name="bloodGroup"
                      value={formData.bloodGroup}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Blood Group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Age</label>
                    <input
                      type="number"
                      name="age"
                      value={formData.age}
                      onChange={handleInputChange}
                      min="18"
                      max="65"
                    />
                  </div>
                  <div className="form-group">
                    <label>Gender</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleInputChange}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Weight (kg)</label>
                    <input
                      type="number"
                      name="weight"
                      value={formData.weight}
                      onChange={handleInputChange}
                      min="45"
                    />
                  </div>
                  <div className="form-group">
                    <label>Last Donation Date</label>
                    <input
                      type="date"
                      name="lastDonationDate"
                      value={formData.lastDonationDate ? moment(formData.lastDonationDate).format('YYYY-MM-DD') : ''}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="form-group full-width">
                  <label>Address</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    rows="3"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Medical Conditions (if any)</label>
                  <textarea
                    name="medicalConditions"
                    value={formData.medicalConditions}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="List any medical conditions, allergies, or medications..."
                  />
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-success">
                    Save Changes
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-info-display">
                <div className="info-section">
                  <h4>Personal Information</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Name:</label>
                      <span>{user?.name || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <label>Email:</label>
                      <span>{user?.email || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <label>Phone:</label>
                      <span>{user?.phone || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <label>Blood Group:</label>
                      <span>{user?.bloodGroup || 'Not specified'}</span>
                    </div>
                    <div className="info-item">
                      <label>Age:</label>
                      <span>{user?.age || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <label>Gender:</label>
                      <span>{user?.gender || 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <label>Weight:</label>
                      <span>{user?.weight ? `${user.weight} kg` : 'Not provided'}</span>
                    </div>
                    <div className="info-item">
                      <label>Last Donation:</label>
                      <span>{user?.lastDonationDate ? moment(user.lastDonationDate).format('DD/MM/YYYY') : 'No record'}</span>
                    </div>
                  </div>
                </div>

                <div className="info-section">
                  <h4>Address & Medical Info</h4>
                  <div className="info-grid">
                    <div className="info-item full-width">
                      <label>Address:</label>
                      <span>{user?.address || 'Not provided'}</span>
                    </div>
                    <div className="info-item full-width">
                      <label>Medical Conditions:</label>
                      <span>{user?.medicalConditions || 'None reported'}</span>
                    </div>
                  </div>
                </div>

                <div className="info-section">
                  <h4>Account Information</h4>
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Role:</label>
                      <span>Blood Donor</span>
                    </div>
                    <div className="info-item">
                      <label>Member Since:</label>
                      <span>{user?.createdAt ? moment(user.createdAt).format('DD/MM/YYYY') : 'Unknown'}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;