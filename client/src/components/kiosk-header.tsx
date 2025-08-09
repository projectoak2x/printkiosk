import { useEffect, useState } from "react";
import { Printer, Wifi, Clock } from "lucide-react";

export default function KioskHeader() {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
      setCurrentTime(timeString);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="bg-white shadow-sm border-b-2 border-soft-blue">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-soft-blue rounded-lg flex items-center justify-center">
              <Printer className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">JMKO Prints</h1>
              <p className="text-sm text-gray-600">Self Service Printing Station</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* Network Status */}
            <div className="flex items-center space-x-2 text-gentle-green">
              <Wifi className="w-4 h-4" />
              <span className="text-sm font-medium">Connected</span>
            </div>
            {/* Current Time */}
            <div className="text-gray-600 text-sm flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>{currentTime}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
