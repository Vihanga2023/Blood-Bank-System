import React, { useState, useEffect } from "react";
import Layout from "../../components/shared/Layout/Layout";
import { useSelector } from "react-redux";
import API from "../../services/API";
import AddDonorModal from "../../components/shared/modal/AddDonorModal";
import AddHospitalModal from "../../components/shared/modal/AddHospitalModal";
import AddOrganisationModal from "../../components/shared/modal/AddOrganisationModal";
import moment from "moment";

const AdminHome = () => {
  const { user } = useSelector((state) => state.auth);
  const [showAddDonorModal, setShowAddDonorModal] = useState(false);
  const [showAddHospitalModal, setShowAddHospitalModal] = useState(false);
  const [showAddOrganisationModal, setShowAddOrganisationModal] = useState(false);
  const [counts, setCounts] = useState({
    donors: 0,
    hospitals: 0,
    organisations: 0,
    activeRequests: 0,
    inventoryTypes: 8 // Fixed number of blood groups
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState({ donors: [], hospitals: [], organisations: [] });

  // Fetch counts and recent activities
  const fetchCounts = async () => {
    try {
      const [donorsRes, hospitalsRes, orgsRes, inventoryRes] = await Promise.all([
        API.get("/admin/donar-list"),
        API.get("/admin/hospital-list"),
        API.get("/admin/org-list"),
        API.get("/inventory/get-inventory")
      ]);

      const inventory = inventoryRes.data?.inventory || [];
      const activeRequests = inventory.filter(item => 
        item.inventoryType === "out" && 
        item.status !== "Completed" && 
        item.status !== "Rejected" && 
        item.status !== "Cancelled"
      ).length || 0;

      setCounts({
        donors: donorsRes.data?.donarData?.length || 0,
        hospitals: hospitalsRes.data?.hospitalData?.length || 0,
        organisations: orgsRes.data?.orgData?.length || 0,
        activeRequests,
        inventoryTypes: 8 // Fixed
      });

      // Set recent activities from inventory
      const recent = inventory.slice(0, 5);
      setRecentActivities(recent);
    } catch (error) {
      console.log("Error fetching counts:", error);
    }
  };

  // Handle search
  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      setSearchResults({ donors: [], hospitals: [], organisations: [] });
      return;
    }
    try {
      const [donorsRes, hospitalsRes, orgsRes] = await Promise.all([
        API.get("/admin/donar-list"),
        API.get("/admin/hospital-list"),
        API.get("/admin/org-list")
      ]);

      const filterByTerm = (list, term) => (list || []).filter(item => 
        item.name?.toLowerCase().includes(term.toLowerCase()) || 
        item.email?.toLowerCase().includes(term.toLowerCase())
      );

      setSearchResults({
        donors: filterByTerm(donorsRes.data?.donarData, searchTerm),
        hospitals: filterByTerm(hospitalsRes.data?.hospitalData, searchTerm),
        organisations: filterByTerm(orgsRes.data?.orgData, searchTerm)
      });
    } catch (error) {
      console.log("Error searching:", error);
    }
  };

  useEffect(() => {
    fetchCounts();
  }, []);

  const handleAddDonorSuccess = () => {
    fetchCounts(); // Refresh counts
  };

  const handleAddHospitalSuccess = () => {
    fetchCounts(); // Refresh counts
  };

  const handleAddOrganisationSuccess = () => {
    fetchCounts(); // Refresh counts
  };

  return (
    <>
      <Layout>
      <div className="admin-container">
        <header className="admin-hero">
          <div className="hero-content">
            <div className="hero-text">
              <h1>Welcome back, <span className="user-name">{user?.name}</span></h1>
              <p className="hero-subtitle">Manage donors, hospitals and inventory from one place.</p>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <span className="stat-number">24/7</span>
                <span className="stat-label">Active</span>
              </div>
            </div>
          </div>
          <div className="hero-decoration">
            <div className="decoration-circle"></div>
            <div className="decoration-dots"></div>
          </div>
        </header>

        <section className="admin-metrics">
          <div className="metric-card donors">
            <div className="metric-icon">
              <i className="fas fa-users"></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">{counts.donors}</div>
              <div className="metric-label">Total Donors</div>
              <div className="metric-trend positive">
                <i className="fas fa-arrow-up"></i> +12% this month
              </div>
            </div>
          </div>
          <div className="metric-card hospitals">
            <div className="metric-icon">
              <i className="fas fa-hospital"></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">{counts.hospitals}</div>
              <div className="metric-label">Hospitals</div>
              <div className="metric-trend">
                <i className="fas fa-check-circle"></i> All active
              </div>
            </div>
          </div>
          <div className="metric-card requests">
            <div className="metric-icon">
              <i className="fas fa-clock"></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">{counts.activeRequests}</div>
              <div className="metric-label">Active Requests</div>
              <div className="metric-trend warning">
                <i className="fas fa-exclamation-triangle"></i> {counts.activeRequests > 0 ? `${counts.activeRequests} pending` : 'None pending'}
              </div>
            </div>
          </div>
          <div className="metric-card inventory">
            <div className="metric-icon">
              <i className="fas fa-boxes"></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">{counts.inventoryTypes}</div>
              <div className="metric-label">Inventory Types</div>
              <div className="metric-trend">
                <i className="fas fa-chart-line"></i> Well stocked
              </div>
            </div>
          </div>
        </section>

        <div className="dashboard-grid">
          <section className="search-section card">
            <h3>Search Records</h3>
            <div className="search-input-group">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
              <button className="search-btn" onClick={handleSearch}>
                <i className="fas fa-search"></i>
              </button>
            </div>
            {searchResults.donors.length > 0 || searchResults.hospitals.length > 0 || searchResults.organisations.length > 0 ? (
              <div className="search-results">
                {searchResults.donors.length > 0 && (
                  <div className="result-group">
                    <h4>Donors ({searchResults.donors.length})</h4>
                    <ul>
                      {searchResults.donors.slice(0, 5).map(d => <li key={d._id}>{d.name} - {d.email}</li>)}
                    </ul>
                  </div>
                )}
                {searchResults.hospitals.length > 0 && (
                  <div className="result-group">
                    <h4>Hospitals ({searchResults.hospitals.length})</h4>
                    <ul>
                      {searchResults.hospitals.slice(0, 5).map(h => <li key={h._id}>{h.hospitalName} - {h.email}</li>)}
                    </ul>
                  </div>
                )}
                {searchResults.organisations.length > 0 && (
                  <div className="result-group">
                    <h4>Organisations ({searchResults.organisations.length})</h4>
                    <ul>
                      {searchResults.organisations.slice(0, 5).map(o => <li key={o._id}>{o.organisationName} - {o.email}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            ) : searchTerm && (
              <p className="no-results">No records found</p>
            )}
          </section>

          <section className="quick-actions card">
            <h3>Quick Actions</h3>
            <div className="action-buttons">
              <button className="action-btn primary" onClick={() => setShowAddDonorModal(true)}>
                <i className="fas fa-plus"></i>
                Add Donor
              </button>
              <button className="action-btn secondary" onClick={() => setShowAddHospitalModal(true)}>
                <i className="fas fa-hospital"></i>
                Add Hospital
              </button>
              <button className="action-btn success" onClick={() => setShowAddOrganisationModal(true)}>
                <i className="fas fa-building"></i>
                Add Organisation
              </button>
              <button className="action-btn warning" onClick={handleSearch}>
                <i className="fas fa-search"></i>
                Search Records
              </button>
              <button className="action-btn info">
                <i className="fas fa-chart-bar"></i>
                View Analytics
              </button>
              <button className="action-btn light">
                <i className="fas fa-cog"></i>
                Settings
              </button>
            </div>
          </section>

          <section className="recent-activity card">
            <h3>Recent Activity</h3>
            <div className="activity-list">
              {recentActivities.length === 0 ? (
                <p className="no-activity">No recent activities</p>
              ) : (
                recentActivities.map((activity) => (
                  <div className="activity-item" key={activity._id}>
                    <div className={`activity-icon ${activity.inventoryType === 'in' ? 'success' : 'info'}`}>
                      <i className={`fas fa-${activity.inventoryType === 'in' ? 'plus' : 'minus'}`}></i>
                    </div>
                    <div className="activity-content">
                      <p>{activity.inventoryType === 'in' ? 'Blood donation' : 'Blood distribution'} - {activity.bloodGroup} ({activity.quantity} ML)</p>
                      <span className="activity-time">{moment(activity.createdAt).fromNow()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <section className="admin-intro card">
          <div className="intro-header">
            <h3>System Overview</h3>
            <div className="status-indicator">
              <span className="status-dot online"></span>
              All systems operational
            </div>
          </div>
          <p>
            The admin dashboard provides a comprehensive view of the blood bank management system.
            Monitor donor registrations, hospital partnerships, and blood inventory levels.
            Use the navigation menu to access detailed management tools for each category.
          </p>
          <div className="feature-highlights">
            <div className="highlight-item">
              <i className="fas fa-shield-alt"></i>
              <span>Secure data management</span>
            </div>
            <div className="highlight-item">
              <i className="fas fa-clock"></i>
              <span>Real-time updates</span>
            </div>
            <div className="highlight-item">
              <i className="fas fa-users"></i>
              <span>User-friendly interface</span>
            </div>
          </div>
        </section>
      </div>
    </Layout>

    <AddDonorModal
      isOpen={showAddDonorModal}
      onClose={() => setShowAddDonorModal(false)}
      onSuccess={handleAddDonorSuccess}
    />
    <AddHospitalModal
      isOpen={showAddHospitalModal}
      onClose={() => setShowAddHospitalModal(false)}
      onSuccess={handleAddHospitalSuccess}
    />
    <AddOrganisationModal
      isOpen={showAddOrganisationModal}
      onClose={() => setShowAddOrganisationModal(false)}
      onSuccess={handleAddOrganisationSuccess}
    />
    </>
  );
};

export default AdminHome;
