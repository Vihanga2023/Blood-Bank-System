import React, { useEffect, useState } from 'react';
import Layout from 'components/shared/Layout/Layout';
import API from 'services/API';
import moment from 'moment';
import { useSelector } from 'react-redux';

const Donars = () => {
  const { user } = useSelector((state) => state.auth);
  const [donars, setDonars] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donorStats, setDonorStats] = useState({
    livesSaved: 0,
    lastDonation: null,
    healthStatus: 'Good',
    nextDonation: null
  });

  // Get donors data (for organisations)
  const getDonars = async () => {
    try {
      const { data } = await API.get('/inventory/get-donars');
      if (data?.success) {
        setDonars(data?.donars);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  // Get donor's donation history
  const getDonations = async () => {
    try {
      const { data } = await API.get('/inventory/get-inventory');
      if (data?.success) {
        const inventory = data?.inventory || [];
        setDonations(inventory);

        // Calculate stats
        const completedDonations = inventory.filter(d => d.status === 'Completed' && d.inventoryType === 'in');
        const livesSaved = completedDonations.reduce((sum, d) => sum + Math.floor(d.quantity / 450), 0); // Assuming 450ml saves 1 life
        const lastDonation = completedDonations.length > 0 ? completedDonations[0].createdAt : null;
        const nextDonation = lastDonation ? moment(lastDonation).add(56, 'days') : null; // 8 weeks

        setDonorStats({
          livesSaved,
          lastDonation,
          healthStatus: 'Good', // Placeholder
          nextDonation
        });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'donar') {
      getDonations();
    } else {
      getDonars();
    }
  }, [user]);

  if (user?.role === 'donar') {
    return (
      <Layout>
        <div className="container-fluid py-4" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', minHeight: '100vh' }}>
          {/* Profile Information */}
          <div className="row mb-4">
            <div className="col-12">
              <div className="card shadow-lg border-0" style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)' }}>
                <div className="card-body p-4">
                  <div className="d-flex align-items-center">
                    <div className="avatar-circle me-4" style={{ 
                      width: '80px', 
                      height: '80px', 
                      borderRadius: '50%', 
                      background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      color: 'white',
                      fontSize: '2rem',
                      fontWeight: 'bold'
                    }}>
                      {user?.name?.charAt(0)?.toUpperCase() || 'D'}
                    </div>
                    <div>
                      <h2 className="mb-1" style={{ color: '#2c3e50' }}>{user?.name}</h2>
                      <p className="mb-2 text-muted">Blood Donor • {user?.bloodGroup || 'Not specified'}</p>
                      <div className="d-flex gap-3 mb-3">
                        <span className="badge bg-success">Active Donor</span>
                        <span className="badge bg-info">Lives Saved: {donorStats.livesSaved}</span>
                      </div>
                      <div className="row g-2">
                        <div className="col-6">
                          <small className="text-muted">Last Donation</small>
                          <p className="mb-0">{donorStats.lastDonation ? moment(donorStats.lastDonation).format('MMM DD, YYYY') : 'None'}</p>
                        </div>
                        <div className="col-6">
                          <small className="text-muted">Next Eligible</small>
                          <p className="mb-0">{donorStats.nextDonation ? moment(donorStats.nextDonation).format('MMM DD, YYYY') : 'Now'}</p>
                        </div>
                        <div className="col-6">
                          <small className="text-muted">Health Status</small>
                          <p className="mb-0">{donorStats.healthStatus}</p>
                        </div>
                        <div className="col-6">
                          <small className="text-muted">Total Donations</small>
                          <p className="mb-0">{donations.length}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="row mb-4">
            <div className="col-12">
              <h3 className="mb-3" style={{ color: 'white', fontWeight: '600' }}>Quick Actions</h3>
              <div className="row g-3">
                <div className="col-md-4">
                  <div className="card h-100 shadow-lg border-0 action-card" style={{ 
                    background: 'rgba(255,255,255,0.95)', 
                    backdropFilter: 'blur(10px)',
                    transition: 'transform 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div className="card-body text-center p-4">
                      <div className="icon mb-3" style={{ fontSize: '3rem', color: '#FF6B6B' }}>🩸</div>
                      <h5 className="card-title">Schedule Donation</h5>
                      <p className="card-text text-muted">Book your next blood donation appointment</p>
                      <button className="btn btn-danger" onClick={() => alert('Schedule donation feature coming soon!')}>Schedule Now</button>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card h-100 shadow-lg border-0 action-card" style={{ 
                    background: 'rgba(255,255,255,0.95)', 
                    backdropFilter: 'blur(10px)',
                    transition: 'transform 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div className="card-body text-center p-4">
                      <div className="icon mb-3" style={{ fontSize: '3rem', color: '#4ECDC4' }}>📊</div>
                      <h5 className="card-title">View History</h5>
                      <p className="card-text text-muted">Check your donation history and impact</p>
                      <button className="btn btn-info" onClick={() => window.location.href = '/donation'}>View History</button>
                    </div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="card h-100 shadow-lg border-0 action-card" style={{ 
                    background: 'rgba(255,255,255,0.95)', 
                    backdropFilter: 'blur(10px)',
                    transition: 'transform 0.3s ease',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    <div className="card-body text-center p-4">
                      <div className="icon mb-3" style={{ fontSize: '3rem', color: '#45B7D1' }}>🏥</div>
                      <h5 className="card-title">Find Centers</h5>
                      <p className="card-text text-muted">Locate nearby blood donation centers</p>
                      <button className="btn btn-primary" onClick={() => window.location.href = '/orgnaisation'}>Find Centers</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Your Donation Journey */}
          <div className="row">
            <div className="col-12">
              <div className="card shadow-lg border-0" style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)' }}>
                <div className="card-header bg-white border-0 py-4">
                  <h3 className="mb-0" style={{ color: '#2c3e50', fontWeight: '600' }}>Your Donation Journey</h3>
                  <p className="text-muted mb-0">Track your life-saving contributions</p>
                </div>
                <div className="card-body p-4">
                  {loading ? (
                    <div className="text-center py-5">
                      <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading...</span>
                      </div>
                    </div>
                  ) : donations.length === 0 ? (
                    <div className="text-center py-5">
                      <div className="icon mb-3" style={{ fontSize: '4rem', color: '#ddd' }}>🩸</div>
                      <h5 className="text-muted">No donations yet</h5>
                      <p className="text-muted">Your first donation will appear here</p>
                    </div>
                  ) : (
                    <div className="timeline">
                      {donations.map((donation, index) => (
                        <div key={donation._id} className="timeline-item mb-4">
                          <div className="timeline-marker" style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            background: donation.status === 'Completed' ? '#28a745' : '#ffc107',
                            border: '4px solid white',
                            boxShadow: '0 0 0 3px #e9ecef',
                            position: 'absolute',
                            left: '10px',
                            top: '10px',
                            zIndex: 1
                          }}></div>
                          <div className="timeline-content card border-0 shadow-sm" style={{ marginLeft: '40px', background: 'rgba(248,249,250,0.8)' }}>
                            <div className="card-body p-3">
                              <div className="d-flex justify-content-between align-items-start">
                                <div>
                                  <h6 className="mb-1" style={{ color: '#2c3e50' }}>
                                    {donation.bloodGroup} • {donation.quantity} ML
                                  </h6>
                                  <p className="mb-2 text-muted small">
                                    {donation.organisation?.organisationName || 'Organization'} • {moment(donation.createdAt).format('MMM DD, YYYY')}
                                  </p>
                                </div>
                                <span className={`badge ${donation.status === 'Completed' ? 'bg-success' : 'bg-warning'}`}>
                                  {donation.status}
                                </span>
                              </div>
                              <div className="progress mt-2" style={{ height: '6px' }}>
                                <div 
                                  className="progress-bar" 
                                  style={{ 
                                    width: donation.status === 'Completed' ? '100%' : '50%',
                                    background: donation.status === 'Completed' ? '#28a745' : '#ffc107'
                                  }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Original donor list for organisations
  return (
    <Layout>
      <div className="donars-container">
        <div className="donars-header">
          <h2>Available Donors</h2>
          <p>View all registered blood donors and their information</p>
        </div>

        {loading ? (
          <div className="loading">Loading donors...</div>
        ) : (
          <div className="donars-table-container">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Blood Group</th>
                  <th scope="col">Address</th>
                  <th scope="col">Last Donation</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {donars?.map((donar) => (
                  <tr key={donar._id}>
                    <td>{donar.name}</td>
                    <td>{donar.email}</td>
                    <td>{donar.phone || 'Not provided'}</td>
                    <td>
                      <span className={`blood-group-badge ${donar.bloodGroup?.toLowerCase().replace('+', 'p').replace('-', 'n')}`}>
                        {donar.bloodGroup || 'Not specified'}
                      </span>
                    </td>
                    <td>{donar.address || 'Not provided'}</td>
                    <td>
                      {donar.lastDonationDate ?
                        moment(donar.lastDonationDate).format('DD/MM/YYYY') :
                        'Never'
                      }
                    </td>
                    <td>
                      <span className={`status-badge ${donar.status?.toLowerCase()}`}>
                        {donar.status || 'Active'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {donars?.length === 0 && (
              <div className="no-donars">
                <p>No donors found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Donars;