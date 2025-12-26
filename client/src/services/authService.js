import { userLogin, userRegister } from '../redux/features/auth/authActions';
import store from '../redux/store';

export const handleLogin = (e,email,password,role) => {
    e.preventDefault();
    try{
        if(!role || !email || !password)
        {
            return alert("Please Provide All Feilds");
        }
       store.dispatch(userLogin({ email,password,role }));
    }catch(error)
    {
        console.log(error);
    }
};

export const handleRegister = (
    e,
    name,
    role,
    email,
    password,
    phone,
    organisationName,
    address,
    hospitalName,
    website,
    bloodGroup,
    nic,
    gender,
    age,
    dob,
    lastDonationDate,
    status
) =>{
        e.preventDefault();
        console.log("Register handler called");  // <-- add this line
        try{
            store.dispatch(
                userRegister(
             {
                name,
                role,
                email,
                password,
                phone,
                organisationName,
                address,
                hospitalName,
                website,
                bloodGroup,
                nic,
                gender,
                age,
                dob,
                lastDonationDate,
                status,
            })
        );
        }catch(error)
        {
            console.log(error);
        }
    };