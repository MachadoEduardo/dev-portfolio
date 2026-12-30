"use client";

import { useCallback, useState } from "react";
import Navbar from "@/src/components/Navigation/Navbar";
import Sidebar from "@/src/components/Navigation/Sidebar"; 

export default function Header() {
  const [open, setOpen] = useState(false);
  const closeMenu = useCallback(() => setOpen(false), []);

  return (
    <header>
      <Navbar open={open} onOpen={() => setOpen(true)} />
      <Sidebar open={open} onClose={closeMenu} />
    </header>
  );
}