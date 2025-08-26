import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

interface ProcessingStatusProps {
  jobId: string;
  onComplete: () => void;
  onError: (error: string) => void;
}

export default function ProcessingStatus({ jobId, onComplete, onError }: ProcessingStatusProps) {
  const { data: jobStatus, isError, error } = useQuery<any>({
    queryKey: ['/api/job', jobId],
    refetchInterval: 1000, // Poll every second
    enabled: !!jobId,
  });

  useEffect(() => {
    if (jobStatus && jobStatus.status === 'completed') {
      onComplete();
    } else if (jobStatus && jobStatus.status === 'failed') {
      onError((jobStatus && jobStatus.errorMessage) || 'Conversion failed');
    }
  }, [jobStatus, onComplete, onError]);

  useEffect(() => {
    if (isError) {
      onError(error instanceof Error ? error.message : 'Failed to check conversion status');
    }
  }, [isError, error, onError]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8" data-testid="processing-status">
      <div className="flex items-center space-x-4">
        <div className="flex-shrink-0">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
        <div>
          <h4 className="text-lg font-medium text-gray-900">Converting your events...</h4>
          <p className="text-gray-600" data-testid="text-processing-info">
            Processing {jobStatus?.eventCount || 'events'} and generating ICS file
          </p>
        </div>
      </div>
      
      <div className="mt-4 bg-gray-200 rounded-full h-2">
        <div 
          className="bg-blue-500 h-2 rounded-full transition-all duration-500 animate-pulse" 
          style={{ width: '65%' }}
          data-testid="progress-bar"
        />
      </div>
    </div>
  );
}
