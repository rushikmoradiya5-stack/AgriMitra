import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const uploadOnCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) {
      return null;
    }

    // Check if Cloudinary is configured
    if (!process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_CLOUD_NAME) {
      console.warn("Cloudinary not configured. Storing image locally in public/temp.");
      const filename = path.basename(localFilePath);
      const tempDir = path.join("public", "temp");
      const publicTempPath = path.join(tempDir, filename);
      
      // Make sure public/temp exists
      if (!fs.existsSync(tempDir)){
          fs.mkdirSync(tempDir, { recursive: true });
      }

      // Copy file to public/temp
      fs.copyFileSync(localFilePath, publicTempPath);
      // Delete original temp file
      fs.unlinkSync(localFilePath);
      
      // Return a simulated response with local URLs
      return {
        secure_url: `/temp/${filename}`,
        url: `/temp/${filename}`
      };
    }

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    });
    fs.unlinkSync(localFilePath);
    return response;
  } catch (error) {
    console.error("Image upload/copy error:", error);
    if (localFilePath && fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    return null;
  }
};

export { uploadOnCloudinary };
