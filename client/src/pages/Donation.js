import moment from 'moment';
import React, { useEffect, useState } from 'react'
import Layout from '../components/shared/Layout/Layout';
import API from '../services/API';
import { useSelector } from 'react-redux';
import "../styles/admin.css";

const Donation = () => {
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState([]);
  // Fetch donations for current user
  useEffect(() => {
    const getDonars = async () => {
      try {
        const { data } = await API.post("/inventory/get-inventory-hospital", {
          filters: {
            inventoryType: "in",
            donar: user?._id,
          },
        });
        if (data?.success) {
          setData(data?.inventory);
        }
      } catch (error) {
        console.log(error);
      }
    };

    getDonars();
  }, [user?._id]);

  return (
    <Layout>
      <div className="admin-table card">
        <div className="table-header">
          <h3>My Donations</h3>
        </div>
        <div className="table-body">
          {data?.length === 0 && <p className="empty">No donation records found.</p>}
          {data?.map((record) => (
            <div className="table-row" key={record._id}>
              <div className="cell">{record.bloodGroup}</div>
              <div className="cell">{record.inventoryType}</div>
              <div className="cell">{record.quantity} ML</div>
              <div className="cell muted small">{record.email}</div>
              <div className="cell">{moment(record.createdAt).format("DD/MM/YYYY hh:mm A")}</div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default Donation
