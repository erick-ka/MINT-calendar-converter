import { useState } from "react";
import { Calendar, HelpCircle } from "lucide-react";
import FileUpload from "@/components/file-upload";
import FilePreview from "@/components/file-preview";
import ProcessingStatus from "@/components/processing-status";
import SuccessResult from "@/components/success-result";
import ErrorAlert from "@/components/error-alert";

export default function Home() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [conversionStatus, setConversionStatus] = useState<'idle' | 'uploading' | 'uploaded' | 'converting' | 'completed' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [filePreviewData, setFilePreviewData] = useState<any>(null);

  const handleFileSelect = (file: File) => {
    setUploadedFile(file);
    setConversionStatus('idle');
    setError(null);
    setJobId(null);
    setFilePreviewData(null);
  };

  const handleFileUploaded = (data: any) => {
    setFilePreviewData(data);
    setJobId(data.jobId);
    setConversionStatus('uploaded');
  };

  const handleConversionStart = () => {
    setConversionStatus('converting');
  };

  const handleConversionComplete = () => {
    setConversionStatus('completed');
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setConversionStatus('error');
  };

  const handleReset = () => {
    setUploadedFile(null);
    setJobId(null);
    setConversionStatus('idle');
    setError(null);
    setFilePreviewData(null);
  };

  return (
    <div className="bg-gray-50 min-h-screen font-inter">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <Calendar className="text-white w-4 h-4" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">MINT Calendar Converter</h1>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-gray-500 hover:text-gray-700 transition-colors">
                <HelpCircle className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Convert MINT Report "Event Schedule Rev 2.0" to Calendar File</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Transform your downloaded Excel2007 (no page breaks) (*.xlsx) event schedules into standard .ics calendar files that work with any calendar application.
          </p>
        </div>

        {/* Process Steps */}
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-upload text-blue-500 text-xl"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">1. Upload Excel File</h3>
            <p className="text-gray-600">Drop the downloatded Excel2007 .xlsx file containing event data from MINT</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-cogs text-emerald-500 text-xl"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">2. Auto-Process</h3>
            <p className="text-gray-600">Our system automatically detects and maps your event columns</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-download text-purple-500 text-xl"></i>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">3. Download ICS</h3>
            <p className="text-gray-600">Get your calendar file ready for import</p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <ErrorAlert 
            message={error} 
            onDismiss={() => setError(null)} 
          />
        )}

        {/* File Upload */}
        {conversionStatus === 'idle' && (
          <FileUpload 
            onFileSelect={handleFileSelect}
            onFileUploaded={handleFileUploaded}
            onError={handleError}
            isUploading={false}
          />
        )}

        {/* File Preview */}
        {conversionStatus === 'uploaded' && uploadedFile && filePreviewData && (
          <FilePreview
            file={uploadedFile}
            previewData={filePreviewData}
            onConvert={handleConversionStart}
            onRemove={handleReset}
            onError={handleError}
          />
        )}

        {/* Processing Status */}
        {conversionStatus === 'converting' && jobId && (
          <ProcessingStatus
            jobId={jobId}
            onComplete={handleConversionComplete}
            onError={handleError}
          />
        )}

        {/* Success Result */}
        {conversionStatus === 'completed' && jobId && filePreviewData && (
          <SuccessResult
            jobId={jobId}
            filename={filePreviewData.filename}
            onNewConversion={handleReset}
          />
        )}

        {/* Instructions */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Format Requirements */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-list-alt text-blue-500"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Format Requirements</h3>
            </div>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-start space-x-2">
                <i className="fas fa-check text-green-500 text-sm mt-1"></i>
                <span>Excel files (.xlsx)</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="fas fa-check text-green-500 text-sm mt-1"></i>
                <span>Do not edit the MINT downloaded file.</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="fas fa-check text-green-500 text-sm mt-1"></i>
                <span>Date format: as downloaded from MINT</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="fas fa-check text-green-500 text-sm mt-1"></i>
                <span>Time format: as downloaded from MINT</span>
              </li>
            </ul>
          </div>

          {/* Supported Columns */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-columns text-emerald-500"></i>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Supported Columns</h3>
            </div>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-start space-x-2">
                <i className="fas fa-circle text-blue-500 text-xs mt-2"></i>
                <span><strong>Title/Event/Name:</strong> Event title</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="fas fa-circle text-blue-500 text-xs mt-2"></i>
                <span><strong>Date/Start Date:</strong> Event date</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="fas fa-circle text-blue-500 text-xs mt-2"></i>
                <span><strong>Time/Start Time:</strong> Start time</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="fas fa-circle text-blue-500 text-xs mt-2"></i>
                <span><strong>Location/Venue:</strong> Event location</span>
              </li>
              <li className="flex items-start space-x-2">
                <i className="fas fa-circle text-blue-500 text-xs mt-2"></i>
                <span><strong>Description/Notes:</strong> Event details</span>
              </li>
            </ul>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p className="text-sm">
              © 2024 Excel to ICS Converter. Built with modern web standards for reliable calendar file conversion.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
