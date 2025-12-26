import React, { useState, useEffect } from 'react';
import Layout from 'components/shared/Layout/Layout';
import { useSelector } from 'react-redux';
import API from 'services/API';
import moment from 'moment';
import Modal from 'components/shared/modal/BloodRequestModal';

const BloodRequest = () => {
  const { user } = useSelector((state) => state.auth);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get blood requests
  const getBloodRequests = async () => {
    try {
      let endpoint = '/inventory/get-blood-requests-hospital';
      if (user?.role === 'organisation') {
        endpoint = '/inventory/get-blood-requests-organisation';
      }
      const { data } = await API.get(endpoint);
      if (data?.success) {
        setRequests(data?.bloodRequests || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getBloodRequests();
  }, []);

  // Handle status update for organizations
  const handleStatusUpdate = async (id, status) => {
    try {
      const { data } = await API.put('/inventory/update-blood-request-status', {
        id,
        status
      });
      if (data?.success) {
        // Refresh the requests
        getBloodRequests();
        alert(`Request ${status} successfully`);
      }
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || 'Error updating request status');
    }
  };

  return (
    <>
      <Layout>
        <div className="blood-request-container">
          <div className="request-header">
            <h2>{user?.role === 'organisation' ? 'Hospital Blood Requests' : 'My Blood Requests'}</h2>
            <p>{user?.role === 'organisation' ? 'Hospitals that have requested blood from your organization' : 'Blood requests you have made to organizations'}</p>
            {user?.role === 'hospital' && (
              <button 
                className="btn btn-primary mt-3"
                data-bs-toggle="modal" 
                data-bs-target="#bloodRequestModal"
              >
                Create Blood Request
              </button>
            )}
          </div>

          {loading ? (
            <div className="loading">Loading requests...</div>
          ) : (
            <div className="requests-table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">{user?.role === 'organisation' ? 'Hospital Name' : 'Organization Name'}</th>
                    <th scope="col">Blood Group</th>
                    <th scope="col">Quantity</th>
                    <th scope="col">Status</th>
                    <th scope="col">Date</th>
                    {user?.role === 'organisation' && <th scope="col">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {requests?.map((request) => (
                    <tr key={request._id}>
                      <td>{user?.role === 'organisation' ? (request.hospital?.hospitalName || request.hospital?.name) : (request.organisation?.organisationName || request.organisation?.name)}</td>
                      <td>{request.bloodGroup}</td>
                      <td>{request.quantity} Units</td>
                      <td>
                        <span className={`status-badge ${request.status?.toLowerCase()}`}>
                          {request.status}
                        </span>
                      </td>
                      <td>{moment(request.createdAt).format('DD/MM/YYYY hh:mm A')}</td>
                      {user?.role === 'organisation' && request.status === 'pending' && (
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn btn-sm btn-success"
                              onClick={() => handleStatusUpdate(request._id, 'approved')}
                            >
                              Approve
                            </button>
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => handleStatusUpdate(request._id, 'rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>

              {requests?.length === 0 && (
                <div className="no-requests">
                  <p>No blood requests found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </Layout>
      <Modal onRequestCreated={getBloodRequests} />
    </>
  );
};

export default BloodRequest;