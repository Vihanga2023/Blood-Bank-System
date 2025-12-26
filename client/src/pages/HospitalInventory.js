import React, { useState, useEffect } from 'react';
import Layout from 'components/shared/Layout/Layout';
import { useSelector } from 'react-redux';
import API from 'services/API';
import moment from 'moment';

const HospitalInventory = () => {
  const { user } = useSelector((state) => state.auth);
  const [inventoryData, setInventoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get hospital's inventory
  const getHospitalInventory = async () => {
    try {
      const { data } = await API.post('/inventory/get-inventory-hospital', {
        filters: {
          inventoryType: 'out',
          hospital: user?._id,
        },
      });
      if (data?.success) {
        setInventoryData(data?.inventory);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getHospitalInventory();
  }, []);

  // Calculate available blood by group
  const getAvailableBlood = (bloodGroup) => {
    return inventoryData
      .filter(item => item.bloodGroup === bloodGroup)
      .reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <Layout>
      <div className="hospital-inventory-container">
        <div className="inventory-header">
          <h2>Hospital Blood Inventory</h2>
          <p>Current blood stock available at your hospital</p>
        </div>

        {loading ? (
          <div className="loading">Loading inventory...</div>
        ) : (
          <div className="inventory-content">
            <div className="inventory-overview">
              <h3>Blood Stock Summary</h3>
              <div className="blood-groups-grid">
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                  <div key={group} className="blood-group-card">
                    <div className="blood-group">{group}</div>
                    <div className="quantity">{getAvailableBlood(group)} ML</div>
                    <div className="status">
                      {getAvailableBlood(group) > 0 ? 'In Stock' : 'Out of Stock'}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="inventory-details">
              <h3>Detailed Inventory Records</h3>
              <div className="inventory-table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Blood Group</th>
                      <th scope="col">Quantity (ML)</th>
                      <th scope="col">Donor Email</th>
                      <th scope="col">Date Received</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventoryData?.map((record) => (
                      <tr key={record._id}>
                        <td>
                          <span className={`blood-group-badge ${record.bloodGroup?.toLowerCase().replace('+', 'p').replace('-', 'n')}`}>
                            {record.bloodGroup}
                          </span>
                        </td>
                        <td>{record.quantity} ML</td>
                        <td>{record.donar?.email}</td>
                        <td>{moment(record.createdAt).format('DD/MM/YYYY hh:mm A')}</td>
                        <td>
                          <span className="status-badge available">
                            Available
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {inventoryData?.length === 0 && (
                  <div className="no-inventory">
                    <p>No blood inventory available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default HospitalInventory;