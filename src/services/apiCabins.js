import supabase from "./supabase";

export async function getCabins() {
  const { data, error } = await supabase.from("Cabins").select("*");

  if (error) {
    console.error(error);
    throw new Error("Failed to get the Cabins");
  }
  return data;
}

export async function deleteCabin(id, imageFullPath) {
  const { error } = await supabase.from("Cabins").delete().eq("id", id);

  if (error) {
    console.error(error);
    throw new Error(`Failed to delete the Cabin with id :${id}`);
  }

  try {
    if (imageFullPath) {
      const uploadedPath = imageFullPath.split("/").at(-1);
      await supabase.storage.from("cabin-images").remove([uploadedPath]);
    }
  } catch (error) {
    console.error(error.message);
    throw new Error("Failed to delete the cabin image");
  }
}
export async function createCabin(cabin) {
  const isDuplicate = typeof cabin.image === "string";
  let imageFullPath, uploadedPath;
  if (!isDuplicate)
    ({ imageFullPath, uploadedPath } = await uploadImage(cabin.image));

  try {
    const { data, error } = await supabase
      .from("Cabins")
      .insert([
        {
          ...cabin,
          image: imageFullPath || cabin.image,
        },
      ])
      .select();

    if (error) {
      console.error(error);
      throw new Error(`Failed to insert the Cabin`);
    }
    return data;
  } catch (error) {
    // revert, rm the uploaded image
    if (!isDuplicate)
      await supabase.storage.from("cabin-images").remove([uploadedPath]);
  }
}

export async function updateCabin(id, cabinToEdit) {
  const isNewImage = typeof cabinToEdit.image !== "string";
  let imageFullPath, uploadedPath;
  if (isNewImage) {
    console.log("it is new image");
    ({ imageFullPath, uploadedPath } = await uploadImage(cabinToEdit.image[0]));
    console.log({ imageFullPath, uploadedPath });
  }
  try {
    const { error } = await supabase
      .from("Cabins")
      .update({
        ...cabinToEdit,
        image: isNewImage ? imageFullPath : cabinToEdit.image,
      })
      .eq("id", id)
      .select();
    if (error) {
      console.error(error);
      throw new Error("Failed to edit the cabin");
    }
  } catch (error) {
    if (isNewImage)
      await supabase.storage.from("cabin-images").remove([uploadedPath]);
  }
}

async function uploadImage(imageFile) {
  // Upload the image
  const imageName = `${crypto.randomUUID()}-${imageFile.name.replaceAll("/", "-")}`;
  const { data: uploaded, error: uploadingError } = await supabase.storage
    .from("cabin-images")
    .upload(imageName, imageFile);
  if (uploadingError) {
    throw new Error(`Failed to upload the image`);
  }
  const imageFullPath = `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/${uploaded.fullPath}`;
  return { imageFullPath, uploadedPath: uploaded.path };
}
