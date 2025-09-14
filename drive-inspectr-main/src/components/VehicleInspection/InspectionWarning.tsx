import { AlertTriangle, Camera, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface InspectionWarningProps {
  onStartInspection: () => void;
}

const InspectionWarning = ({ onStartInspection }: InspectionWarningProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 bg-warning/10 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-10 h-10 text-warning" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Инспекция автомобиля</h1>
            <p className="text-muted-foreground mt-2">
              Обязательна для начала работы
            </p>
          </div>
        </div>

        {/* Warning Card */}
        <Card className="border-warning/20 bg-warning/5">
          <CardHeader>
            <CardTitle className="text-warning flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Важно!
            </CardTitle>
            <CardDescription>
              Без прохождения инспекции вы не можете выйти на работу. 
              Сделайте четкие фото всех сторон автомобиля.
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Requirements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-primary" />
              Требования к фото
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-success mt-0.5" />
              <div>
                <p className="font-medium">Четыре стороны автомобиля</p>
                <p className="text-sm text-muted-foreground">Передняя, задняя, левая и правая части</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-success mt-0.5" />
              <div>
                <p className="font-medium">Хорошее освещение</p>
                <p className="text-sm text-muted-foreground">Все детали должны быть четко видны</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-success mt-0.5" />
              <div>
                <p className="font-medium">Полный кадр</p>
                <p className="text-sm text-muted-foreground">Автомобиль должен полностью помещаться в кадре</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Start Button */}
        <Button 
          onClick={onStartInspection}
          className="w-full h-12 text-lg font-semibold"
          size="lg"
        >
          Начать инспекцию
        </Button>
      </div>
    </div>
  );
};

export default InspectionWarning;