import React from 'react';
import {BiDonateBlood,BiUserCircle} from 'react-icons/bi';
import {useNavigate,useLocation,Link} from 'react-router-dom';
import {useSelector} from 'react-redux';

const Header = () => {
    const {user} =useSelector(state => state.auth);
    const navigate =useNavigate();
     const location = useLocation();

    //logout handler
    const handleLogout = () =>{
        localStorage.clear();
        navigate('/login');
        alert('Logout Successfully');
    };

return (
    <div>
        <nav className='navbar'>
            <div className='container-fluid'>
                <div className='navbar-brand h1'>
                    <BiDonateBlood color='red' /> Life Drop
                </div>
                <div className='blood-donation-info mx-3'>
                    <p style={{ fontFamily: 'Arial, sans-serif', fontStyle: 'italic' }}>
                        Donate blood, save lives! Your contribution can make a real difference for patients in need. Join our mission to support the community and help those in emergencies.
                    </p>
                </div>
            </div>
        </nav>
    </div>
)
}

export default Header
