import { useQuery } from "@tanstack/react-query";
import { Circle, Send } from "lucide-react";

export default function KioskFooter() {
  const { data: queueData } = useQuery({
    queryKey: ["/api/print-queue"],
    refetchInterval: 5000, // Update every 5 seconds
  });

  return (
    <footer className="bg-white border-t border-gray-200 py-4 px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2 text-green-600">
            <Circle className="w-2 h-2 fill-current" />
            <span className="text-sm font-medium">Printer Ready</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-600">
            <Send className="w-4 h-4" />
            <span className="text-sm">
              {queueData?.queueLength || 0} jobs in queue
            </span>
          </div>
        </div>
        <div className="text-sm text-gray-500">
          <span>Need help? Press the help button or call support</span>
        </div>
      </div>
    </footer>
  );
}
