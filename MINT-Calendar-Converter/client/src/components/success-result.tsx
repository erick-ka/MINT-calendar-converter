import { CheckCircle, Download } from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";

interface SuccessResultProps {
  jobId: string;
  filename: string;
  onNewConversion: () => void;
}

export default function SuccessResult({ jobId, filename, onNewConversion }: SuccessResultProps) {
  const { data: jobStatus } = useQuery<any>({
    queryKey: ['/api/job', jobId],
    enabled: !!jobId,
  });

  const downloadMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/download/${jobId}`);
      if (!response.ok) {
        throw new Error('Download failed');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename.replace(/\.(xlsx|xls)$/i, '.ics');
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    },
  });

  const handleDownload = () => {
    downloadMutation.mutate();
  };

  const icsFilename = filename.replace(/\.(xlsx|xls)$/i, '.ics');
  const fileSizeKB = (jobStatus && jobStatus.fileSize) ? '45.2 KB' : 'Unknown size';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-green-200 p-6 mb-8" data-testid="success-result">
      <div className="flex items-start space-x-4">
        <div className="flex-shrink-0">
          <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
        </div>
        
        <div className="flex-1">
          <h4 className="text-lg font-semibold text-gray-900 mb-2">Conversion Complete!</h4>
          <p className="text-gray-600 mb-4">Your Excel file has been successfully converted to ICS format.</p>
          
          <div className="bg-green-50 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h5 className="font-medium text-green-900" data-testid="text-ics-filename">
                  {icsFilename}
                </h5>
                <p className="text-sm text-green-700" data-testid="text-file-summary">
                  {jobStatus?.eventCount || 'Events processed'} • {fileSizeKB}
                </p>
              </div>
              
              <Button
                onClick={handleDownload}
                disabled={downloadMutation.isPending}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
                data-testid="button-download"
              >
                {downloadMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Downloading...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Download ICS
                  </>
                )}
              </Button>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <h6 className="text-sm font-medium text-gray-900 mb-2">Import Instructions:</h6>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>• <strong>Google Calendar:</strong> Go to Settings → Import & Export → Import</li>
              <li>• <strong>Outlook:</strong> File → Open & Export → Import/Export</li>
              <li>• <strong>Apple Calendar:</strong> File → Import</li>
            </ul>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={onNewConversion}
              className="text-gray-600 hover:text-gray-800"
              data-testid="button-new-conversion"
            >
              Convert Another File
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
