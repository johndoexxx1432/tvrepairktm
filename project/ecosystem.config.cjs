module.exports = {
  apps: [
    {
      name: "rucg-backend",
      cwd: process.env.BACKEND_CWD || "/var/www/rucg.xyz/project/backend",
      script: "dist/server.js",
      instances: 1,
      exec_mode: "fork",
      watch: false,
      env: {
        NODE_ENV: "production",
        PORT: 3000,

        DATABASE_URL: process.env.DATABASE_URL,
        JWT_SECRET: process.env.JWT_SECRET,

        FRONTEND_URL: process.env.FRONTEND_URL || "https://www.rucg.xyz,https://rucg.xyz",

        SMTP_HOST: process.env.SMTP_HOST,
        SMTP_PORT: process.env.SMTP_PORT,
        SMTP_USER: process.env.SMTP_USER,
        SMTP_PASS: process.env.SMTP_PASS,
        EMAIL_FROM: process.env.EMAIL_FROM,

        CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
        CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
        CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
        CLOUDINARY_UPLOAD_PRESET: process.env.CLOUDINARY_UPLOAD_PRESET,

        GEMINI_API_KEY: process.env.GEMINI_API_KEY,
        VITE_API_KEY: process.env.VITE_API_KEY,
        VITE_GEMINI_API_KEY: process.env.VITE_GEMINI_API_KEY,

        NODE_OPTIONS: "--experimental-specifier-resolution=node"
      }
    }
  ]
};
