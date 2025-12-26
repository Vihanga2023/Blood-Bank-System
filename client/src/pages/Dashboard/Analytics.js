import React, { useState, useEffect } from "react";
import Header from '../../components/shared/Layout/Header'
import API from "./../../services/API";
import moment from "moment";
import "../../styles/admin.css";

const Analytics = () => {
  const [data, setData] = useState([]);
  const [inventoryData, setInventoryData] = useState([]);
  const [totalStock, setTotalStock] = useState(0);
  const colors = [
    "#884A39",
    "#C38154",
    "#FFC26F",
    "#4F709C",
    "#4942E4",
    "#0079FF",
    "#FF0060",
    "#22A699",
  ];
  //GET BLOOD GROUP DATA
  const getBloodGroupData = async () => {
    try {
      const { data } = await API.get("/analytics/bloodGroups-data");
      if (data?.success) {
        setData(data?.bloodGroupData);
        const total = data.bloodGroupData.reduce((sum, record) => sum + (record.availabeBlood || 0), 0);
        setTotalStock(total);
        // console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

//get function
  const getBloodRecords = async () => {
    try {
      const { data } = await API.get("/inventory/get-recent-inventory");
      if (data?.success) {
        setInventoryData(data?.inventory);
        console.log(data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getBloodRecords();
  }, []);

  useEffect(() => {
    getBloodGroupData();
  }, []);

  // Refresh on window focus
  useEffect(() => {
    const handleFocus = () => {
      getBloodGroupData();
    };
    window.addEventListener('focus', handleFocus);
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  return (
      <>
      <Header />
      <div className="admin-container">
        <div className="refresh-button" style={{textAlign: 'right', marginBottom: '10px'}}>
          <button className="btn btn-primary" onClick={getBloodGroupData}>Refresh Data</button>
        </div>
        <section className="admin-metrics">
          <div className="metric-card total-stock" style={{background: 'linear-gradient(135deg, #28a745 0%, #20c997 100%)'}}>
            <div className="metric-value">{totalStock} ML</div>
            <div className="metric-label">Total Blood Stock</div>
          </div>
          {data?.map((record, i) => {
            const color = colors[i % colors.length];
            return (
              <div className="metric-card analytics-card" key={i} style={{background: `linear-gradient(135deg, ${color}22 0%, ${color}44 100%)`}}>
                <div className="metric-value">{record.bloodGroup}</div>
                <div className="metric-label">Total Available: <strong>{record.availabeBlood} ML</strong></div>
                <div className="muted small">In: {record.totalIn} ML • Out: {record.totalOut} ML</div>
              </div>
            );
          })}
        </section>

        <div className="admin-table card">
          <div className="table-header">
            <h3>Recent Blood Transactions</h3>
          </div>
          <div className="table-body">
            {inventoryData?.length === 0 && <p className="empty">No recent transactions</p>}
            {inventoryData?.map((record) => (
              <div className="table-row" key={record._id}>
                <div className="cell"><strong>{record.bloodGroup}</strong></div>
                <div className="cell muted small">{record.inventoryType}</div>
                <div className="cell">{record.quantity} ML</div>
                <div className="cell muted small">{record.email}</div>
                <div className="cell">{moment(record.createdAt).format("DD/MM/YYYY hh:mm A")}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default Analytics
