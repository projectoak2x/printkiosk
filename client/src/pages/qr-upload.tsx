import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, RefreshCw, Clock, Upload } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import KioskHeader from "@/components/kiosk-header";
import KioskFooter from "@/components/kiosk-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { generateQRCode } from "@/lib/qr-utils";

export default function QRUpload() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  const createSessionMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/upload-sessions", {});
      return response.json();
    },
    onSuccess: async (session) => {
      setSessionId(session.id);
      const qrUrl = await generateQRCode(session.qrCode);
      setQrCodeUrl(qrUrl);
      queryClient.invalidateQueries({ queryKey: ["/api/upload-sessions", session.id] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create upload session",
        variant: "destructive"
      });
    }
  });

  const { data: uploadedFiles, refetch: refetchFiles } = useQuery({
    queryKey: ["/api/upload-sessions", sessionId, "files"],
    enabled: !!sessionId,
    refetchInterval: 2000, // Poll every 2 seconds for new files
  });

  useEffect(() => {
    createSessionMutation.mutate();
  }, []);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const handleRefreshQR = () => {
    setTimeLeft(600);
    createSessionMutation.mutate();
  };

  const handleProceedWithFiles = () => {
    if (!uploadedFiles || uploadedFiles.length === 0) {
      toast({
        title: "No files",
        description: "Please upload at least one file first",
        variant: "destructive"
      });
      return;
    }
    
    // Store session data and navigate to print settings
    localStorage.setItem("qr-session-files", JSON.stringify(uploadedFiles));
    navigate("/print");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <KioskHeader />
      <main className="flex-1 p-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Upload via QR Code</h2>
            <p className="text-xl text-gray-600">Scan the QR code with your phone to upload documents</p>
          </div>

          <Card className="mb-8">
            <CardContent className="p-8">
              <div className="flex flex-col items-center space-y-6">
                {/* QR Code */}
                <div className="w-64 h-64 bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center">
                  {qrCodeUrl ? (
                    <img src={qrCodeUrl} alt="QR Code" className="w-full h-full object-contain rounded-lg" />
                  ) : (
                    <div className="text-center">
                      <div className="animate-spin w-8 h-8 border-2 border-soft-blue border-t-transparent rounded-full mx-auto mb-2"></div>
                      <p className="text-sm text-gray-500">Generating QR Code...</p>
                    </div>
                  )}
                </div>

                {/* Instructions */}
                <div className="space-y-3 text-left max-w-md">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-soft-blue text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">1</div>
                    <p className="text-gray-700">Connect to the same WiFi network</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-soft-blue text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">2</div>
                    <p className="text-gray-700">Open your camera app and scan the QR code</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-soft-blue text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">3</div>
                    <p className="text-gray-700">Upload your documents and they'll appear here</p>
                  </div>
                </div>

                {/* Session Info */}
                <div className="bg-blue-50 rounded-lg p-4 w-full">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-soft-blue" />
                      <span className="text-sm font-medium text-gray-700">Session expires in:</span>
                    </div>
                    <span className="text-lg font-bold text-soft-blue">{formatTime(timeLeft)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Uploaded Files Display */}
          <Card className="mb-8">
            <CardContent className="p-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Uploaded Files</h3>
              {!uploadedFiles || uploadedFiles.length === 0 ? (
                <div className="text-gray-500 py-8">
                  <Upload className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <p>No files uploaded yet</p>
                  <p className="text-sm">Files will appear here after scanning the QR code</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {uploadedFiles.map((file: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-green-100 rounded flex items-center justify-center">
                          ✓
                        </div>
                        <div className="text-left">
                          <span className="font-medium">{file.fileName}</span>
                          <span className="text-sm text-gray-500 ml-2">
                            {(file.fileSize / 1024 / 1024).toFixed(2)} MB
                          </span>
                        </div>
                      </div>
                      <span className="text-xs text-gentle-green font-medium">Uploaded</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/")}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Home</span>
            </Button>
            <Button
              onClick={handleRefreshQR}
              disabled={createSessionMutation.isPending}
              className="flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh QR Code</span>
            </Button>
            {uploadedFiles && uploadedFiles.length > 0 && (
              <Button
                onClick={handleProceedWithFiles}
                className="bg-warm-coral hover:bg-red-500"
              >
                Proceed with Files
              </Button>
            )}
          </div>
        </div>
      </main>
      <KioskFooter />
    </>
  );
}
