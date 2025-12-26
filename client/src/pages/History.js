import React, { useEffect, useState, useCallback } from 'react';
import Layout from "components/shared/Layout/Layout";
import { useSelector } from 'react-redux';
import API from 'services/API';
import moment from 'moment';

const History = () => {
  const { user } = useSelector((state) => state.auth);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Get blood transaction history
  const getTransactionHistory = useCallback(async () => {
    try {
      // Get both incoming and outgoing transactions for the hospital
      const [inData, outData] = await Promise.all([
        API.post('/inventory/get-inventory-hospital', {
          filters: {
            inventoryType: 'out',
            hospital: user?._id,
          },
        }),
        API.post('/inventory/get-inventory-hospital', {
          filters: {
            inventoryType: 'out',
            organisation: user?._id,
          },
        })
      ]);

      const allTransactions = [
        ...(inData?.data?.success ? inData.data.inventory.map(item => ({ ...item, type: 'Received' })) : []),
        ...(outData?.data?.success ? outData.data.inventory.map(item => ({ ...item, type: 'Distributed' })) : [])
      ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      setData(allTransactions);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  useEffect(() => {
    getTransactionHistory();
  }, [getTransactionHistory]);

  return (
    <Layout>
      <div className="history-container">
        <div className="history-header">
          <h2>Blood Transaction History</h2>
          <p>Complete history of blood received and distributed by your hospital</p>
        </div>

        {loading ? (
          <div className="loading">Loading history...</div>
        ) : (
          <div className="history-table-container">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Transaction Type</th>
                  <th scope="col">Blood Group</th>
                  <th scope="col">Quantity (ML)</th>
                  <th scope="col">Donor/Patient</th>
                  <th scope="col">Date & Time</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.map((record) => (
                  <tr key={record._id}>
                    <td>
                      <span className={`transaction-badge ${record.type?.toLowerCase()}`}>
                        {record.type}
                      </span>
                    </td>
                    <td>
                      <span className={`blood-group-badge ${record.bloodGroup?.toLowerCase().replace('+', 'p').replace('-', 'n')}`}>
                        {record.bloodGroup}
                      </span>
                    </td>
                    <td>{record.quantity} ML</td>
                    <td>{record.type === 'Received' ? record.donar?.email : record.hospital?.email}</td>
                    <td>{moment(record.createdAt).format('DD/MM/YYYY hh:mm A')}</td>
                    <td>
                      <span className="status-badge completed">
                        Completed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {data?.length === 0 && (
              <div className="no-history">
                <p>No consumption history found</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default History;