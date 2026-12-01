# opencv-python-headless nie wymaga libGL — slim wystarczy
FROM python:3.11-slim

WORKDIR /app

# Systemowe zależności OpenCV (libglib2, libsm nie są potrzebne dla headless,
# ale ffmpeg pozwala cv2 otwierać więcej kodeków wideo)
RUN apt-get update \
 && apt-get install -y --no-install-recommends ffmpeg \
 && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py .

# Katalog na uploady — podmontowany jako volume (ten sam co nextjs)
RUN mkdir -p /app/uploads

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
