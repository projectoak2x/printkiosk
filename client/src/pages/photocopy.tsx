import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Minus, Plus, Palette } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import KioskHeader from "@/components/kiosk-header";
import KioskFooter from "@/components/kiosk-footer";
import StepIndicator from "@/components/step-indicator";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export default function Photocopy() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [paperSize, setPaperSize] = useState("A4");
  const [copies, setCopies] = useState(1);
  const [colorMode, setColorMode] = useState("bw");
  const [isReady, setIsReady] = useState(false);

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
        description: "Failed to create photocopy job",
        variant: "destructive"
      });
    }
  });

  const handleStartPhotocopy = () => {
    // Calculate cost
    const basePrices = {
      color: { A4: 5.00, A3: 8.00, Letter: 5.00, Legal: 6.00 },
      bw: { A4: 2.00, A3: 3.00, Letter: 2.00, Legal: 2.50 }
    };
    
    const basePrice = basePrices[colorMode]?.[paperSize] || basePrices.bw.A4;
    const totalCost = (basePrice * copies).toFixed(2);

    createJobMutation.mutate({
      sessionId: "photocopy",
      fileName: `Photocopy - ${paperSize} ${colorMode}`,
      fileSize: 0,
      fileType: "photocopy",
      paperSize,
      colorMode,
      copies,
      totalCost,
      status: "pending",
      paymentStatus: "unpaid"
    });
  };

  const handlePrepareDocument = () => {
    setIsReady(true);
    toast({
      title: "Ready to copy",
      description: "Your document is ready. You can now proceed to payment.",
    });
  };

  return (
    <>
      <KioskHeader />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <StepIndicator currentStep={1} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Document Placement */}
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900">Place Your Document</h3>
              
              <Card className="p-8 text-center">
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 mb-6">
                  <div className="w-24 h-24 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                    📄
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Scanner Bed</h4>
                  <p className="text-gray-600 mb-4">Place your document face-down on the scanner glass</p>
                  {!isReady && (
                    <Button onClick={handlePrepareDocument} className="bg-gentle-green hover:bg-green-500">
                      Document Ready
                    </Button>
                  )}
                  {isReady && (
                    <div className="text-gentle-green font-semibold">
                      ✓ Document detected and ready
                    </div>
                  )}
                </div>

                <div className="text-left space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-soft-blue text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">1</div>
                    <p className="text-gray-700">Lift the scanner lid</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-soft-blue text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">2</div>
                    <p className="text-gray-700">Place document face-down on the glass</p>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-soft-blue text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">3</div>
                    <p className="text-gray-700">Close the lid and press "Document Ready"</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Copy Settings */}
            <div className="space-y-6">
              <h3 className="text-2xl font-bold text-gray-900">Copy Settings</h3>
              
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
              <Card className="bg-gray-50">
                <CardContent className="p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Cost Summary</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>1 page × {colorMode === "color" ? "Color" : "Black & White"} × {copies} copies</span>
                      <span>₱{((colorMode === "color" ? 5.00 : 2.00) * copies).toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-2 flex justify-between font-semibold">
                      <span>Total</span>
                      <span>₱{((colorMode === "color" ? 5.00 : 2.00) * copies).toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Preview */}
              {isReady && (
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">Preview</h4>
                    <div className="bg-gray-100 rounded-lg p-8 text-center">
                      <div className="w-16 h-20 bg-white border-2 border-gray-300 rounded mx-auto mb-2 flex items-center justify-center">
                        📄
                      </div>
                      <p className="text-sm text-gray-600">Document preview will appear here</p>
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
              onClick={handleStartPhotocopy}
              disabled={!isReady || createJobMutation.isPending}
              className="bg-gentle-green hover:bg-green-500"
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
