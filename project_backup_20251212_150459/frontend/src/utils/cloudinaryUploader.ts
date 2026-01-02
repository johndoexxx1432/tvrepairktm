import React, { useEffect, useState, useCallback, useContext, createContext } from "react";

import { addImageUrlToHistory } from '../services/imageHistoryService';
   import { getCloudinaryConfig } from '../config/cloudinary';

   export const uploadToCloudinary = async (
     file: File,
     resourceType: 'image' | 'video' | 'raw' | 'auto' = 'auto'
   ): Promise<string> => {
     try {
       const { VITE_CLOUDINARY_CLOUD_NAME: cloudName, VITE_CLOUDINARY_UPLOAD_PRESET: uploadPreset } = getCloudinaryConfig();
       
       const formData = new FormData();
       formData.append('file', file);
       formData.append('upload_preset', uploadPreset);
       
       const url = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;

       const response = await fetch(url, {
         method: 'POST',
         body: formData,
       });
       
       if (!response.ok) {
         const errorData = await response.json();
         throw new Error(errorData.error?.message || 'Cloudinary upload failed');
       }

       const data = await response.json();
       
       if (resourceType === 'image' || (resourceType === 'auto' && data.resource_type === 'image')) {
         addImageUrlToHistory(data.secure_url);
       }
       
       return data.secure_url;
     } catch (error) {
       console.error('Error uploading to Cloudinary:', error);
       throw error;
     }
   };