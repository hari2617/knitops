import uploadFile from "../services/uploadService.js";

const imageController = async (req, res,next) => {
  try {
    const files = req.files;

    if (!files || files.length === 0) {
      return next();
    }

    // Upload all images to Supabase
    const uploadedImages = await Promise.all(
      files.map((file) => uploadFile(file))
    );

    // console.log(uploadedImages);

    req.imageURL = uploadedImages.map(image => image.url);

    next()
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Image upload failed",
      error: error.message,
    });
  }
};

export default imageController;