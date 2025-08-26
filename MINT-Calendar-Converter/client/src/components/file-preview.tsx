import { useState } from "react";
import { FileSpreadsheet, X, CheckCircle, Wand2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";

interface FilePreviewProps {
  file: File;
  previewData: {
    jobId: string;
    filename: string;
    fileSize: string;
    eventCount: string;
    columnMapping: any;
  };
  onConvert: () => void;
  onRemove: () => void;
  onError: (error: string) => void;
}

export default function FilePreview({ file, previewData, onConvert, onRemove, onError }: FilePreviewProps) {
  const [isEditing, setIsEditing] = useState(false);

  const convertMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('columnMapping', JSON.stringify(previewData.columnMapping));
      
      const response = await apiRequest('POST', `/api/convert/${previewData.jobId}`, formData);
      return response.json();
    },
    onSuccess: () => {
      onConvert();
    },
    onError: (error) => {
      onError(error instanceof Error ? error.message : 'Conversion failed');
    }
  });

  const handleConvert = () => {
    convertMutation.mutate();
  };

  const getColumnDisplay = (columnKey: string) => {
    const mapping = previewData.columnMapping[columnKey];
    return mapping ? `Column ${mapping}` : 'Not detected';
  };

  const columnMappings = [
    { key: 'title', label: 'Event Title', icon: 'fas fa-heading' },
    { key: 'date', label: 'Date', icon: 'fas fa-calendar-day' },
    { key: 'startTime', label: 'Start Time', icon: 'fas fa-clock' },
    { key: 'location', label: 'Location', icon: 'fas fa-map-marker-alt' }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8" data-testid="file-preview">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <FileSpreadsheet className="w-6 h-6 text-green-600" />
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-medium text-gray-900" data-testid="text-filename">
                {previewData.filename}
              </h4>
              <p className="text-sm text-gray-500" data-testid="text-file-info">
                {previewData.fileSize} • {previewData.eventCount}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onRemove}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              data-testid="button-remove-file"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
          
          {/* Column Mapping */}
          <div className="mt-6 bg-gray-50 rounded-lg p-4">
            <h5 className="text-sm font-medium text-gray-900 mb-3">Detected Columns</h5>
            <div className="grid sm:grid-cols-2 gap-3">
              {columnMappings.map(({ key, label }) => (
                <div key={key} className="flex items-center space-x-2" data-testid={`mapping-${key}`}>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-gray-700">
                    {label} → {getColumnDisplay(key)}
                  </span>
                </div>
              ))}
            </div>
            
            <Button
              variant="link"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
              className="mt-3 text-blue-500 hover:text-blue-700 text-sm font-medium p-0"
              data-testid="button-edit-mapping"
            >
              Edit Column Mapping
            </Button>
          </div>

          {/* Convert Button */}
          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleConvert}
              disabled={convertMutation.isPending}
              className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 rounded-lg font-medium transition-colors duration-200"
              data-testid="button-convert"
            >
              {convertMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Converting...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 mr-2" />
                  Convert to ICS
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
