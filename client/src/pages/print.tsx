import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Upload, QrCode, Minus, Plus, Trash2, Palette } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import KioskHeader from "@/components/kiosk-header";
import KioskFooter from "@/components/kiosk-footer";
import StepIndicator from "@/components/step-indicator";
import FileUpload from "@/components/file-upload";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export default function Print() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [paperSize, setPaperSize] = useState("A4");
  const [copies, setCopies] = useState(1);
  const [colorMode, setColorMode] = useState("color");
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);

  const { data: costData } = useQuery({
    queryKey: ["/api/calculate-cost"],
    queryFn: () => apiRequest("POST", "/api/calculate-cost", {
      paperSize,
      colorMode,
      copies,
      pages: uploadedFiles.length
    }).then(res => res.json()),
    enabled: uploadedFiles.length > 0
  });

  const createJobMutation = useMutation({
    mutationFn: async (jobData: any) => {
      const response = await apiRequest("POST", "/api/print-jobs", jobData);
      return response.json();
    },
    onSuccess: (job) => {
      queryClient.invalidateQueries({ queryKey: ["/api/print-queue"] });
      navigate(`/payment?jobId=${job.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create print job",
        variant: "destructive"
      });
    }
  });

  const handleProceedToPayment = () => {
    if (uploadedFiles.length === 0) {
      toast({
        title: "No files",
        description: "Please upload at least one file to print",
        variant: "destructive"
      });
      return;
    }

    createJobMutation.mutate({
      sessionId: "direct-upload",
      fileName: uploadedFiles.map(f => f.name).join(", "),
      fileSize: uploadedFiles.reduce((total, f) => total + f.size, 0),
      fileType: uploadedFiles[0]?.type || "application/pdf",
      paperSize,
      colorMode,
      copies,
      totalCost: costData?.totalCost || "0.00",
      status: "pending",
      paymentStatus: "unpaid"
    });
  };

  const removeFile = (index: number) => {
    setUploadedFiles(files => files.filter((_, i) => i !== index));
  };

  return (
    <>
      <KioskHeader />
      <main className="flex-1 p-8">
        <div className="max-w-5xl mx-auto">
          <StepIndicator currentStep={1} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* File Upload Area */}
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900">Upload Documents</h3>
              
              <FileUpload onFilesUploaded={setUploadedFiles} />

              {/* Uploaded Files */}
              <Card>
                <CardContent className="p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Uploaded Files</h4>
                  {uploadedFiles.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Upload className="w-8 h-8 mx-auto mb-2" />
                      <p>No files uploaded yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {uploadedFiles.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-red-100 rounded flex items-center justify-center">
                              📄
                            </div>
                            <div>
                              <span className="font-medium">{file.name}</span>
                              <span className="text-sm text-gray-500 ml-2">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                              </span>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Print Settings */}
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900">Print Settings</h3>
              
              <div className="space-y-4">
                {/* Paper Size */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Paper Size</label>
                  <Select value={paperSize} onValueChange={setPaperSize}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A4">A4 (210 × 297 mm)</SelectItem>
                      <SelectItem value="A3">A3 (297 × 420 mm)</SelectItem>
                      <SelectItem value="Letter">Letter (8.5 × 11 in)</SelectItem>
                      <SelectItem value="Legal">Legal (8.5 × 14 in)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Copies */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Number of Copies</label>
                  <div className="flex items-center space-x-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCopies(Math.max(1, copies - 1))}
                      disabled={copies <= 1}
                    >
                      <Minus className="w-4 h-4" />
                    </Button>
                    <span className="text-xl font-semibold min-w-[3rem] text-center">{copies}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCopies(copies + 1)}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Color Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Color Options</label>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant={colorMode === "color" ? "default" : "outline"}
                      className={colorMode === "color" ? "bg-soft-blue hover:bg-blue-500" : ""}
                      onClick={() => setColorMode("color")}
                    >
                      <Palette className="w-4 h-4 mr-2" />
                      <div className="text-left">
                        <p className="text-sm font-medium">Color</p>
                        <p className="text-xs opacity-75">₱5.00 per page</p>
                      </div>
                    </Button>
                    <Button
                      variant={colorMode === "bw" ? "default" : "outline"}
                      className={colorMode === "bw" ? "bg-gray-600 hover:bg-gray-700" : ""}
                      onClick={() => setColorMode("bw")}
                    >
                      <div className="w-4 h-4 mr-2 bg-gray-400 rounded-full"></div>
                      <div className="text-left">
                        <p className="text-sm font-medium">Black & White</p>
                        <p className="text-xs opacity-75">₱2.00 per page</p>
                      </div>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Cost Summary */}
              {costData && (
                <Card className="bg-gray-50">
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Cost Summary</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>{uploadedFiles.length} page(s) × {colorMode === "color" ? "Color" : "Black & White"} × {copies} copies</span>
                        <span>₱{costData.totalCost}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between font-semibold">
                        <span>Total</span>
                        <span>₱{costData.totalCost}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center mt-8">
            <Button
              variant="ghost"
              onClick={() => navigate("/")}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </Button>
            <Button
              onClick={handleProceedToPayment}
              disabled={uploadedFiles.length === 0 || createJobMutation.isPending}
              className="bg-soft-blue hover:bg-blue-500"
            >
              {createJobMutation.isPending ? "Creating Job..." : "Proceed to Payment"}
            </Button>
          </div>
        </div>
      </main>
      <KioskFooter />
    </>
  );
}
