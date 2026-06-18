#official Python image
FROM python:3.12
# Working directory inside the container
WORKDIR /app
# Copy the current directory contents into the container
COPY . .
# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt
# Expose port
EXPOSE 5000
# Run the Python application
CMD ["python", "app.py"]