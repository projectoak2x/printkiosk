import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Wallet, Coins, Clock, QrCode } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import KioskHeader from "@/components/kiosk-header";
import KioskFooter from "@/components/kiosk-footer";
import StepIndicator from "@/components/step-indicator";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { generateQRCode } from "@/lib/qr-utils";

export default function Payment() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [jobId, setJobId] = useState<string | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
  const [paymentQR, setPaymentQR] = useState<string>("");
  const [paymentStatus, setPaymentStatus] = useState("waiting");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get("jobId");
    if (id) {
      setJobId(id);
    } else {
      navigate("/");
    }
  }, [navigate]);

  const { data: printJob } = useQuery({
    queryKey: ["/api/print-jobs", jobId],
    enabled: !!jobId,
  });

  const createPaymentMutation = useMutation({
    mutationFn: async (paymentData: any) => {
      const response = await apiRequest("POST", "/api/payments", paymentData);
      return response.json();
    },
    onSuccess: () => {
      setPaymentStatus("processing");
      // Simulate payment processing
      setTimeout(() => {
        setPaymentStatus("completed");
        toast({
          title: "Payment Successful",
          description: "Your print job has been added to the queue",
        });
        setTimeout(() => navigate("/"), 3000);
      }, 2000);
    },
    onError: () => {
      toast({
        title: "Payment Failed",
        description: "Please try again or contact support",
        variant: "destructive"
      });
    }
  });

  const handlePaymentMethod = async (method: string) => {
    setSelectedMethod(method);
    
    if (method === "wallet") {
      // Generate payment QR code
      const paymentUrl = `payment://jmko-prints/${jobId}/${printJob?.totalCost}`;
      const qrUrl = await generateQRCode(paymentUrl);
      setPaymentQR(qrUrl);
    } else if (method === "coins") {
      setPaymentStatus("insert-coins");
      // Simulate coin insertion detection
      setTimeout(() => {
        processPayment(method);
      }, 3000);
    }
  };

  const processPayment = (method: string) => {
    if (!jobId || !printJob) return;

    createPaymentMutation.mutate({
      jobId,
      amount: printJob.totalCost,
      method,
      status: "pending"
    });
  };

  const handleCompleteDigitalPayment = () => {
    processPayment("wallet");
  };

  const handleCancelOrder = () => {
    if (confirm("Are you sure you want to cancel this order?")) {
      navigate("/");
    }
  };

  if (!printJob) {
    return (
      <>
        <KioskHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-2 border-soft-blue border-t-transparent rounded-full mx-auto mb-4"></div>
            <p>Loading order details...</p>
          </div>
        </main>
        <KioskFooter />
      </>
    );
  }

  return (
    <>
      <KioskHeader />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <StepIndicator currentStep={3} />

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Payment</h2>
            <p className="text-xl text-gray-600">Choose your payment method</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Payment Methods */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900">Payment Methods</h3>
              
              {!selectedMethod ? (
                <>
                  {/* Digital Wallet */}
                  <Button
                    onClick={() => handlePaymentMethod("wallet")}
                    className="w-full p-6 h-auto border-2 border-soft-blue bg-blue-50 hover:bg-blue-100 text-left"
                    variant="outline"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-soft-blue rounded-lg flex items-center justify-center">
                        <Wallet className="text-white text-xl" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Digital Wallet</h4>
                        <p className="text-sm text-gray-600">GCash, PayMaya, or scan QR</p>
                      </div>
                    </div>
                  </Button>

                  {/* Coin Slot */}
                  <Button
                    onClick={() => handlePaymentMethod("coins")}
                    className="w-full p-6 h-auto border border-gray-300 hover:border-gray-400 text-left"
                    variant="outline"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gentle-green rounded-lg flex items-center justify-center">
                        <Coins className="text-white text-xl" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">Coin Slot</h4>
                        <p className="text-sm text-gray-600">Insert exact amount</p>
                      </div>
                    </div>
                  </Button>
                </>
              ) : (
                <div className="space-y-4">
                  {selectedMethod === "wallet" && paymentStatus === "waiting" && (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <h4 className="font-semibold text-gray-900 mb-4">Scan to Pay</h4>
                        {paymentQR ? (
                          <div className="space-y-4">
                            <div className="w-48 h-48 mx-auto">
                              <img src={paymentQR} alt="Payment QR Code" className="w-full h-full object-contain" />
                            </div>
                            <p className="text-sm text-gray-600">Scan with your wallet app</p>
                            <Button onClick={handleCompleteDigitalPayment} className="bg-soft-blue hover:bg-blue-500">
                              I've Completed Payment
                            </Button>
                          </div>
                        ) : (
                          <div className="animate-spin w-8 h-8 border-2 border-soft-blue border-t-transparent rounded-full mx-auto"></div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {selectedMethod === "coins" && paymentStatus === "insert-coins" && (
                    <Card className="border-gentle-green">
                      <CardContent className="p-6 text-center">
                        <div className="w-16 h-16 bg-gentle-green rounded-full flex items-center justify-center mx-auto mb-4">
                          <Coins className="text-white text-2xl" />
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-2">Insert Coins</h4>
                        <p className="text-gray-600 mb-4">Please insert ₱{printJob.totalCost} in coins</p>
                        <div className="animate-pulse text-gentle-green font-medium">
                          Waiting for coins...
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {paymentStatus === "processing" && (
                    <Card className="border-yellow-300 bg-yellow-50">
                      <CardContent className="p-6 text-center">
                        <div className="animate-spin w-8 h-8 border-2 border-yellow-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                        <h4 className="font-semibold text-yellow-800">Processing Payment</h4>
                        <p className="text-yellow-700">Please wait while we process your payment...</p>
                      </CardContent>
                    </Card>
                  )}

                  {paymentStatus === "completed" && (
                    <Card className="border-green-300 bg-green-50">
                      <CardContent className="p-6 text-center">
                        <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="text-white text-2xl">✓</span>
                        </div>
                        <h4 className="font-semibold text-green-800 mb-2">Payment Successful!</h4>
                        <p className="text-green-700 mb-4">Your print job has been added to the queue</p>
                        <p className="text-sm text-green-600">Redirecting to home screen...</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {/* Payment Status for other states */}
              {paymentStatus === "waiting" && selectedMethod && (
                <Card className="border-yellow-200 bg-yellow-50">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-yellow-600" />
                      <span className="font-medium text-yellow-800">Waiting for payment...</span>
                    </div>
                    <p className="text-sm text-yellow-700 mt-1">Please complete your payment to proceed</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Order Summary */}
            <div className="space-y-6">
              <h3 className="text-xl font-semibold text-gray-900">Order Summary</h3>
              
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* File Info */}
                    <div className="flex items-center space-x-3 pb-4 border-b">
                      <div className="w-8 h-8 bg-red-100 rounded flex items-center justify-center">
                        📄
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{printJob.fileName}</p>
                        <p className="text-sm text-gray-500">
                          {printJob.fileType === "photocopy" ? "Photocopy" : "Print job"}
                        </p>
                      </div>
                    </div>

                    {/* Print Details */}
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Paper Size:</span>
                        <span className="font-medium">{printJob.paperSize}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Color:</span>
                        <span className="font-medium">
                          {printJob.colorMode === "color" ? "Color" : "Black & White"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Copies:</span>
                        <span className="font-medium">{printJob.copies}</span>
                      </div>
                    </div>

                    {/* Cost Breakdown */}
                    <div className="border-t pt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Total Cost</span>
                        <span>₱{printJob.totalCost}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-lg">
                        <span>Amount Due</span>
                        <span className="text-soft-blue">₱{printJob.totalCost}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center mt-8">
            <Button
              variant="ghost"
              onClick={() => navigate(-1)}
              className="flex items-center space-x-2"
              disabled={paymentStatus === "processing"}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </Button>
            <Button
              variant="outline"
              onClick={handleCancelOrder}
              className="border-red-300 text-red-600 hover:bg-red-50"
              disabled={paymentStatus === "processing" || paymentStatus === "completed"}
            >
              Cancel Order
            </Button>
          </div>
        </div>
      </main>
      <KioskFooter />
    </>
  );
}
