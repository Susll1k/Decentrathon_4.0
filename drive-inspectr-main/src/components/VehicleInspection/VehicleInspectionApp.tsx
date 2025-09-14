import { useState } from "react";
import InspectionWarning from "./InspectionWarning";
import PhotoCapture from "./PhotoCapture";
import AnalysisResults from "./AnalysisResults";

type InspectionStep = 'warning' | 'capture' | 'results';

// Mock analysis function - replace with your Python code integration
const analyzeVehicleCondition = async (photos: File[]): Promise<string> => {
  // Prepare form data for upload
  const formData = new FormData();
  // Save as front.jpg, back.jpg, left.jpg, right.jpg (or photo0.jpg, ...)
  const names = ['front.jpg', 'back.jpg', 'left.jpg', 'right.jpg'];
  photos.forEach((photo, idx) => {
    formData.append('photos', photo, names[idx] || `photo${idx}.jpg`);
  });

  try {
    // Send photos to Node.js backend, which will run app.py
    const response = await fetch('http://localhost:3001/analyze', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error('Ошибка при анализе фотографий');
    }

    const data = await response.json();
    // The backend should return { condition: "..." }
    return data.condition || 'Не удалось определить состояние';
  } catch (error) {
    console.error(error);
    return 'Ошибка анализа';
  }
};

const VehicleInspectionApp = () => {
  const [currentStep, setCurrentStep] = useState<InspectionStep>('warning');
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleStartInspection = () => {
    setCurrentStep('capture');
  };

  const handleAnalyze = async (photos: File[]) => {
    setIsAnalyzing(true);
    try {
      // Here you would integrate your Python analysis code
      // For now, using mock analysis
      const result = await analyzeVehicleCondition(photos);
      setAnalysisResult(result);
      setCurrentStep('results');
    } catch (error) {
      console.error('Analysis failed:', error);
      // Handle error appropriately
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleStartOver = () => {
    setCurrentStep('warning');
    setAnalysisResult('');
  };

  if (isAnalyzing) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">Анализируем состояние</h2>
            <p className="text-muted-foreground">Проверяем повреждения на фотографиях...</p>
          </div>
        </div>
      </div>
    );
  }

  switch (currentStep) {
    case 'warning':
      return <InspectionWarning onStartInspection={handleStartInspection} />;
    case 'capture':
      return <PhotoCapture onAnalyze={handleAnalyze} />;
    case 'results':
      return <AnalysisResults condition={analysisResult} onStartOver={handleStartOver} />;
    default:
      return null;
  }
};

export default VehicleInspectionApp;