import React from 'react';
//import { userMenu } from './Menus/userMenu';
import { useLocation ,Link} from 'react-router-dom';
import { useSelector } from "react-redux";
import '../../../styles/Layout.css';

const Sidebar = () => {

  //GET USER STATE
  const { user } = useSelector((state) => state.auth);

    const location = useLocation();
    
  return (
    <div>
      <div className='sidebar'>
        {/* Profile Section for Donors */}
        {user?.role === "donar" && (
          <div className='profile-section'>
            <div className='profile-header'>
              <div className='profile-avatar'>
                <i className="fas fa-user-circle"></i>
              </div>
              <div className='profile-info'>
                <h4 className='profile-name'>{user?.name}</h4>
                <p className='profile-role'>Blood Donor</p>
              </div>
            </div>
            <div className='profile-details'>
              <div className='profile-item'>
                <i className="fas fa-envelope"></i>
                <span>{user?.email}</span>
              </div>
              <div className='profile-item'>
                <i className="fas fa-tint"></i>
                <span>{user?.bloodGroup || 'Not specified'}</span>
              </div>
              <div className='profile-item'>
                <i className="fas fa-phone"></i>
                <span>{user?.phone || 'Not provided'}</span>
              </div>
            </div>
          </div>
        )}

        <div className='menu'>
            
               {user?.role === "organisation" && (  
                <>
                <div className={`menu-item ${location.pathname === "/" && 'active'}`}>
                    <i className="fa-solid fa-warehouse"></i>
                     <Link to="/">Inventory</Link>
                </div>

                <div className={`menu-item ${location.pathname === "/donars" && 'active'}`}>
                    <i className="fa-solid fa-hand-holding-medical"></i>
                     <Link to="/donars">Donar</Link>
                </div>

                <div className={`menu-item ${ location.pathname === "/blood-request" && 'active'}`}>
                    <i className="fa-solid fa-hospital"></i>
                     <Link to="/blood-request">Blood Request</Link>
                </div>
                </>
               )}

               
                  {user?.role === "admin" && (
            <>
              <div
                className={`menu-item ${
                  location.pathname === "/donar-list" && "active"
                }`}
              >
                <i className="fa-solid fa-warehouse"></i>
                <Link to="/donar-list">Donar List</Link>
              </div>
              <div
                className={`menu-item ${
                  location.pathname === "/hospital-list" && "active"
                }`}
              >
                <i className="fa-solid fa-hand-holding-medical"></i>
                <Link to="/hospital-list">Hospital List</Link>
              </div>
              <div
                className={`menu-item ${
                  location.pathname === "/org-list" && "active"
                }`}
              >
                <i className="fa-solid fa-hospital"></i>
                <Link to="/org-list">Organisation List</Link>
              </div>
            </>
          )}


              {(user?.role === "donar" || user?.role === "hospital") && (
            <div 
            className={`menu-item ${
              location.pathname === "/orgnaisation" && 'active'
              }`}>
                    <i className="fa-sharp fa-solid fa-building-ngo"></i>
                     <Link to="/orgnaisation">Orgnaisation</Link>
                </div>
              )}

               {user?.role === "hospital" && (
                <>
                  <div className={`menu-item ${location.pathname === "/blood-request" && 'active'}`}>
                    <i className="fa-solid fa-hand-holding-medical"></i>
                    <Link to="/blood-request">Blood Request</Link>
                  </div>

                  <div className={`menu-item ${location.pathname === "/hospital-inventory" && 'active'}`}>
                    <i className="fa-solid fa-warehouse"></i>
                    <Link to="/hospital-inventory">Inventory</Link>
                  </div>

                  <div className={`menu-item ${location.pathname === "/history" && 'active'}`}>
                    <i className="fa-solid fa-history"></i>
                    <Link to="/history">History</Link>
                  </div>
                </>
               )}

             {user?.role === "donar" && (
            <div
              className={`menu-item ${
                location.pathname === "/donation" && "active"
              }`}
            >
              <i className="fa-sharp fa-solid fa-building-ngo"></i>
              <Link to="/donation">Donation</Link>
            </div>
          )}

             {user?.role === "donar" && (
            <div
              className={`menu-item ${
                location.pathname === "/profile" && "active"
              }`}
            >
              <i className="fa-solid fa-user"></i>
              <Link to="/profile">My Profile</Link>
            </div>
          )}
           

            {/* {userMenu.map((menu) =>{
                const isActive =location.pathname === menu.path
                return(
                <div className={`menu-item ${isActive && 'active'}`}
                key ={menu.name}
                >
                    <i className={menu.icon}></i>
                    <Link to={menu.path}>{menu.name}</Link>
                </div>
                );
            })} */}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
