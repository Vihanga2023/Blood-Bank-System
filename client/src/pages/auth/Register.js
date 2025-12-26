import React from 'react';
import Form from '../../components/shared/Form/Form';
import { useSelector } from "react-redux";
import Spinner from "../../components/shared/Spinner";
import Footer from "../../components/shared/Footer";
import Header from "../../components/shared/Layout/HeaderMain";
import "../../styles/login.css";

const Register = () => {
  const { loading, error } = useSelector((state) => state.auth);
  return (
    <>
      {error && <div className="login-alert">{error}</div>}

      <Header />

      <div className="login-page with-footer-padding">
        <div className="login-card">
          <div className="login-visual">
            <img src="/assets/images/banner2.jpg" alt="register visual" />
            <div className="visual-overlay">
              <h2>Create Account</h2>
              <p>Join the community to manage donors and inventory.</p>
            </div>
          </div>

          <div className="login-form">
            {loading ? (
              <div className="spinner-wrap">
                <Spinner />
              </div>
            ) : (
              <div className="form-content">
                <h3 className="form-title">Register</h3>
                <p className="form-sub">Quick registration for donors, hospitals and organisations</p>
                <Form
                  formTitle={""}
                  submitBtn={"Register"}
                  formType={"Register"}
                />
                <div className="form-foot">
                  <p>
                    Already have an account? <a href="/login">Sign in</a>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer fixed />
    </>
  );
};

export default Register;
