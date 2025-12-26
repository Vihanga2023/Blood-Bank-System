import React from "react";
import Form from "../../components/shared/Form/Form";
import { useSelector } from "react-redux";
import Spinner from "./../../components/shared/Spinner";
import Footer from "../../components/shared/Footer";
import Header from "../../components/shared/Layout/HeaderMain";
import "../../styles/login.css";

const Login = () => {
  const { loading, error } = useSelector((state) => state.auth);

  return (
    <>
      {/* Display any auth error non-blocking and user-friendly */}
      {error && <div className="login-alert">{error}</div>}

      {/* Site header */}
      <Header />

      <div className="login-page with-footer-padding">
        <div className="login-card">
          <div className="login-visual">
            <img src="/assets/images/banner1.jpg" alt="login visual" />
            <div className="visual-overlay">
              <h2>Welcome Back</h2>
              <p>Access donors, hospitals and inventory securely.</p>
            </div>
          </div>

          <div className="login-form">
            {loading ? (
              <div className="spinner-wrap">
                <Spinner />
              </div>
            ) : (
              <div className="form-content">
                <h3 className="form-title">Sign in to Blood Bank</h3>
                <p className="form-sub">Fast, secure access for admins and users</p>
                <Form formTitle={""} submitBtn={"Login"} formType={"login"} />
                <div className="form-foot">
                  <p>
                    Don't have an account? <a href="/register">Create one</a>
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer placed outside the centered card so it spans full width */}
      <Footer fixed />
    </>
  );
};

export default Login;
