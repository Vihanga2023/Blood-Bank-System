import React,{useEffect,useState} from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from "react-router-dom";
import Spinner from '../components/shared/Spinner';
import Layout from '../components/shared/Layout/Layout';
import Modal from '../components/shared/modal/Modal';
import API from '../services/API';
import moment from 'moment';

const HomePage = () => {
  const {loading,error,user} = useSelector((state) => state.auth);
  const [data,setData] = useState([]);
    const navigate = useNavigate();

  //get function
  const getBloodRecords = async () => {
    try {
      const {data} =await API.get('/inventory/get-inventory');
      if(data?.success){
        setData(data?.inventory);
        //console.log(data);
      }
    }catch(error){
      console.log(error);
    }
  }

  // Handle approve donation
  const handleApproveDonation = async (id) => {
    try {
      const { data } = await API.put('/inventory/approve-donor-donation', {
        id
      });
      if (data?.success) {
        alert('Donation approved successfully');
        getBloodRecords(); // Refresh the list
      }
    } catch (error) {
      console.log(error);
      alert('Error approving donation');
    }
  };

  useEffect(() =>{
    getBloodRecords();
  },[]);

  useEffect(() => {
    if (user?.role === "admin") {
      navigate("/admin");
    } else if (user?.role === "donar") {
      navigate("/donar");
    } else if (user?.role === "hospital") {
      navigate("/hospital");
    }
  }, [user, navigate]);

  return (
    <Layout>
     {error && <span>{alert(error)}</span>}
      {loading ? (
        <Spinner/>
      ): (
        <>
        <div className='container'>

       
             <h4 
              className='ms-4'
              data-bs-toggle="modal" 
              data-bs-target="#staticBackdrop"
              style={{cursor:"pointer"}}
              >
              <i className='fa-solid fa-plus'style={{ color: "#771104f1" }}></i>
              Add Inventory
              </h4>

             <table className="table">
  <thead>
    <tr>
      <th scope="col">Blood Group</th>
      <th scope="col">Inventory Type</th>
      <th scope="col">Quantity</th>
      <th scope="col">Donar Email</th>
      <th scope="col">Status</th>
      <th scope="col">Time & Date</th>
      <th scope="col">Action</th>
    </tr>
  </thead>
  <tbody>
    {data?.map((record) =>(
        <tr key={record._id}>
      
        <td>{record.bloodGroup}</td>
        <td>{record.inventoryType}</td>
        <td>{record.quantity} (ML)</td>
        <td>{record.email}</td>
        <td>{record.status}</td>
        <td>{moment(record.createdAt).format('DD/MM/YYYY hh:mm A')}</td>
        <td>
          {record.inventoryType === 'in' && record.status === 'Pending' && (
            <button 
              className="btn btn-success btn-sm"
              onClick={() => handleApproveDonation(record._id)}
            >
              Approve
            </button>
          )}
        </td>
        
      </tr>
    ))}
    
   
  </tbody>
</table>

              <Modal/>
              </div>
        </>
      )}
     
    </Layout>
  );
};

export default HomePage;
