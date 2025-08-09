import { Link } from "wouter";
import { Printer, Copy, QrCode, HelpCircle, Headphones } from "lucide-react";
import KioskHeader from "@/components/kiosk-header";
import KioskFooter from "@/components/kiosk-footer";

export default function Home() {
  return (
    <>
      <KioskHeader />
      <main className="flex-1 p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Welcome to JMKO Prints</h2>
            <p className="text-xl text-gray-600">Select a service to get started</p>
          </div>

          {/* Service Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {/* Print Service */}
            <Link href="/print">
              <button className="group bg-gradient-to-br from-soft-blue to-blue-400 hover:from-blue-400 hover:to-soft-blue rounded-3xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 w-full">
                <div className="text-center">
                  <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Printer className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Print</h3>
                </div>
              </button>
            </Link>

            {/* Photocopy Service */}
            <Link href="/photocopy">
              <button className="group bg-gradient-to-br from-gentle-green to-green-400 hover:from-green-400 hover:to-gentle-green rounded-3xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 w-full">
                <div className="text-center">
                  <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Copy className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">Photocopy</h3>
                </div>
              </button>
            </Link>

            {/* QR Upload Service */}
            <Link href="/qr-upload">
              <button className="group bg-gradient-to-br from-warm-coral to-red-400 hover:from-red-400 hover:to-warm-coral rounded-3xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 w-full">
                <div className="text-center">
                  <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <QrCode className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">QR Upload</h3>
                </div>
              </button>
            </Link>
          </div>

          {/* Help and Support */}
          <div className="flex justify-center space-x-6">
            <button className="flex items-center space-x-2 text-gray-600 hover:text-soft-blue transition-colors">
              <HelpCircle className="w-5 h-5" />
              <span className="text-lg font-medium">Help</span>
            </button>
            <button className="flex items-center space-x-2 text-gray-600 hover:text-soft-blue transition-colors">
              <Headphones className="w-5 h-5" />
              <span className="text-lg font-medium">Support</span>
            </button>
          </div>
        </div>
      </main>
      <KioskFooter />
    </>
  );
}
