import React, { useEffect, useState } from "react";
import Layout from "./../../components/shared/Layout/Layout";
import moment from "moment";
import API from "../../services/API";
import AddDonorModal from "../../components/shared/modal/AddDonorModal";
import "../../styles/admin.css";

const DonarList = () => {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [showAddDonorModal, setShowAddDonorModal] = useState(false);

  //find donar records
  const getDonars = async () => {
    try {
      const { data } = await API.get("/admin/donar-list");
      if (data?.success) {
        setData(data?.donarData);
        setFilteredData(data?.donarData);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getDonars();
  }, []);

  // Filter data based on search term
  useEffect(() => {
    const filtered = data.filter(item =>
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone?.includes(searchTerm)
    );
    setFilteredData(filtered);
  }, [searchTerm, data]);

  const handleAddDonorSuccess = () => {
    getDonars(); // Refresh the donor list
  };

  const handleExport = () => {
    const headers = [
      "Donor Name",
      "Email",
      "Phone Number",
      "Blood Group",
      "NIC / ID",
      "Gender",
      "Age / DOB",
      "Address / City",
      "Last Donation Date",
      "Registered Date",
      "Status"
    ];

    const csvData = filteredData.map(record => [
      record.name || "",
      record.email || "",
      record.phone || "",
      record.bloodGroup || "Not Available",
      record.nic || "Not Available",
      record.gender || "Not Available",
      record.dob ? moment(record.dob).format("DD/MM/YYYY") : (record.age ? record.age : "Not Available"),
      record.address || "",
      record.lastDonationDate ? moment(record.lastDonationDate).format("DD/MM/YYYY") : "Not Available",
      moment(record.createdAt).format("DD/MM/YYYY"),
      record.status || "Active"
    ]);

    const csvContent = [headers, ...csvData].map(row => row.map(field => `"${field}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "donor_list.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  //DELETE FUNCTION
  const handelDelete = async (id) => {
    try {
      const answer = window.confirm("Are you sure you want to delete this donor? This action cannot be undone.");
      if (!answer) return;
      const { data } = await API.delete(`/admin/delete-donar/${id}`);
      alert(data?.message);
      getDonars(); // Refresh data instead of reloading page
    } catch (error) {
      console.log(error);
      alert("Error deleting donor. Please try again.");
    }
  };

  return (
    <Layout>
      <div className="admin-container">
        <div className="page-header">
          <div className="header-content">
            <h1>Donor Management</h1>
            <p>Manage and monitor all registered blood donors</p>
          </div>
          <div className="header-stats">
            <div className="stat-badge">
              <i className="fas fa-users"></i>
              <span>{filteredData.length} Donors</span>
            </div>
          </div>
        </div>

        <div className="filters-section">
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search donors by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-actions">
            <button className="btn btn-primary" onClick={() => setShowAddDonorModal(true)}>
              <i className="fas fa-plus"></i>
              Add Donor
            </button>
            <button className="btn btn-secondary" onClick={handleExport}>
              <i className="fas fa-download"></i>
              Export
            </button>
          </div>
        </div>

        <div className="admin-table card">
          <div className="table-header">
            <h3>All Donors</h3>
            <div className="table-info">
              Showing {filteredData.length} of {data.length} donors
            </div>
          </div>
          <div className="table-body">
            {filteredData?.length === 0 && (
              <div className="empty-state">
                <i className="fas fa-users"></i>
                <h4>No donors found</h4>
                <p>{searchTerm ? "Try adjusting your search criteria" : "No donor records available yet"}</p>
              </div>
            )}
            {filteredData?.map((record) => (
              <div className="table-row" key={record._id}>
                <div className="cell donor-info">
                  <div className="donor-avatar">
                    <i className="fas fa-user"></i>
                  </div>
                  <div className="donor-details">
                    <strong>{record.name || record.organisationName + " (ORG)"}</strong>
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

      <AddDonorModal
        isOpen={showAddDonorModal}
        onClose={() => setShowAddDonorModal(false)}
        onSuccess={handleAddDonorSuccess}
      />
    </Layout>
  );
};

export default DonarList;
