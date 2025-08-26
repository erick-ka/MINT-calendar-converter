import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ErrorAlertProps {
  message: string;
  onDismiss: () => void;
}

export default function ErrorAlert({ message, onDismiss }: ErrorAlertProps) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8" data-testid="error-alert">
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <AlertTriangle className="w-5 h-5 text-red-500" />
        </div>
        <div className="flex-1">
          <h4 className="text-red-800 font-medium mb-1">Conversion Error</h4>
          <p className="text-red-700 text-sm" data-testid="text-error-message">
            {message}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onDismiss}
          className="text-red-400 hover:text-red-600"
          data-testid="button-dismiss-error"
        >
          <X className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
