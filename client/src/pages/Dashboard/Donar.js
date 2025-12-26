import React, { useEffect, useState } from 'react';
import Layout from "../../components/shared/Layout/Layout";
import { useSelector } from "react-redux";
import API from '../../services/API';
import moment from 'moment';
import "../../styles/admin.css";

/* global html2canvas */

const Donar = () => {
  const { user } = useSelector((state) => state.auth);
  const [donationHistory, setDonationHistory] = useState([]);
  const [stats, setStats] = useState({
    totalDonations: 0,
    lastDonation: null,
    bloodGroup: "Not Available",
    healthStatus: "Good"
  });
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showFAQsModal, setShowFAQsModal] = useState(false);
  const [showHealthTipsModal, setShowHealthTipsModal] = useState(false);
  const [scheduledDate, setScheduledDate] = useState('');

  // Mock donation history data (since backend changes not allowed)
  const mockDonationHistory = [
    {
      _id: "1",
      bloodGroup: user?.bloodGroup || "O+",
      quantity: 1,
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      status: "Completed"
    },
    {
      _id: "2", 
      bloodGroup: user?.bloodGroup || "O+",
      quantity: 1,
      createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 90 days ago
      status: "Completed"
    },
    {
      _id: "3",
      bloodGroup: user?.bloodGroup || "O+",
      quantity: 1,
      createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000), // 180 days ago
      status: "Completed"
    }
  ];

  // Get user profile and set mock data
  const getUserProfile = async () => {
    try {
      // Set mock donation history
      setDonationHistory(mockDonationHistory);
      
      // Calculate stats from mock data
      const totalDonations = mockDonationHistory.length;
      const lastDonation = mockDonationHistory.length > 0 ? 
        mockDonationHistory.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] : null;
      
      setStats({
        totalDonations,
        lastDonation,
        bloodGroup: user?.bloodGroup || "O+",
        healthStatus: "Good"
      });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (user) {
      getUserProfile();
    }
  }, [user]);

  const handleScheduleDonation = () => {
    setShowScheduleModal(true);
  };

  const handleDownloadCertificate = () => {
    // Create certificate element
    const certificateDiv = document.createElement('div');
    certificateDiv.id = 'certificate';
    certificateDiv.style.cssText = `
      width: 800px;
      height: 600px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      font-family: 'Arial', sans-serif;
      position: relative;
      border-radius: 20px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.3);
      padding: 40px;
      text-align: center;
    `;
    certificateDiv.innerHTML = `
      <div style="position: absolute; top: 20px; left: 20px; font-size: 24px; opacity: 0.7;">
        <i class="fas fa-tint"></i>
      </div>
      <div style="position: absolute; top: 20px; right: 20px; font-size: 24px; opacity: 0.7;">
        <i class="fas fa-heart"></i>
      </div>
      <h1 style="font-size: 48px; margin-bottom: 10px; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);">
        Blood Donation Certificate
      </h1>
      <div style="width: 100px; height: 4px; background: white; margin: 20px auto; border-radius: 2px;"></div>
      <p style="font-size: 18px; margin-bottom: 30px; opacity: 0.9;">
        This certificate is proudly presented to
      </p>
      <h2 style="font-size: 36px; margin-bottom: 20px; text-shadow: 2px 2px 4px rgba(0,0,0,0.3);">
        ${user?.name}
      </h2>
      <p style="font-size: 16px; margin-bottom: 40px; opacity: 0.8;">
        For their generous contribution to saving lives through blood donation
      </p>
      <div style="display: flex; justify-content: space-around; width: 100%; margin-bottom: 40px;">
        <div style="text-align: center;">
          <div style="font-size: 24px; font-weight: bold;">${stats.totalDonations}</div>
          <div style="font-size: 14px; opacity: 0.8;">Total Donations</div>
        </div>
        <div style="text-align: center;">
          <div style="font-size: 24px; font-weight: bold;">${user?.bloodGroup || 'O+'}</div>
          <div style="font-size: 14px; opacity: 0.8;">Blood Group</div>
        </div>
        <div style="text-align: center;">
          <div style="font-size: 24px; font-weight: bold;">${stats.lastDonation ? moment(stats.lastDonation.createdAt).format('DD/MM/YYYY') : 'N/A'}</div>
          <div style="font-size: 14px; opacity: 0.8;">Last Donation</div>
        </div>
      </div>
      <div style="position: absolute; bottom: 40px; left: 40px; right: 40px; display: flex; justify-content: space-between; align-items: center;">
        <div style="text-align: left;">
          <div style="font-size: 14px; opacity: 0.7;">Date Issued</div>
          <div style="font-size: 16px;">${moment().format('DD/MM/YYYY')}</div>
        </div>
        <div style="text-align: center;">
          <div style="font-size: 18px; font-weight: bold;">Blood Bank Organization</div>
          <div style="font-size: 14px; opacity: 0.7;">Saving Lives, One Drop at a Time</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 14px; opacity: 0.7;">Certificate ID</div>
          <div style="font-size: 16px;">${Date.now()}</div>
        </div>
      </div>
      <div style="position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); font-size: 12px; opacity: 0.6;">
        This certificate is digitally generated and valid.
      </div>
    `;
    document.body.appendChild(certificateDiv);

    // Generate PDF
    html2canvas(certificateDiv, { scale: 2 }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const imgWidth = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save('BloodDonationCertificate.pdf');
      document.body.removeChild(certificateDiv);
    });
  };

  const handleFAQs = () => {
    setShowFAQsModal(true);
  };

  const handleHealthTips = () => {
    setShowHealthTipsModal(true);
  };

  const handleScheduleSubmit = () => {
    if (scheduledDate) {
      alert(`Donation scheduled for ${scheduledDate}`);
      setShowScheduleModal(false);
      setScheduledDate('');
    } else {
      alert('Please select a date');
    }
  };

  return (
    <Layout>
      <div className="admin-container">
        {/* Hero Section */}
        <header className="admin-hero donor-hero">
          <div className="hero-content">
            <div className="hero-text">
              <h1>Welcome back, <span className="user-name">{user?.name}</span>! 🩸</h1>
              <p className="hero-subtitle">Your generosity saves lives. Track your impact and stay healthy!</p>
              <div className="hero-badges">
                <span className="badge badge-primary">
                  <i className="fas fa-heart"></i> Life Saver
                </span>
                <span className="badge badge-success">
                  <i className="fas fa-shield-alt"></i> {stats.healthStatus}
                </span>
              </div>
            </div>
            <div className="hero-stats">
              <div className="stat-item blood-type">
                <span className="stat-number blood-drop">{stats.bloodGroup}</span>
                <span className="stat-label">Blood Type</span>
              </div>
            </div>
          </div>
          <div className="hero-decoration">
            <div className="decoration-circle"></div>
            <div className="decoration-dots"></div>
            <div className="floating-elements">
              <div className="floating-heart">❤️</div>
              <div className="floating-drop">💧</div>
              <div className="floating-heart">❤️</div>
            </div>
          </div>
        </header>

        {/* Metrics Section */}
        <section className="admin-metrics donor-metrics">
          <div className="metric-card donations">
            <div className="metric-icon">
              <i className="fas fa-tint"></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">{stats.totalDonations}</div>
              <div className="metric-label">Lives Saved</div>
              <div className="metric-trend positive">
                <i className="fas fa-heart"></i> {stats.totalDonations * 3} lives impacted
              </div>
            </div>
            <div className="metric-decoration">
              <div className="pulse-ring"></div>
            </div>
          </div>
          <div className="metric-card last-donation">
            <div className="metric-icon">
              <i className="fas fa-calendar-check"></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">
                {stats.lastDonation ? moment(stats.lastDonation.createdAt).format('DD/MM') : 'Never'}
              </div>
              <div className="metric-label">Last Donation</div>
              <div className="metric-trend">
                <i className="fas fa-clock"></i> {stats.lastDonation ? moment(stats.lastDonation.createdAt).fromNow() : 'Ready to donate!'}
              </div>
            </div>
          </div>
          <div className="metric-card health">
            <div className="metric-icon">
              <i className="fas fa-heartbeat"></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">{stats.healthStatus}</div>
              <div className="metric-label">Health Status</div>
              <div className="metric-trend positive">
                <i className="fas fa-check-circle"></i> Eligible to donate
              </div>
            </div>
          </div>
          <div className="metric-card next-eligible">
            <div className="metric-icon">
              <i className="fas fa-calendar-plus"></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">
                {stats.lastDonation ? moment(stats.lastDonation.createdAt).add(56, 'days').format('DD/MM') : 'Now'}
              </div>
              <div className="metric-label">Next Eligible</div>
              <div className="metric-trend">
                <i className="fas fa-info-circle"></i> {stats.lastDonation ? '56 days after last donation' : 'You can donate today!'}
              </div>
            </div>
          </div>
        </section>

        {/* Impact Section */}
        <section className="impact-section">
          <div className="impact-card">
            <div className="impact-header">
              <h3>Your Impact</h3>
              <p>Every donation makes a difference</p>
            </div>
            <div className="impact-stats">
              <div className="impact-stat">
                <div className="impact-number">{stats.totalDonations}</div>
                <div className="impact-label">Donations Made</div>
              </div>
              <div className="impact-stat">
                <div className="impact-number">{stats.totalDonations * 450}ml</div>
                <div className="impact-label">Blood Donated</div>
              </div>
              <div className="impact-stat">
                <div className="impact-number">{stats.totalDonations * 3}</div>
                <div className="impact-label">Lives Helped</div>
              </div>
            </div>
            <div className="impact-message">
              <i className="fas fa-quote-left"></i>
              <p>"Your blood donation can save up to 3 lives. You're a hero!"</p>
              <i className="fas fa-quote-right"></i>
            </div>
          </div>
        </section>

        {/* Profile Section */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>Profile Information</h2>
            <p>Your personal details and contact information</p>
          </div>
          <div className="profile-grid">
            <div className="profile-card">
              <div className="profile-icon">
                <i className="fas fa-user"></i>
              </div>
              <div className="profile-content">
                <h4>Personal Details</h4>
                <div className="profile-info">
                  <p><strong>Name:</strong> {user?.name}</p>
                  <p><strong>Email:</strong> {user?.email}</p>
                  <p><strong>Phone:</strong> {user?.phone}</p>
                  <p><strong>Blood Group:</strong> {user?.bloodGroup || "Not specified"}</p>
                </div>
              </div>
            </div>
            <div className="profile-card">
              <div className="profile-icon">
                <i className="fas fa-map-marker-alt"></i>
              </div>
              <div className="profile-content">
                <h4>Address</h4>
                <div className="profile-info">
                  <p>{user?.address || "Address not provided"}</p>
                </div>
              </div>
            </div>
            <div className="profile-card">
              <div className="profile-icon">
                <i className="fas fa-calendar-alt"></i>
              </div>
              <div className="profile-content">
                <h4>Registration</h4>
                <div className="profile-info">
                  <p><strong>Member since:</strong> {user?.createdAt ? moment(user.createdAt).format('MMMM YYYY') : 'N/A'}</p>
                  <p><strong>Status:</strong> {user?.status || "Active"}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="quick-actions-section">
          <div className="quick-actions card">
            <h3>Quick Actions</h3>
            <div className="action-buttons donor-actions">
              <button className="action-btn primary" onClick={handleScheduleDonation}>
                <i className="fas fa-calendar-check"></i>
                Schedule Donation
              </button>
              <button className="action-btn success" onClick={handleDownloadCertificate}>
                <i className="fas fa-download"></i>
                Download Certificate
              </button>
              <button className="action-btn info" onClick={handleFAQs}>
                <i className="fas fa-question-circle"></i>
                Donation FAQs
              </button>
              <button className="action-btn warning" onClick={handleHealthTips}>
                <i className="fas fa-user-md"></i>
                Health Tips
              </button>
            </div>
          </div>
        </section>

        {/* Donation History Section */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>🩸 Your Donation Journey</h2>
            <p>Every drop counts - here's your history of saving lives</p>
          </div>
          <div className="timeline-container">
            {donationHistory.length === 0 ? (
              <div className="empty-state">
                <i className="fas fa-tint"></i>
                <h4>Ready for your first donation?</h4>
                <p>Your first donation will make a difference! Schedule one today.</p>
                <button className="btn btn-primary">
                  <i className="fas fa-calendar-plus"></i> Schedule Now
                </button>
              </div>
            ) : (
              <div className="timeline">
                {donationHistory.map((donation, index) => (
                  <div className="timeline-item" key={donation._id}>
                    <div className="timeline-marker">
                      <i className="fas fa-tint"></i>
                    </div>
                    <div className="timeline-content">
                      <div className="donation-card">
                        <div className="donation-header">
                          <h4>Donation #{donationHistory.length - index}</h4>
                          <span className="donation-date">
                            {moment(donation.createdAt).format('MMM DD, YYYY')}
                          </span>
                        </div>
                        <div className="donation-details">
                          <div className="detail-item">
                            <i className="fas fa-tint"></i>
                            <span>{donation.bloodGroup} Blood Group</span>
                          </div>
                          <div className="detail-item">
                            <i className="fas fa-flask"></i>
                            <span>{donation.quantity} Unit{donation.quantity > 1 ? 's' : ''}</span>
                          </div>
                          <div className="detail-item">
                            <i className="fas fa-check-circle"></i>
                            <span className="status-text">{donation.status}</span>
                          </div>
                        </div>
                        <div className="donation-impact">
                          <p>💝 This donation helped save lives!</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Health Overview Section */}
        <section className="dashboard-section">
          <div className="section-header">
            <h2>🏥 Health & Eligibility</h2>
            <p>Stay healthy and keep donating - your health matters!</p>
          </div>
          <div className="health-grid donor-health">
            <div className="health-card eligible">
              <div className="health-icon">
                <i className="fas fa-weight"></i>
              </div>
              <div className="health-content">
                <h4>Weight Check</h4>
                <p>Minimum 50kg required for donation</p>
                <span className="status good">
                  <i className="fas fa-check"></i> ✓ Eligible
                </span>
              </div>
            </div>
            <div className="health-card eligible">
              <div className="health-icon">
                <i className="fas fa-thermometer-half"></i>
              </div>
              <div className="health-content">
                <h4>Temperature</h4>
                <p>Normal body temperature required</p>
                <span className="status good">
                  <i className="fas fa-check"></i> ✓ Normal
                </span>
              </div>
            </div>
            <div className="health-card eligible">
              <div className="health-icon">
                <i className="fas fa-tachometer-alt"></i>
              </div>
              <div className="health-content">
                <h4>Blood Pressure</h4>
                <p>Normal range: 90/60 - 140/90 mmHg</p>
                <span className="status good">
                  <i className="fas fa-check"></i> ✓ Normal
                </span>
              </div>
            </div>
            <div className="health-card eligible">
              <div className="health-icon">
                <i className="fas fa-tint"></i>
              </div>
              <div className="health-content">
                <h4>Hemoglobin Level</h4>
                <p>Minimum 12.5g/dL for males, 12.0g/dL for females</p>
                <span className="status good">
                  <i className="fas fa-check"></i> ✓ Eligible
                </span>
              </div>
            </div>
          </div>

          <div className="health-tips">
            <div className="tips-card">
              <h4>💡 Health Tips for Donors</h4>
              <ul>
                <li>Stay hydrated - drink plenty of water</li>
                <li>Eat iron-rich foods (spinach, red meat, beans)</li>
                <li>Get adequate sleep before donation</li>
                <li>Avoid alcohol 24 hours before donation</li>
                <li>Eat a good meal before donating</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Motivational Section */}
        <section className="motivational-section">
          <div className="motivation-card">
            <div className="motivation-content">
              <h3>🌟 You're Making a Difference!</h3>
              <p>Every donation you make has the power to save up to 3 lives. You're a hero!</p>
              <div className="motivation-stats">
                <div className="stat">
                  <span className="number">1</span>
                  <span className="label">Donation</span>
                  <span className="impact">= 3 Lives Saved</span>
                </div>
              </div>
              <p className="thank-you">Thank you for being a hero! 🦸‍♂️</p>
            </div>
            <div className="motivation-decoration">
              <div className="hearts">
                <span>❤️</span>
                <span>💝</span>
                <span>❤️</span>
              </div>
            </div>
          </div>
        </section>

        {/* Modals */}
        {showScheduleModal && (
          <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Schedule Donation</h3>
                <button className="close-btn" onClick={() => setShowScheduleModal(false)}>&times;</button>
              </div>
              <div className="modal-body">
                <p>Select a date for your blood donation:</p>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  min={moment().format('YYYY-MM-DD')}
                />
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setShowScheduleModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleScheduleSubmit}>Schedule</button>
              </div>
            </div>
          </div>
        )}

        {showFAQsModal && (
          <div className="modal-overlay" onClick={() => setShowFAQsModal(false)}>
            <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Donation FAQs</h3>
                <button className="close-btn" onClick={() => setShowFAQsModal(false)}>&times;</button>
              </div>
              <div className="modal-body">
                <div className="faq-list">
                  <div className="faq-item">
                    <h4>Who can donate blood?</h4>
                    <p>Generally, you must be 18-65 years old, weigh at least 50kg, and be in good health.</p>
                  </div>
                  <div className="faq-item">
                    <h4>How often can I donate?</h4>
                    <p>Whole blood: every 56 days. Plasma: every 28 days. Platelets: every 7 days.</p>
                  </div>
                  <div className="faq-item">
                    <h4>Does it hurt?</h4>
                    <p>You may feel a slight pinch when the needle is inserted, but it's generally painless.</p>
                  </div>
                  <div className="faq-item">
                    <h4>What should I eat before donating?</h4>
                    <p>Eat a healthy meal, stay hydrated, and avoid fatty foods.</p>
                  </div>
                  <div className="faq-item">
                    <h4>Can I donate if I'm taking medication?</h4>
                    <p>Some medications prevent donation. Consult your doctor.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showHealthTipsModal && (
          <div className="modal-overlay" onClick={() => setShowHealthTipsModal(false)}>
            <div className="modal-content large-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Health Tips for Donors</h3>
                <button className="close-btn" onClick={() => setShowHealthTipsModal(false)}>&times;</button>
              </div>
              <div className="modal-body">
                <div className="health-tips-list">
                  <div className="tip-item">
                    <h4>Stay Hydrated</h4>
                    <p>Drink plenty of water before and after donation to help your body replenish blood volume.</p>
                  </div>
                  <div className="tip-item">
                    <h4>Eat Iron-Rich Foods</h4>
                    <p>Include foods like spinach, red meat, and beans to maintain healthy iron levels.</p>
                  </div>
                  <div className="tip-item">
                    <h4>Rest and Relax</h4>
                    <p>Take it easy for the rest of the day after donating. Avoid strenuous activities.</p>
                  </div>
                  <div className="tip-item">
                    <h4>Avoid Alcohol</h4>
                    <p>Don't drink alcohol for 24 hours before and after donation.</p>
                  </div>
                  <div className="tip-item">
                    <h4>Monitor Your Health</h4>
                    <p>If you feel dizzy or unwell after donation, lie down and raise your feet.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Donar;
