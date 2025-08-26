import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { CloudUpload } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  onFileUploaded: (data: any) => void;
  onError: (error: string) => void;
  isUploading: boolean;
}

export default function FileUpload({ onFileSelect, onFileUploaded, onError, isUploading }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await apiRequest('POST', '/api/upload', formData);
      return response.json();
    },
    onSuccess: (data) => {
      onFileUploaded(data);
    },
    onError: (error) => {
      onError(error instanceof Error ? error.message : 'Upload failed');
    }
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      onFileSelect(file);
      uploadMutation.mutate(file);
    }
  }, [onFileSelect, uploadMutation]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    onError: (error) => {
      onError(error.message);
    },
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
    onDropAccepted: () => setDragActive(false),
    onDropRejected: () => setDragActive(false),
  });

  return (
    <div 
      {...getRootProps()}
      className={`bg-white rounded-xl shadow-sm border-2 border-dashed transition-colors duration-200 cursor-pointer ${
        isDragActive || dragActive
          ? 'border-blue-400 bg-blue-50' 
          : 'border-gray-300 hover:border-blue-400'
      } ${uploadMutation.isPending ? 'pointer-events-none opacity-60' : ''}`}
      data-testid="file-upload-area"
    >
      <input {...getInputProps()} data-testid="file-input" />
      <div className="p-12 text-center">
        <div className="mb-6">
          {uploadMutation.isPending ? (
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
          ) : (
            <CloudUpload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          )}
          
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {uploadMutation.isPending ? 'Uploading file...' : 'Drop your Excel file here'}
          </h3>
          
          <p className="text-gray-600 mb-4">
            {uploadMutation.isPending ? 'Please wait while we process your file' : 'or click to browse from your computer'}
          </p>
          
          {!uploadMutation.isPending && (
            <Button 
              onClick={open}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
              data-testid="button-choose-file"
            >
              Choose File
            </Button>
          )}
        </div>
        
        <div className="text-sm text-gray-500">
          Supported formats: .xlsx, .xls (Max size: 10MB)
        </div>
      </div>
    </div>
  );
}
