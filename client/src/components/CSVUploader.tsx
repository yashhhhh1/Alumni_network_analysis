import { useCallback, useState } from "react";
import { Upload, FileText, AlertCircle } from "lucide-react";
import Papa from "papaparse";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CSVRow } from "@shared/schema";

interface CSVUploaderProps {
  onUpload: (data: CSVRow[]) => void;
}

export function CSVUploader({ onUpload }: CSVUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFile = useCallback((file: File) => {
    setError(null);
    setIsProcessing(true);

    if (!file.name.endsWith('.csv')) {
      setError("Please upload a valid CSV file");
      setIsProcessing(false);
      return;
    }

    Papa.parse<CSVRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError("Error parsing CSV file. Please check the format.");
          setIsProcessing(false);
          return;
        }

        if (results.data.length === 0) {
          setError("CSV file is empty");
          setIsProcessing(false);
          return;
        }

        onUpload(results.data);
        setIsProcessing(false);
      },
      error: () => {
        setError("Failed to parse CSV file");
        setIsProcessing(false);
      },
    });
  }, [onUpload]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }, [handleFile]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-6">
      <Card 
        className={`
          w-full max-w-2xl p-12 text-center border-2 border-dashed transition-all
          ${isDragging ? 'border-primary bg-primary/5' : 'border-border hover-elevate'}
        `}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        data-testid="card-csv-upload"
      >
        <div className="flex flex-col items-center gap-6">
          <div className="rounded-full bg-primary/10 p-6">
            <Upload className="w-12 h-12 text-primary" />
          </div>
          
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-foreground">
              Upload Alumni Network Data
            </h2>
            <p className="text-sm text-muted-foreground max-w-md">
              Drag and drop your CSV file here, or click to browse. The file should contain alumni information including names, departments, skills, and connections.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-destructive bg-destructive/10 px-4 py-2 rounded-md" data-testid="text-upload-error">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="flex flex-col items-center gap-3">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileInput}
              className="hidden"
              id="csv-upload"
              data-testid="input-csv-file"
            />
            <label htmlFor="csv-upload">
              <Button 
                disabled={isProcessing}
                asChild
                data-testid="button-upload-csv"
              >
                <span className="cursor-pointer">
                  {isProcessing ? "Processing..." : "Browse Files"}
                </span>
              </Button>
            </label>
            
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <FileText className="w-3 h-3" />
              <span>CSV format required</span>
            </div>
          </div>

          <div className="mt-4 text-xs text-muted-foreground">
            <a 
              href="/attached_assets/final_BECSE_7_sheet_1761628779347.csv" 
              download 
              className="text-primary hover:underline"
              data-testid="link-sample-csv"
            >
              Download sample CSV
            </a>
          </div>
        </div>
      </Card>
    </div>
  );
}
