interface StepIndicatorProps {
  currentStep: number;
  totalSteps?: number;
}

export default function StepIndicator({ currentStep, totalSteps = 3 }: StepIndicatorProps) {
  const steps = [
    { number: 1, name: "Upload" },
    { number: 2, name: "Settings" },
    { number: 3, name: "Payment" }
  ];

  return (
    <div className="flex items-center justify-center mb-8">
      <div className="flex items-center space-x-4">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center">
            <div className="flex items-center space-x-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step.number <= currentStep 
                  ? "bg-soft-blue text-white" 
                  : "bg-gray-200 text-gray-500"
              }`}>
                {step.number}
              </div>
              <span className={`text-sm font-medium ${
                step.number <= currentStep ? "text-gray-700" : "text-gray-500"
              }`}>
                {step.name}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={`w-16 h-1 rounded ml-4 ${
                step.number < currentStep ? "bg-soft-blue" : "bg-gray-200"
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
