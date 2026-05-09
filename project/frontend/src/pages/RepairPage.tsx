import React from "react";
import { useNavigate } from "react-router-dom";
import RepairRequestForm from "../components/RepairRequestForm";
import { RepairRequest } from "../types";

const RepairPage: React.FC = () => {
  const navigate = useNavigate(); 

  const handleSuccess = (request: RepairRequest) => {
    navigate(`/track/${request.id}`); 
  };

  return (
    <main className="min-h-screen w-full">
      <RepairRequestForm onSuccess={handleSuccess} />
    </main>
  );
};

export default RepairPage;
