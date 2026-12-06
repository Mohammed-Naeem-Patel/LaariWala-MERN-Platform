export const uploadImageToCloudinary = async (file) => {
  const CLOUD_NAME = 'ewtpgcvv'; // Your Cloudinary cloud name
  const UPLOAD_PRESET = 'laariwala_preset'; // Your unsigned upload preset

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (data.secure_url) {
      return data.secure_url;
    } else {
      throw new Error(data.error?.message || 'Image upload failed');
    }
  } catch (err) {
    console.error('Cloudinary upload error:', err);
    throw err;
  }
};