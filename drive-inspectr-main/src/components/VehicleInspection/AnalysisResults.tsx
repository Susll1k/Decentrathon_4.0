import { CheckCircle, AlertCircle, XCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AnalysisResultsProps {
  condition: string;
  onStartOver: () => void;
}

const getConditionIcon = (condition: string) => {
  switch (condition.toLowerCase()) {
    case 'отлично':
      return <CheckCircle className="w-8 h-8 text-success" />;
    case 'хорошо':
    case 'нормально':
      return <AlertCircle className="w-8 h-8 text-warning" />;
    default:
      return <XCircle className="w-8 h-8 text-destructive" />;
  }
};

const getConditionColor = (condition: string) => {
  switch (condition.toLowerCase()) {
    case 'отлично':
      return 'bg-success/10 text-success border-success/20';
    case 'хорошо':
      return 'bg-primary/10 text-primary border-primary/20';
    case 'нормально':
      return 'bg-warning/10 text-warning border-warning/20';
    case 'не очень':
      return 'bg-destructive/10 text-destructive border-destructive/20';
    case 'плохо':
      return 'bg-destructive/20 text-destructive border-destructive/30';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const getConditionDescription = (condition: string) => {
  switch (condition.toLowerCase()) {
    case 'отлично':
      return 'Автомобиль в превосходном состоянии. Повреждения не обнаружены.';
    case 'хорошо':
      return 'Автомобиль в хорошем состоянии. Незначительные дефекты не критичны.';
    case 'нормально':
      return 'Автомобиль в удовлетворительном состоянии. Есть заметные повреждения.';
    case 'не очень':
      return 'Автомобиль требует внимания. Обнаружены серьезные повреждения.';
    case 'плохо':
      return 'Автомобиль в плохом состоянии. Необходим ремонт перед работой.';
    default:
      return 'Не удалось определить состояние автомобиля.';
  }
};

const canStartWorking = (condition: string) => {
  return ['отлично', 'хорошо', 'нормально', 'не очень'].includes(condition.toLowerCase());
};

const AnalysisResults = ({ condition, onStartOver }: AnalysisResultsProps) => {
  const allowedToWork = canStartWorking(condition);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        {/* Result Header */}
        <div className="text-center space-y-4">
          <div className="mx-auto w-20 h-20 bg-muted/10 rounded-full flex items-center justify-center">
            {getConditionIcon(condition)}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Инспекция завершена</h1>
            <p className="text-muted-foreground mt-2">
              Результат анализа состояния автомобиля
            </p>
          </div>
        </div>

        {/* Result Card */}
        <Card className="text-center">
          <CardHeader>
            <CardTitle className="flex items-center justify-center gap-2">
              Оценка состояния
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Badge 
              variant="outline" 
              className={`px-4 py-2 text-lg font-semibold ${getConditionColor(condition)}`}
            >
              {condition}
            </Badge>
            <p className="text-muted-foreground">
              {getConditionDescription(condition)}
            </p>
          </CardContent>
        </Card>

        {/* Status Card */}
        <Card className={`border-2 ${allowedToWork ? 'border-success/30 bg-success/5' : 'border-destructive/30 bg-destructive/5'}`}>
          <CardHeader>
            <CardTitle className={`flex items-center gap-2 ${allowedToWork ? 'text-success' : 'text-destructive'}`}>
              {allowedToWork ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Допущен к работе
                </>
              ) : (
                <>
                  <XCircle className="w-5 h-5" />
                  Не допущен к работе
                </>
              )}
            </CardTitle>
            <CardDescription>
              {allowedToWork 
                ? 'Вы можете начать принимать заказы' 
                : 'Необходимо устранить повреждения и пройти инспекцию повторно'
              }
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          {allowedToWork ? (
            <Button 
              className="w-full h-12 text-lg font-semibold"
              size="lg"
            >
              Начать работу
            </Button>
          ) : (
            <Button 
              variant="outline"
              className="w-full h-12 text-lg font-semibold"
              size="lg"
              disabled
            >
              Устраните повреждения
            </Button>
          )}
          
          <Button 
            variant="outline"
            onClick={onStartOver}
            className="w-full"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Пройти инспекцию заново
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;