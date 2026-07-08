@echo off
echo Reversing port 5000 for connected device...
adb reverse --remove-all
adb reverse tcp:5000 tcp:5000

echo Starting Flask server on localhost:5000
cd "first full stack\backend"
python app.py

pause
