export interface ParsedExcelData {
  headers: string[];
  rows: any[][];
  columnMapping: {
    title?: string;
    date?: string;
    startTime?: string;
    endTime?: string;
    location?: string;
    description?: string;
  };
}

export function detectColumnMapping(headers: string[]) {
  const mapping: any = {};
  
  const titlePatterns = /title|event|name|subject/i;
  const datePatterns = /date|day|when/i;
  const startTimePatterns = /start.*time|time|begin/i;
  const endTimePatterns = /end.*time|finish|until/i;
  const locationPatterns = /location|venue|place|where|room/i;
  const descriptionPatterns = /description|notes|details|summary/i;
  
  headers.forEach((header, index) => {
    const col = String.fromCharCode(65 + index); // A, B, C, etc.
    
    if (titlePatterns.test(header) && !mapping.title) {
      mapping.title = col;
    } else if (datePatterns.test(header) && !mapping.date) {
      mapping.date = col;
    } else if (startTimePatterns.test(header) && !mapping.startTime) {
      mapping.startTime = col;
    } else if (endTimePatterns.test(header) && !mapping.endTime) {
      mapping.endTime = col;
    } else if (locationPatterns.test(header) && !mapping.location) {
      mapping.location = col;
    } else if (descriptionPatterns.test(header) && !mapping.description) {
      mapping.description = col;
    }
  });
  
  return mapping;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function validateExcelFile(file: File): string | null {
  const validTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel'
  ];
  
  const validExtensions = ['.xlsx', '.xls'];
  const hasValidExtension = validExtensions.some(ext => 
    file.name.toLowerCase().endsWith(ext)
  );
  
  if (!validTypes.includes(file.type) && !hasValidExtension) {
    return 'Invalid file type. Please upload an Excel file (.xlsx or .xls).';
  }
  
  if (file.size > 10 * 1024 * 1024) {
    return 'File size exceeds 10MB limit. Please upload a smaller file.';
  }
  
  return null;
}
