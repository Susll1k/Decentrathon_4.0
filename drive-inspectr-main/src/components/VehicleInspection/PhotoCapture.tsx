import { useState, useRef } from "react";
import { Camera, Check, RotateCcw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface PhotoCaptureProps {
  onAnalyze: (photos: File[]) => void;
}

interface CarSide {
  id: string;
  name: string;
  description: string;
  file?: File;
  preview?: string;
}

const PhotoCapture = ({ onAnalyze }: PhotoCaptureProps) => {
  const [carSides, setCarSides] = useState<CarSide[]>([
    { id: 'front', name: 'Передняя часть', description: 'Фото спереди автомобиля' },
    { id: 'back', name: 'Задняя часть', description: 'Фото сзади автомобиля' },
    { id: 'left', name: 'Левая сторона', description: 'Фото слева автомобиля' },
    { id: 'right', name: 'Правая сторона', description: 'Фото справа автомобиля' },
  ]);

  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const handleFileSelect = (sideId: string, file: File) => {
    const preview = URL.createObjectURL(file);
    setCarSides(prev => prev.map(side => 
      side.id === sideId 
        ? { ...side, file, preview }
        : side
    ));
  };

  const removePhoto = (sideId: string) => {
    setCarSides(prev => prev.map(side => 
      side.id === sideId 
        ? { ...side, file: undefined, preview: undefined }
        : side
    ));
  };

  const completedPhotos = carSides.filter(side => side.file).length;
  const progress = (completedPhotos / carSides.length) * 100;
  const canAnalyze = completedPhotos === carSides.length;

  const handleAnalyze = () => {
    const photos = carSides.map(side => side.file!).filter(Boolean);
    onAnalyze(photos);
  };

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 pt-24">
          <h1 className="text-2xl font-bold text-foreground">Фото автомобиля</h1>
          <p className="text-muted-foreground">
            Сфотографируйте автомобиль с четырех сторон
          </p>
        </div>

        {/* Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Прогресс</span>
              <span className="text-lg font-bold text-primary">{completedPhotos}/4</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-muted-foreground mt-2">
              {canAnalyze ? 'Все фото загружены!' : `Осталось фото: ${4 - completedPhotos}`}
            </p>
          </CardContent>
        </Card>

        {/* Photo Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {carSides.map((side) => (
            <Card key={side.id} className="relative overflow-hidden">
              <CardHeader>
                <CardTitle className="text-lg">{side.name}</CardTitle>
                <CardDescription>{side.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {side.preview ? (
                  <div className="space-y-3">
                    <div className="relative">
                      <img 
                        src={side.preview} 
                        alt={side.name}
                        className="w-full h-40 object-cover rounded-lg"
                      />
                      <div className="absolute top-2 right-2 bg-success rounded-full p-1">
                        <Check className="w-4 h-4 text-success-foreground" />
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => removePhoto(side.id)}
                      className="w-full"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Переснять
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div 
                      className="w-full h-40 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors"
                      onClick={() => fileInputRefs.current[side.id]?.click()}
                    >
                      <Camera className="w-8 h-8 text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground text-center">
                        Нажмите для фото
                      </p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => fileInputRefs.current[side.id]?.click()}
                      className="w-full"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Загрузить фото
                    </Button>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  ref={el => fileInputRefs.current[side.id] = el}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      handleFileSelect(side.id, file);
                    }
                  }}
                />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Analyze Button */}
        {canAnalyze && (
          <Button 
            onClick={handleAnalyze}
            className="w-full h-12 text-lg font-semibold"
            size="lg"
          >
            Анализировать состояние
          </Button>
        )}
      </div>
    </div>
  );
};

export default PhotoCapture;