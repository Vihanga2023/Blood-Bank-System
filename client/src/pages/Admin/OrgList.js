import React, { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout/Layout";
import moment from "moment";
import API from "../../services/API";
import AddOrganisationModal from "../../components/shared/modal/AddOrganisationModal";
import "../../styles/admin.css";

const OrgList = () => {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [showAddOrganisationModal, setShowAddOrganisationModal] = useState(false);

  //find organisation records
  const getOrganisations = async () => {
    try {
      const { data } = await API.get("/admin/org-list");
      if (data?.success) {
        setData(data?.orgData);
        setFilteredData(data?.orgData);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getOrganisations();
  }, []);

  // Filter data based on search term
  useEffect(() => {
    const filtered = data.filter(item =>
      item.organisationName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone?.includes(searchTerm)
    );
    setFilteredData(filtered);
  }, [searchTerm, data]);

  //DELETE FUNCTION
  const handelDelete = async (id) => {
    try {
      const answer = window.confirm("Are you sure you want to delete this organisation? This action cannot be undone.");
      if (!answer) return;
      const { data } = await API.delete(`/admin/delete-organisation/${id}`);
      alert(data?.message);
      getOrganisations(); // Refresh data instead of reloading page
    } catch (error) {
      console.log(error);
      alert("Error deleting organisation. Please try again.");
    }
  };

  const handleAddOrganisationSuccess = () => {
    getOrganisations(); // Refresh the organisation list
  };

  const handleExport = () => {
    const headers = [
      "Organisation Name",
      "Email",
      "Phone Number",
      "Address",
      "Website",
      "Registered Date",
      "Status"
    ];

    const csvData = filteredData.map(record => [
      record.organisationName || record.name || "",
      record.email || "",
      record.phone || "",
      record.address || "",
      record.website || "",
      moment(record.createdAt).format("DD/MM/YYYY"),
      record.status || "Active"
    ]);

    const csvContent = [headers, ...csvData].map(row => row.map(field => `"${field}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "organisation_list.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Layout>
      <div className="admin-container">
        <div className="page-header">
          <div className="header-content">
            <h1>Organisation Management</h1>
            <p>Manage blood bank organisations and partners</p>
          </div>
          <div className="header-stats">
            <div className="stat-badge">
              <i className="fas fa-building"></i>
              <span>{filteredData.length} Organisations</span>
            </div>
          </div>
        </div>

        <div className="filters-section">
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search organisations by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-actions">
            <button className="btn btn-primary" onClick={() => setShowAddOrganisationModal(true)}>
              <i className="fas fa-plus"></i>
              Add Organisation
            </button>
            <button className="btn btn-secondary" onClick={handleExport}>
              <i className="fas fa-download"></i>
              Export
            </button>
          </div>
        </div>

        <div className="admin-table card">
          <div className="table-header">
            <h3>All Organisations</h3>
            <div className="table-info">
              Showing {filteredData.length} of {data.length} organisations
            </div>
          </div>
          <div className="table-body">
            {filteredData?.length === 0 && (
              <div className="empty-state">
                <i className="fas fa-building"></i>
                <h4>No organisations found</h4>
                <p>{searchTerm ? "Try adjusting your search criteria" : "No organisation records available yet"}</p>
              </div>
            )}
            {filteredData?.map((record) => (
              <div className="table-row" key={record._id}>
                <div className="cell org-info">
                  <div className="org-avatar">
                    <i className="fas fa-building"></i>
                  </div>
                  <div className="org-details">
                    <strong>{record.organisationName}</strong>
                    <div className="muted small">{record.email}</div>
                  </div>
                </div>
                <div className="cell">
                  <div className="contact-info">
                    <i className="fas fa-phone"></i>
                    {record.phone}
                  </div>
                </div>
                <div className="cell">
                  <div className="date-info">
                    <i className="fas fa-calendar"></i>
                    {moment(record.createdAt).format("DD/MM/YYYY")}
                    <div className="small muted">
                      {moment(record.createdAt).format("hh:mm A")}
                    </div>
                  </div>
                </div>
                <div className="cell action-cell">
                  <div className="action-buttons">
                    <button className="btn btn-info btn-sm">
                      <i className="fas fa-eye"></i>
                      View
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handelDelete(record._id)}>
                      <i className="fas fa-trash"></i>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <AddOrganisationModal
        isOpen={showAddOrganisationModal}
        onClose={() => setShowAddOrganisationModal(false)}
        onSuccess={handleAddOrganisationSuccess}
      />
    </Layout>
  );
};export default OrgList;

