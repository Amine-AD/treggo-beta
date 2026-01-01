export async function urlToFile(url: string): Promise<File> {
  const response = await fetch(url, { mode: 'cors' })
  const blob = await response.blob()

  // Extract the filename from the URL (e.g., "winter-woods-9935921_1280.jpg")
  const fileName = url.split('/').pop() || 'image.jpg'

  // Create the File object
  return new File([blob], fileName, { type: blob.type })
}
