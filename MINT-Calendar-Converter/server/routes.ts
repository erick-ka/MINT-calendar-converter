import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import * as XLSX from "xlsx";
import { createEvents } from "ics";
import { insertConversionJobSchema, type EventData, type ColumnMapping } from "@shared/schema";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/octet-stream'
    ];
    
    if (allowedTypes.includes(file.mimetype) || 
        file.originalname.endsWith('.xlsx') || 
        file.originalname.endsWith('.xls')) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only Excel files (.xlsx, .xls) are allowed.'));
    }
  }
});

function detectColumnMapping(headers: string[]): ColumnMapping {
  const mapping: ColumnMapping = {};
  
  // Updated patterns for your specific column names
  const titlePatterns = /schedule\s*event|title|event|name|subject/i;
  const startPatterns = /start/i;
  const endPatterns = /end/i;
  const devicePatterns = /device/i;
  const locationPatterns = /location|venue|place|where|room/i;
  const descriptionPatterns = /description|notes|details|summary/i;
  
  headers.forEach((header, index) => {
    // Skip empty headers
    if (!header || header.trim() === '') return;
    
    if (titlePatterns.test(header) && !mapping.title) {
      mapping.title = index.toString(); // Store actual column index
    } else if (startPatterns.test(header) && !mapping.date) {
      // Start column contains both date and time
      mapping.date = index.toString();
      mapping.startTime = index.toString();
    } else if (endPatterns.test(header) && !mapping.endTime) {
      // End column contains both date and end time
      mapping.endTime = index.toString();
    } else if (devicePatterns.test(header) && !mapping.location) {
      // Device column should be used as location
      mapping.location = index.toString();
    } else if (descriptionPatterns.test(header) && !mapping.description) {
      mapping.description = index.toString();
    }
  });
  
  return mapping;
}

function parseExcelToEvents(buffer: Buffer, mapping: ColumnMapping): EventData[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
  if (jsonData.length < 4) {
    throw new Error('Excel file must contain at least 4 rows (headers in row 3 and one data row)');
  }
  
  const events: EventData[] = [];
  const dataRows = jsonData.slice(3) as any[][]; // Skip to row 4 (data starts after row 3 headers)
  
  console.log('=== EXCEL PARSING DEBUG ===');
  console.log('Total rows:', jsonData.length);
  console.log('Headers (row 3):', jsonData[2]);
  console.log('Column mapping:', mapping);
  console.log('First data row (row 4):', jsonData[3]);
  console.log('Data rows to process:', dataRows.length);
  
  dataRows.forEach((row, index) => {
    try {
      // Since column A is blank, data starts from column B (index 1)
      const title = row[1] || `Event ${index + 1}`; // Column B: Schedule Event
      const startDateTime = row[2] || '';            // Column C: Start
      const endDateTime = row[3] || '';              // Column D: End  
      const location = row[5] || '';                 // Column F: Device
      
      const event: EventData = {
        title: title,
        date: startDateTime,
        startTime: startDateTime,
        endTime: endDateTime,
        location: location,
        description: undefined,
      };
      
      console.log(`Event ${index + 1}:`, {
        title: event.title,
        date: event.date,
        endTime: event.endTime,
        location: event.location
      });
      
      // Only include events that have both title and date
      if (event.date && event.date.trim() !== '' && event.title && event.title.trim() !== '') {
        events.push(event);
        console.log(`Added event: ${event.title}`);
      } else {
        console.log(`Skipping event ${index + 1} - missing data: title='${event.title}', date='${event.date}'`);
      }
    } catch (error) {
      console.warn(`Skipping row ${index + 1} due to parsing error:`, error);
    }
  });
  
  console.log(`Found ${events.length} events total`);
  return events;
}

function parseDateTimeString(dateTimeStr: string): Date | null {
  if (!dateTimeStr) return null;
  
  const str = dateTimeStr.toString().trim();
  
  // Handle MM.DD.YYYY HH:MM format
  const dotFormatMatch = str.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})\s+(\d{1,2}):(\d{2})/);
  if (dotFormatMatch) {
    const [, month, day, year, hours, minutes] = dotFormatMatch;
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day), parseInt(hours), parseInt(minutes));
    return isNaN(date.getTime()) ? null : date;
  }
  
  // Handle Excel serial date
  if (typeof dateTimeStr === 'number') {
    return XLSX.SSF.parse_date_code(dateTimeStr);
  }
  
  // Fallback to standard date parsing
  const date = new Date(str);
  return isNaN(date.getTime()) ? null : date;
}

function convertEventsToICS(events: EventData[]): string {
  // Create the ICS content manually to have full control over timezone formatting
  let icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Excel to ICS Converter//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VTIMEZONE',
    'TZID:America/New_York',
    'BEGIN:DAYLIGHT',
    'TZOFFSETFROM:-0500',
    'TZOFFSETTO:-0400',
    'TZNAME:EDT',
    'DTSTART:20070311T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU',
    'END:DAYLIGHT',
    'BEGIN:STANDARD',
    'TZOFFSETFROM:-0400',
    'TZOFFSETTO:-0500',
    'TZNAME:EST',
    'DTSTART:20071104T020000',
    'RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU',
    'END:STANDARD',
    'END:VTIMEZONE'
  ];

  events.forEach((event, index) => {
    try {
      // Parse the date and time components directly from the strings
      const startMatch = event.date.match(/(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/);
      if (!startMatch) {
        console.warn(`Invalid start date/time format: ${event.date}`);
        return;
      }
      
      const [, startMonth, startDay, startYear, startHour, startMin] = startMatch;
      
      let endMonth, endDay, endYear, endHour, endMin;
      if (event.endTime) {
        const endMatch = event.endTime.match(/(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/);
        if (endMatch) {
          [, endMonth, endDay, endYear, endHour, endMin] = endMatch;
        } else {
          // Default to 1 hour later
          endMonth = startMonth;
          endDay = startDay;
          endYear = startYear;
          endHour = String(parseInt(startHour) + 1).padStart(2, '0');
          endMin = startMin;
        }
      } else {
        // Default to 1 hour later
        endMonth = startMonth;
        endDay = startDay;
        endYear = startYear;
        endHour = String(parseInt(startHour) + 1).padStart(2, '0');
        endMin = startMin;
      }
      
      // Format datetime in YYYYMMDDTHHMMSS format
      const startDateTime = `${startYear}${startMonth.padStart(2, '0')}${startDay.padStart(2, '0')}T${startHour.padStart(2, '0')}${startMin.padStart(2, '0')}00`;
      const endDateTime = `${endYear}${endMonth.padStart(2, '0')}${endDay.padStart(2, '0')}T${endHour.padStart(2, '0')}${endMin.padStart(2, '0')}00`;
      
      // Generate unique ID
      const uid = `event-${index}-${Date.now()}@excel-to-ics-converter.com`;
      const now = new Date();
      const timestamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      
      icsContent.push(
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${timestamp}`,
        `DTSTART;TZID=America/New_York:${startDateTime}`,
        `DTEND;TZID=America/New_York:${endDateTime}`,
        `SUMMARY:${event.title}`,
        event.location ? `LOCATION:${event.location}` : '',
        event.description ? `DESCRIPTION:${event.description}` : '',
        'STATUS:CONFIRMED',
        'TRANSP:OPAQUE',
        'END:VEVENT'
      );
    } catch (error) {
      console.warn(`Error processing event ${index}:`, error);
    }
  });

  icsContent.push('END:VCALENDAR');
  
  // Filter out empty lines and join
  return icsContent.filter(line => line !== '').join('\r\n');
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/upload", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const filename = req.file.originalname;
      const fileSize = `${(req.file.size / 1024 / 1024).toFixed(1)} MB`;
      
      // Parse Excel file to detect headers (row 3)
      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      
      if (jsonData.length < 3) {
        return res.status(400).json({ message: "Excel file must have at least 3 rows with headers in row 3" });
      }
      
      const headers = jsonData[2] as string[]; // Row 3 (index 2)
      const mapping = detectColumnMapping(headers);
      const eventCount = `${jsonData.length - 3} events detected`; // Subtract header rows
      
      // Create conversion job
      const job = await storage.createConversionJob({
        filename,
        status: "pending",
        eventCount,
        fileSize,
        columnMapping: mapping,
        icsData: "",
        errorMessage: ""
      });
      
      res.json({
        jobId: job.id,
        filename,
        fileSize,
        eventCount,
        columnMapping: mapping
      });
      
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to process file" 
      });
    }
  });
  
  app.post("/api/convert/:jobId", upload.single('file'), async (req, res) => {
    try {
      const { jobId } = req.params;
      const { columnMapping } = req.body;
      
      if (!req.file) {
        return res.status(400).json({ message: "No file provided for conversion" });
      }
      
      const job = await storage.getConversionJob(jobId);
      if (!job) {
        return res.status(404).json({ message: "Conversion job not found" });
      }
      
      // Update job status to processing
      await storage.updateConversionJob(jobId, { status: "processing" });
      
      // Parse Excel and convert to ICS
      const mapping = columnMapping || job.columnMapping;
      console.log('Using mapping for conversion:', mapping);
      const events = parseExcelToEvents(req.file.buffer, mapping);
      console.log(`Parsed ${events.length} events, converting to ICS...`);
      const icsData = convertEventsToICS(events);
      console.log(`ICS data length: ${icsData.length} characters`);
      console.log('=== ICS CONTENT DEBUG ===');
      console.log(icsData.substring(0, 1000)); // First 1000 chars
      console.log('=== END ICS DEBUG ===');
      
      // Update job with results
      const updatedJob = await storage.updateConversionJob(jobId, {
        status: "completed",
        icsData,
        eventCount: `${events.length} events`
      });
      
      res.json({
        jobId,
        status: "completed",
        eventCount: events.length,
        filename: job.filename.replace(/\.(xlsx|xls)$/i, '.ics')
      });
      
    } catch (error) {
      console.error("Conversion error:", error);
      
      const { jobId } = req.params;
      await storage.updateConversionJob(jobId, {
        status: "failed",
        errorMessage: error instanceof Error ? error.message : "Conversion failed"
      });
      
      res.status(500).json({
        message: error instanceof Error ? error.message : "Conversion failed"
      });
    }
  });
  
  app.get("/api/download/:jobId", async (req, res) => {
    try {
      const { jobId } = req.params;
      const job = await storage.getConversionJob(jobId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (job.status !== "completed" || !job.icsData) {
        return res.status(400).json({ message: "ICS file not ready" });
      }
      
      const filename = job.filename.replace(/\.(xlsx|xls)$/i, '.ics');
      
      res.setHeader('Content-Type', 'text/calendar');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.send(job.icsData);
      
    } catch (error) {
      console.error("Download error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Download failed" 
      });
    }
  });
  
  app.get("/api/job/:jobId", async (req, res) => {
    try {
      const { jobId } = req.params;
      const job = await storage.getConversionJob(jobId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      res.json({
        id: job.id,
        filename: job.filename,
        status: job.status,
        eventCount: job.eventCount,
        fileSize: job.fileSize,
        columnMapping: job.columnMapping,
        errorMessage: job.errorMessage
      });
      
    } catch (error) {
      console.error("Job status error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to get job status" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
