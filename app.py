import sys
import os
import cv2
import numpy as np
import pandas as pd
from ultralytics import YOLO
from PIL import Image

# ========== CONFIG ==========
MODEL_PATH = "best.pt"   # путь к модели
OUTPUT_DIR = "outputs"      # папка для сохранения результатов
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Классы
class_names = {
    0: 'no damage',
    1: 'lost parts',
    2: 'torn',
    3: 'dent',
    4: 'paint scratch',
    5: 'hole',
    6: 'broken glass',
    7: 'broken lamp'
}

# Цвета боксов
class_colors = {
    0: (128, 128, 128),
    1: (0, 128, 255),
    2: (255, 0, 255),
    3: (0, 255, 0),
    4: (0, 140, 255),
    5: (0, 255, 255),
    6: (0, 0, 255),
    7: (255, 165, 0),
}

# Пороги уверенности по классам
thresholds = {
    0: 0.90,
    1: 0.26,
    2: 0.05,
    3: 0.05,
    4: 0.05,
    5: 0.16,
    6: 0.33,
    7: 0.05
}

# ============================

def evaluate_condition(detections):
    """
    detections: список словарей [{Class: "...", Confidence: 0.8}, ...]
    Возвращает категорию: Отлично, Хорошо, Нормально, Не очень, Плохо
    """
    weights = {
        "paint scratch": 1,
        "dent": 1,
        "torn": 2,
        "hole": 2,
        "lost parts": 2,
        "broken glass": 3,
        "broken lamp": 3,
    }

    score = 0
    for d in detections:
        cls = d["Class"]
        score += weights.get(cls, 0)

    if score == 0:
        return "Отлично"
    elif score <= 2:
        return "Хорошо"
    elif score <= 4:
        return "Нормально"
    elif score <= 6:
        return "Не очень"
    else:
        return "Плохо"


def preprocess_image(image_np):
    """Предобработка изображения (контраст + шумоподавление)."""
    image = cv2.cvtColor(image_np, cv2.COLOR_RGB2BGR)
    lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
    cl = clahe.apply(l)
    limg = cv2.merge((cl, a, b))
    enhanced = cv2.cvtColor(limg, cv2.COLOR_LAB2BGR)
    denoised = cv2.fastNlMeansDenoisingColored(enhanced, None, 10, 10, 7, 21)
    return cv2.cvtColor(denoised, cv2.COLOR_BGR2RGB)


def convert_to_yolo_format(boxes_xyxy, image_width, image_height):
    """Конвертирует боксы в YOLO формат [x_center, y_center, w, h]."""
    yolo_boxes = []
    for x1, y1, x2, y2 in boxes_xyxy:
        x_center = (x1 + x2) / 2.0 / image_width
        y_center = (y1 + y2) / 2.0 / image_height
        width = (x2 - x1) / image_width
        height = (y2 - y1) / image_height
        yolo_boxes.append([x_center, y_center, width, height])
    return np.array(yolo_boxes)


def run_detection(image_path, model):
    """Запускает YOLO на одном изображении, возвращает список детекций."""
    img = Image.open(image_path).convert("RGB")
    img_np = np.array(img)

    # Предобработка
    img_np = preprocess_image(img_np)


    # Детекция
    results = model(img_np, augment=True)

    boxes, confs, class_ids = [], [], []
    for r in results:
        boxes.extend(r.boxes.xyxy.cpu().numpy())
        confs.extend(r.boxes.conf.cpu().numpy())
        class_ids.extend(r.boxes.cls.cpu().numpy().astype(int))

    image_height, image_width = img_np.shape[:2]
    yolo_boxes = convert_to_yolo_format(boxes, image_width, image_height)

    full_image = img_np.copy()
    summary_data = []
    yolo_label_lines = []

    for i, (box, conf, cls) in enumerate(zip(boxes, confs, class_ids)):
        if conf < thresholds.get(cls, 0.3):
            continue
        x1, y1, x2, y2 = map(int, box)
        label = f"{class_names[cls]} {conf:.2f}"
        color = class_colors.get(cls, (0, 0, 0))

        # Рисуем жирные боксы
        cv2.rectangle(full_image, (x1, y1), (x2, y2), color, 5)
        cv2.putText(full_image, label, (x1, max(y1 - 10, 10)),
                    cv2.FONT_HERSHEY_SIMPLEX, 1.2, color, 3)

        yolo_coords = yolo_boxes[i]
        summary_data.append({
            "Class": class_names[cls],
            "Confidence": round(float(conf), 3),
            "YOLO [x_center, y_center, w, h]":
                f"[{yolo_coords[0]:.6f}, {yolo_coords[1]:.6f}, {yolo_coords[2]:.6f}, {yolo_coords[3]:.6f}]"
        })
        yolo_line = f"{cls} {' '.join(f'{v:.6f}' for v in yolo_coords)}"
        yolo_label_lines.append(yolo_line)

    # Сохраняем для каждого фото
    base_name = os.path.splitext(os.path.basename(image_path))[0]
    out_img_path = os.path.join(OUTPUT_DIR, f"{base_name}_detected.jpg")
    cv2.imwrite(out_img_path, cv2.cvtColor(full_image, cv2.COLOR_RGB2BGR))

    df = pd.DataFrame(summary_data)
    out_csv_path = os.path.join(OUTPUT_DIR, f"{base_name}_detections.csv")
    df.to_csv(out_csv_path, index=False)

    out_txt_path = os.path.join(OUTPUT_DIR, f"{base_name}.txt")
    with open(out_txt_path, "w") as f:
        f.write("\n".join(yolo_label_lines))

    return summary_data


if __name__ == "__main__":
    import json
    import base64
    from io import BytesIO
    # Читаем изображения из stdin (base64 JSON)
    images_b64 = json.loads(sys.stdin.read())
    images = []
    for img_b64 in images_b64:
        img_bytes = base64.b64decode(img_b64)
        img = Image.open(BytesIO(img_bytes)).convert("RGB")
        images.append(img)

    # Загружаем модель один раз
    model = YOLO(MODEL_PATH)
    model.eval()

    all_detections = []
    # Анализируем каждое изображение
    for idx, img in enumerate(images):
        # Предобработка
        img_np = np.array(img)
        img_np = preprocess_image(img_np)
        # Детекция
        results = model(img_np, augment=True)
        boxes, confs, class_ids = [], [], []
        for r in results:
            boxes.extend(r.boxes.xyxy.cpu().numpy())
            confs.extend(r.boxes.conf.cpu().numpy())
            class_ids.extend(r.boxes.cls.cpu().numpy().astype(int))
        image_height, image_width = img_np.shape[:2]
        yolo_boxes = convert_to_yolo_format(boxes, image_width, image_height)
        for i, (box, conf, cls) in enumerate(zip(boxes, confs, class_ids)):
            if conf < thresholds.get(cls, 0.3):
                continue
            yolo_coords = yolo_boxes[i]
            all_detections.append({
                "Class": class_names[cls],
                "Confidence": round(float(conf), 3),
                "YOLO [x_center, y_center, w, h]":
                    f"[{yolo_coords[0]:.6f}, {yolo_coords[1]:.6f}, {yolo_coords[2]:.6f}, {yolo_coords[3]:.6f}]"
            })

    # Общая оценка авто
    overall_condition = evaluate_condition(all_detections)
    print(overall_condition)
