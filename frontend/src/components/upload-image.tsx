import { Upload, X } from 'lucide-react'
import * as React from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadItemProgress,
  FileUploadList,
  FileUploadProps,
  FileUploadTrigger,
} from '@/components/ui/file-upload'
import { urlToFile } from '@/lib/url-to-file'

interface UploadImageProps {
  value?: string[]
  onSelect?: (val: string[]) => void
  className?: string
  'aria-invalid'?: boolean
  id?: string
  name?: string
  onBlur?: (event: React.FocusEvent) => void
}

export function UploadImage({
  value = [],
  onSelect,
  'aria-invalid': ariaInvalid,
  id,
  name,
  onBlur,
}: UploadImageProps) {
  const [files, setFiles] = React.useState<File[]>([])

  React.useEffect(() => {
    // Only run if we have URLs in 'value' but our 'files' UI state is empty
    if (Array.isArray(value) && value.length > 0 && files.length === 0) {
      const hydrate = async () => {
        try {
          const filePromises = value.map(url => urlToFile(url))
          const convertedFiles = await Promise.all(filePromises)
          setFiles(convertedFiles)
        } catch (error) {
          console.error('Failed to convert existing URLs to Files:', error)
        }
      }
      hydrate()
    }
  }, [value, files.length])

  // Helper to remove an image
  const handleRemove = (fileIndex: number) => {
    // 1. Remove from local UI files state
    const newFiles = [...files]
    newFiles.splice(fileIndex, 1)
    setFiles(newFiles)

    // 2. Remove the corresponding URL from the Form state
    const newUrls = Array.isArray(value) ? [...value] : []
    newUrls.splice(fileIndex, 1)
    onSelect?.(newUrls)
  }

  const onFileValidate = React.useCallback(
    (file: File): string | null => {
      // Validate max files
      if (files.length >= 2) {
        return 'You can only upload up to 5 files'
      }

      // Validate file type (only images)
      if (!file.type.startsWith('image/')) {
        return 'Only image files are allowed'
      }

      // Validate file size (max 2MB)
      const MAX_SIZE = 2 * 1024 * 1024 // 2MB
      if (file.size > MAX_SIZE) {
        return `File size must be less than ${MAX_SIZE / (1024 * 1024)}MB`
      }

      return null
    },
    [files]
  )

  const onFileReject = React.useCallback((file: File, message: string) => {
    toast.error(message, {
      description: `"${file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}" has been rejected`,
    })
  }, [])

  const onUpload: NonNullable<FileUploadProps['onUpload']> = React.useCallback(
    async (currFiles, { onProgress, onSuccess, onError }) => {
      try {
        // Process each file individually
        const uploadPromises = currFiles.map(async file => {
          try {
            // Simulate file upload with progress
            const totalChunks = 10
            let uploadedChunks = 0

            // Simulate chunk upload with delays
            for (let i = 0; i < totalChunks; i++) {
              // Simulate network delay (100-300ms per chunk)
              // biome-ignore lint/nursery/noAwaitInLoop: <explanation>
              await new Promise(resolve => setTimeout(resolve, Math.random() * 200 + 100))

              // Update progress for this specific file
              uploadedChunks++
              const progress = (uploadedChunks / totalChunks) * 100
              onProgress(file, progress)
            }

            // Simulate server processing delay
            await new Promise(resolve => setTimeout(resolve, 500))
            onSuccess(file)
            // const currentUrls = Array.isArray(value) ? value : []
            // onSelect?.([...currentUrls, uploadedUrl])
            onSelect?.([
              'https://cdn.pixabay.com/photo/2025/11/04/07/47/winter-woods-9935921_1280.jpg',
            ]) // Replace with actual uploaded URL
          } catch (error) {
            onError(file, error instanceof Error ? error : new Error('Upload failed'))
          }
        })

        // Wait for all uploads to complete
        await Promise.all(uploadPromises)
      } catch (error) {
        // This handles any error that might occur outside the individual upload processes
        console.error('Unexpected error during upload:', error)
      }
    },
    [onSelect]
  )

  return (
    <FileUpload
      accept='image/*'
      className='w-full'
      id={id}
      maxFiles={5}
      maxSize={2 * 1024 * 1024}
      multiple
      name={name}
      onBlur={onBlur}
      onFileReject={onFileReject}
      onFileValidate={onFileValidate}
      onUpload={onUpload}
      onValueChange={setFiles}
      value={files}
    >
      <FileUploadDropzone aria-invalid={ariaInvalid} className='hover:bg-input/30'>
        <div className='flex flex-col items-center gap-1'>
          <div className='flex items-center justify-center rounded-full border border-input p-2.5'>
            <Upload className='size-6 text-muted-foreground' />
          </div>
          <p className='font-medium text-sm'>Drag & drop files here</p>
          <p className='text-muted-foreground text-xs'>
            Or click to browse (max 5 files, up to 2MB each)
          </p>
        </div>
        <FileUploadTrigger asChild>
          <Button className='mt-2 w-fit' size='sm' variant='outline'>
            Browse files
          </Button>
        </FileUploadTrigger>
      </FileUploadDropzone>
      <FileUploadList orientation='horizontal'>
        {files.map((file, index) => (
          <FileUploadItem className='p-0' key={`${file.name}-${index}`} value={file}>
            <FileUploadItemPreview className='size-20 [&>svg]:size-12'>
              <FileUploadItemProgress size={40} variant='circular' />
            </FileUploadItemPreview>
            <FileUploadItemMetadata className='sr-only' />
            <FileUploadItemDelete asChild>
              <Button
                className='-top-1 -right-1 absolute size-5 rounded-full'
                onClick={() => handleRemove(index)}
                size='icon'
                variant='secondary'
              >
                <X className='size-3' />
              </Button>
            </FileUploadItemDelete>
          </FileUploadItem>
        ))}
      </FileUploadList>
    </FileUpload>
  )
}
