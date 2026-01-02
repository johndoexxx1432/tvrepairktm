import { z } from 'zod';

   export const cloudinaryConfigSchema = z.object({
     VITE_CLOUDINARY_CLOUD_NAME: z.string().min(1, 'Cloudinary cloud name is required'),
     VITE_CLOUDINARY_UPLOAD_PRESET: z.string().min(1, 'Cloudinary upload preset is required'),
   });

   export const getCloudinaryConfig = () => {
     try {
       return cloudinaryConfigSchema.parse(import.meta.env);
     } catch (error) {
       console.error('Cloudinary configuration error:', error);
       return {
         VITE_CLOUDINARY_CLOUD_NAME: 'dco5fyk9f',
         VITE_CLOUDINARY_UPLOAD_PRESET: 'tvrepairkathmandu'
       };
     }
   };