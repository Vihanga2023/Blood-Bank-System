import React, { useState, useEffect } from 'react';
import { useSelector } from "react-redux";
import API from "../../../services/API";

const BloodRequestModal = ({ onRequestCreated }) => {
  const [organisation, setOrganisation] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [quantity, setQuantity] = useState(0);
  const [organisations, setOrganisations] = useState([]);
  const { user } = useSelector((state) => state.auth);

  // Get organizations for dropdown
  const getOrganisations = async () => {
    try {
      console.log('Fetching organizations...');
      const { data } = await API.get('/inventory/get-orgnaisation');
      console.log('Organizations API response:', data);
      if (data?.success) {
        console.log('Setting organizations:', data.organisations);
        setOrganisations(data?.organisations || []);
      } else {
        console.log('API call unsuccessful:', data);
      }
    } catch (error) {
      console.log('Error fetching organizations:', error);
    }
  };

  useEffect(() => {
    getOrganisations();
  }, []);

  // Handle modal submit
  const handleModalSubmit = async () => {
    try {
      if (!organisation || !bloodGroup || !quantity) {
        return alert("Please Provide All Fields");
      }
      const { data } = await API.post("/inventory/create-blood-request", {
        organisation,
        bloodGroup,
        quantity,
      });
      if (data?.success) {
        alert("Blood Request Created Successfully");
        // Reset form
        setOrganisation("");
        setBloodGroup("");
        setQuantity(0);
        // Close modal
        const modal = document.getElementById('bloodRequestModal');
        const bsModal = window.bootstrap.Modal.getInstance(modal);
        bsModal.hide();
        // Refresh page to show new request
        window.location.reload();
      }
    } catch (error) {
      alert(error.response?.data?.message || "Error creating request");
      console.log(error);
    }
  };

  return (
    <>
      {/* Modal */}
      <div 
        className="modal fade" 
        id="bloodRequestModal" 
        data-bs-backdrop="static" 
        data-bs-keyboard="false" 
        tabIndex={-1} 
        aria-labelledby="bloodRequestModalLabel" 
        aria-hidden="true"
      >
        <div className="modal-dialog">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="bloodRequestModalLabel">Create Blood Request</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <div className="mb-3">
                <label htmlFor="organisation" className="form-label">Select Organization</label>
                <select
                  className="form-select"
                  id="organisation"
                  value={organisation}
                  onChange={(e) => setOrganisation(e.target.value)}
                  required
                >
                  <option value="">Choose an organization</option>
                  {organisations?.length > 0 ? organisations.map((org) => (
                    <option key={org._id} value={org._id}>
                      {org.organisationName || org.name} - {org.email}
                    </option>
                  )) : (
                    <option disabled>No organizations available</option>
                  )}
                </select>
              </div>
              <div className="mb-3">
                <label htmlFor="bloodGroup" className="form-label">Blood Group</label>
                <select
                  className="form-select"
                  id="bloodGroup"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  required
                >
                  <option value="">Choose blood group</option>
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
              <div className="mb-3">
                <label htmlFor="quantity" className="form-label">Quantity (Units)</label>
                <input
                  type="number"
                  className="form-control"
                  id="quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  min="1"
                  required
                />
                <small className="form-text text-muted">1 unit = 450 ml</small>
              </div>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">Close</button>
              <button type="button" className="btn btn-primary" onClick={handleModalSubmit}>Create Request</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default BloodRequestModal;