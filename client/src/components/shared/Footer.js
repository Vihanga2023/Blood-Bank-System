
import React from "react";

const Footer = ({ fixed }) => (
  <footer style={{
    width: "100%",
    textAlign: "center",
    padding: "1rem 0",
    background: "#020f1bff",
    color: "#b4aaaaff",
    position: fixed ? "fixed" : "static",
    left: fixed ? 0 : undefined,
    bottom: fixed ? 0 : undefined,
    zIndex: fixed ? 1000 : undefined
  }}>
    &copy; {new Date().getFullYear()} Blood Bank App. All rights reserved.
  </footer>
);

export default Footer;
