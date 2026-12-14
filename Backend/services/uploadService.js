import supabase from "../config/supabase.js";
import crypto from "crypto";
import path from "path";

const uploadFile = async (file) => {
  const extension = path.extname(file.originalname);
  const fileName = `${crypto.randomUUID()}${extension}`;

  const { data, error } = await supabase.storage
    .from("references")
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  const { data: urlData } = supabase.storage
    .from("references")
    .getPublicUrl(data.path);

  return {
    path: data.path,
    url: urlData.publicUrl,
  };
};

export default uploadFile;