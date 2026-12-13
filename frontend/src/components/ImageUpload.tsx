import { useRef, useState } from 'react';
import { eventsApi } from '../api/events';
import toast from 'react-hot-toast';

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
}

export function ImageUpload({ value, onChange }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(value ?? null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5 MB');
      return;
    }

    // Show local preview immediately
    setPreview(URL.createObjectURL(file));

    try {
      setUploading(true);
      const url = await eventsApi.uploadImage(file);
      onChange(url);
      toast.success('Image uploaded');
    } catch (err: any) {
      setPreview(value ?? null); // revert preview on failure
      
      // Check if service is unavailable (Cloudinary not configured)
      if (err.response?.status === 503) {
        toast.error('Image upload is optional - you can create events without images');
        // Clear the preview so user can proceed without image
        setPreview(null);
        onChange('');
      } else {
        const msg =
          err.response?.data?.error?.message ||
          err.message ||
          'Image upload failed - you can still create the event without an image';
        toast.error(msg);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleRemove = () => {
    setPreview(null);
    onChange('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Event Image <span className="text-gray-400 font-normal">(optional · max 5 MB)</span>
      </label>

      {preview ? (
        <div className="relative rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
          <img
            src={preview}
            alt="Event preview"
            className="w-full h-40 object-cover"
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-all flex items-center justify-center opacity-0 hover:opacity-100">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="px-3 py-1.5 bg-white text-gray-800 rounded-lg text-xs font-semibold shadow hover:bg-gray-50"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold shadow hover:bg-red-700"
              >
                Remove
              </button>
            </div>
          </div>
          {uploading && (
            <div className="absolute inset-0 bg-white bg-opacity-70 flex items-center justify-center">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <svg className="animate-spin h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                Uploading…
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors group"
          role="button"
          aria-label="Upload event image"
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2 text-gray-500">
              <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              <span className="text-sm">Uploading to Cloudinary…</span>
            </div>
          ) : (
            <>
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">🖼️</div>
              <p className="text-sm text-gray-600 font-medium">Drop an image here or click to browse</p>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP · max 5 MB · recommended 1200×630</p>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
        aria-hidden="true"
      />
    </div>
  );
}
