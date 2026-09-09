"use client";

import Navbar from "@/src/components/navbar";
import { useNavbar } from "./Hooks";

const NavbarContainer = () => {
  const { handleLogout } = useNavbar();

  return <Navbar onLogout={handleLogout} />;
};
export default NavbarContainer;
