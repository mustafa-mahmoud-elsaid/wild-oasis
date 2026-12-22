import supabase from "./supabase";

export async function signup({ email, password, fullName }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        fullName,
        avatar: "",
      },
    },
  });

  if (error) throw new Error(error.message);

  return data;
}

export async function login({ email, password }) {
  let { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw new Error(error.message);

  return data;
}
export async function getCurrentUser() {
  const { data: session } = await supabase.auth.getSession();

  if (!session) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error(error.message);

  return data?.user;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export async function updateCurrentUser({ fullName, password, avatar }) {
  let updateData = {};

  if (fullName) updateData = { data: { fullName } };
  if (password) updateData = { password };
  const { data, error } = await supabase.auth.updateUser(updateData);

  if (error) throw new Error(error.message);

  if (!avatar || avatar.size <= 0) return data;

  // UPLOAD AVATAR
  const fileName = `${data.user.id}-${crypto.randomUUID()}-avatar`;
  const { data: uploadedAvatar, error: avatarUploadError } =
    await supabase.storage.from("avatars").upload(fileName, avatar);

  if (avatarUploadError) throw new Error(avatarUploadError.message);

  const { data: updatedUser, error: updatingUserAvatarError } =
    await supabase.auth.updateUser({
      data: {
        avatar: `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/${uploadedAvatar.fullPath}`,
      },
    });

  if (updatingUserAvatarError) {
    const { error: deleteError } = await supabase.storage
      .from("avatars")
      .remove([fileName]);

    if (deleteError) {
      console.error("Failed to clean up uploaded avatar:", deleteError);
    }

    throw new Error(updatingUserAvatarError.message);
  }

  return updatedUser;
}
