"use client";

import { useContext, createContext, useState, ReactNode, FC } from "react";

interface ModalContextType {
  modalOpen: boolean;
  handleOpen: () => void;
  handleClose: () => void;
  handleToggle: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const useModalOpen = (): ModalContextType => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModalOpen must be used within a ModalProvider");
  }
  return context;
};

interface ModalProviderProps {
  children: ReactNode;
}

export const ModalProvider: FC<ModalProviderProps> = ({ children }) => {
  const [modalOpen, setModalOpen] = useState(false);

  const handleOpen = () => setModalOpen(true);
  const handleClose = () => setModalOpen(false);
  const handleToggle = () => setModalOpen((prev) => !prev);

  return (
    <ModalContext.Provider
      value={{ modalOpen, handleOpen, handleClose, handleToggle }}
    >
      {children}
    </ModalContext.Provider>
  );
};
