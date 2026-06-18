import React from "react";
import styles from "./Header.module.css";
import { signOut } from "aws-amplify/auth";
import { useRouter } from "next/router";
import log from "../../utils/logger";

/**
 * @description Header component displays the logo, title, and logout button.
 *
 * @remarks - The logo of NirDhawani Technology is displayed on the left,
 * the title is centered, and a logout button is on the right.
 *
 * @returns - A JSX element containing the header section.
 */

const ndtlogo = "https://frontend-srn.s3.ap-south-1.amazonaws.com/assets/ndtlogo.png";

const Header: React.FC = () => {
  const router = useRouter();

  // Logout function
  const handleLogout = async () => {
    try {
      await signOut();
      router.push("/"); // Redirect to login page
    } catch (error) {
      log.error("Error signing out: ", error);
    }
  };

  return (
    <div className={styles["header-container"]}>
      <img className={styles["header-logo"]} src={ndtlogo} alt="logo" />
      <h3 className={styles["header-name"]}>Shipping Radiated Noise Mapping</h3>
      <button className={styles["logout-button"]} onClick={handleLogout}>
        Logout
      </button>
    </div>
  );
};

export default Header;
