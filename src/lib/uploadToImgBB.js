export async function uploadToImgBB(file) {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error("NEXT_PUBLIC_IMGBB_API_KEY is missing");
  }

  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok || !data?.success) {
    throw new Error(data?.error?.message || "Failed to upload image to imgBB");
  }

  return {
    imageUrl: data.data.url,
    imageDeleteUrl: data.data.delete_url || "",
  };
}
