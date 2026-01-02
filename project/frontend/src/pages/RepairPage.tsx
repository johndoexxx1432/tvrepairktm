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
    <div className="container mx-auto px-4 pt-4 sm:pt-6 pb-10">
      <RepairRequestForm onSuccess={handleSuccess} />
    </div>
  );
};

export default RepairPage;
