import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { useNavigate } from 'react-router-dom';
import RepairRequestForm from '../components/RepairRequestForm';
import { RepairRequest } from '../types';

const RepairPage: React.FC = () => {
  const navigate = useNavigate(); 

  const handleSuccess = (request: RepairRequest) => {
    navigate(`/track/${request.id}`); 
  };

  return (
    <div className="container mx-auto py-12 px-4">
      <RepairRequestForm onSuccess={handleSuccess} />
    </div>
  );
};

export default RepairPage;