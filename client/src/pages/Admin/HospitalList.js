import React, { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout/Layout";
import moment from "moment";
import API from "../../services/API";
import AddHospitalModal from "../../components/shared/modal/AddHospitalModal";
import "../../styles/admin.css";

const HospitalList = () => {
  const [data, setData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredData, setFilteredData] = useState([]);
  const [showAddHospitalModal, setShowAddHospitalModal] = useState(false);

  //find hospital records
  const getHospitals = async () => {
    try {
      const { data } = await API.get("/admin/hospital-list");
      if (data?.success) {
        setData(data?.hospitalData);
        setFilteredData(data?.hospitalData);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getHospitals();
  }, []);

  // Filter data based on search term
  useEffect(() => {
    const filtered = data.filter(item =>
      item.hospitalName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.phone?.includes(searchTerm)
    );
    setFilteredData(filtered);
  }, [searchTerm, data]);

  //DELETE FUNCTION
  const handelDelete = async (id) => {
    try {
      const answer = window.confirm("Are you sure you want to delete this hospital? This action cannot be undone.");
      if (!answer) return;
      const { data } = await API.delete(`/admin/delete-hospital/${id}`);
      alert(data?.message);
      getHospitals(); // Refresh data instead of reloading page
    } catch (error) {
      console.log(error);
      alert("Error deleting hospital. Please try again.");
    }
  };

  const handleAddHospitalSuccess = () => {
    getHospitals(); // Refresh the hospital list
  };

  const handleExport = () => {
    const headers = [
      "Hospital Name",
      "Email",
      "Phone Number",
      "Address",
      "Website",
      "Registered Date",
      "Status"
    ];

    const csvData = filteredData.map(record => [
      record.hospitalName || record.name || "",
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
    link.setAttribute("download", "hospital_list.csv");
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
            <h1>Hospital Management</h1>
            <p>Manage partnered hospitals and healthcare facilities</p>
          </div>
          <div className="header-stats">
            <div className="stat-badge">
              <i className="fas fa-hospital"></i>
              <span>{filteredData.length} Hospitals</span>
            </div>
          </div>
        </div>

        <div className="filters-section">
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search hospitals by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-actions">
            <button className="btn btn-primary" onClick={() => setShowAddHospitalModal(true)}>
              <i className="fas fa-plus"></i>
              Add Hospital
            </button>
            <button className="btn btn-secondary" onClick={handleExport}>
              <i className="fas fa-download"></i>
              Export
            </button>
          </div>
        </div>

        <div className="admin-table card">
          <div className="table-header">
            <h3>All Hospitals</h3>
            <div className="table-info">
              Showing {filteredData.length} of {data.length} hospitals
            </div>
          </div>
          <div className="table-body">
            {filteredData?.length === 0 && (
              <div className="empty-state">
                <i className="fas fa-hospital"></i>
                <h4>No hospitals found</h4>
                <p>{searchTerm ? "Try adjusting your search criteria" : "No hospital records available yet"}</p>
              </div>
            )}
            {filteredData?.map((record) => (
              <div className="table-row" key={record._id}>
                <div className="cell hospital-info">
                  <div className="hospital-avatar">
                    <i className="fas fa-hospital"></i>
                  </div>
                  <div className="hospital-details">
                    <strong>{record.hospitalName}</strong>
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
      <AddHospitalModal
        isOpen={showAddHospitalModal}
        onClose={() => setShowAddHospitalModal(false)}
        onSuccess={handleAddHospitalSuccess}
      />
    </Layout>
  );
};export default HospitalList;
