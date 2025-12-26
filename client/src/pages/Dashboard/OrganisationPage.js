import React, { useEffect, useState, useCallback } from 'react'
import Layout from "./../../components/shared/Layout/Layout";
import { useSelector } from 'react-redux';
import API from '../../services/API';
import moment from 'moment';

const OrganisationPage = () => {
  //get current user
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  //find org records or blood requests
  const getData = useCallback(async () => {
    try {
      setLoading(true);
      if (user?.role === "donar") {
           const { data } = await API.get("/inventory/get-orgnaisation");
        //   console.log(data);
        if (data?.success) {
          setData(data?.organisations);
        }
      }
    
      if (user?.role === "hospital") {
        const { data } = await API.get(
          "/inventory/get-orgnaisation-for-hospital"
        );
        //   console.log(data);
        if (data?.success) {
          setData(data?.organisations);
        }
     }

     if (user?.role === "organisation") {
       const { data } = await API.get("/inventory/get-blood-requests-organisation");
       if (data?.success) {
         setData(data?.bloodRequests);
       }
     }
    }
     catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    getData();
  }, [getData]);

  const getDistanceBadge = (distance) => {
    switch(distance) {
      case 'Near':
        return <span className="badge bg-success">Near</span>;
      case 'Moderate':
        return <span className="badge bg-warning">Moderate Distance</span>;
      case 'Far':
        return <span className="badge bg-danger">Far</span>;
      default:
        return <span className="badge bg-secondary">Unknown</span>;
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending':
        return <span className="badge bg-warning">Pending</span>;
      case 'approved':
        return <span className="badge bg-success">Approved</span>;
      case 'rejected':
        return <span className="badge bg-danger">Rejected</span>;
      default:
        return <span className="badge bg-secondary">Unknown</span>;
    }
  };

  const handleApprove = async (id) => {
    try {
      const { data } = await API.put('/inventory/update-blood-request-status', {
        id,
        status: 'approved'
      });
      if (data?.success) {
        alert('Blood request approved successfully');
        getData(); // Refresh data
      } else {
        alert(data?.message || 'Failed to approve request');
      }
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || 'Error approving request');
    }
  };

  const handleReject = async (id) => {
    try {
      const { data } = await API.put('/inventory/update-blood-request-status', {
        id,
        status: 'rejected'
      });
      if (data?.success) {
        alert('Blood request rejected');
        getData(); // Refresh data
      } else {
        alert(data?.message || 'Failed to reject request');
      }
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || 'Error rejecting request');
    }
  };

  return (
    <Layout>
      <div className="container-fluid py-4">
        <div className="row">
          <div className="col-12">
            <div className="card shadow-lg border-0" style={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)' }}>
              <div className="card-header bg-white border-0 py-4">
                <h3 className="mb-0" style={{ color: '#2c3e50', fontWeight: '600' }}>
                  {user?.role === "donar" ? "Blood Donation Centers" : user?.role === "hospital" ? "Registered Organizations" : "Blood Requests from Hospitals"}
                </h3>
                <p className="text-muted mb-0">
                  {user?.role === "donar" ? "Find the nearest blood donation centers to donate blood" : user?.role === "hospital" ? "View all registered blood bank organizations" : "Manage blood requests from hospitals, approve or reject based on stock availability"}
                </p>
              </div>
              <div className="card-body p-4">
                {loading ? (
                  <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status">
                      <span className="visually-hidden">Loading...</span>
                    </div>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-hover">
                      <thead className="table-light">
                        <tr>
                          {user?.role === "organisation" ? (
                            <>
                              <th scope="col">Hospital Name</th>
                              <th scope="col">Blood Group</th>
                              <th scope="col">Quantity (Units)</th>
                              <th scope="col">Available Stock (ML)</th>
                              <th scope="col">Status</th>
                              <th scope="col">Request Date</th>
                              <th scope="col">Actions</th>
                            </>
                          ) : (
                            <>
                              <th scope="col">Organization Name</th>
                              <th scope="col">Email</th>
                              <th scope="col">Phone</th>
                              <th scope="col">Address</th>
                              {user?.role === "donar" && <th scope="col">Distance</th>}
                              <th scope="col">Registration Date</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {user?.role === "organisation" ? (
                          data?.map((record) => (
                            <tr key={record._id}>
                              <td>{record.hospital?.hospitalName || record.hospital?.name || 'Unknown'}</td>
                              <td>{record.bloodGroup}</td>
                              <td>{record.quantity}</td>
                              <td>{record.availableML} ML</td>
                              <td>{getStatusBadge(record.status)}</td>
                              <td>{moment(record.createdAt).format("DD/MM/YYYY hh:mm A")}</td>
                              <td>
                                {record.status === 'pending' && (
                                  <>
                                    <button 
                                      className="btn btn-success btn-sm me-2"
                                      onClick={() => handleApprove(record._id)}
                                    >
                                      Approve
                                    </button>
                                    <button 
                                      className="btn btn-danger btn-sm"
                                      onClick={() => handleReject(record._id)}
                                    >
                                      Reject
                                    </button>
                                  </>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          data?.map((record) => (
                            <tr key={record._id}>
                              <td>
                                <div className="d-flex align-items-center">
                                  <div className="avatar-circle me-3" style={{ 
                                    width: '40px', 
                                    height: '40px', 
                                    borderRadius: '50%', 
                                    background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)', 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    justifyContent: 'center',
                                    color: 'white',
                                    fontSize: '1rem',
                                    fontWeight: 'bold'
                                  }}>
                                    {record.organisationName?.charAt(0)?.toUpperCase() || 'O'}
                                  </div>
                                  <span style={{ fontWeight: '500' }}>{record.organisationName}</span>
                                </div>
                              </td>
                              <td>{record.email}</td>
                              <td>{record.phone}</td>
                              <td>{record.address}</td>
                              {user?.role === "donar" && (
                                <td>{getDistanceBadge(record.distance)}</td>
                              )}
                              <td>{moment(record.createdAt).format("DD/MM/YYYY hh:mm A")}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>

                    {data?.length === 0 && (
                      <div className="text-center py-5">
                        <div className="icon mb-3" style={{ fontSize: '4rem', color: '#ddd' }}>
                          {user?.role === "organisation" ? "🩸" : "🏥"}
                        </div>
                        <h5 className="text-muted">
                          {user?.role === "organisation" ? "No blood requests" : "No organizations found"}
                        </h5>
                        <p className="text-muted">
                          {user?.role === "organisation" ? "No hospitals have requested blood yet" : "No blood bank organizations are currently registered"}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default OrganisationPage;