import os
import time
import pyautogui as auto

folder_script = os.path.dirname(os.path.abspath(__file__))
path_file = os.path.join(folder_script, 'text.txt')
time.sleep(3)
repeat = 5

with open(path_file, 'r') as theFile:
  auto.FAILSAFE = False
  message = theFile.read().strip()
  
  for line in theFile:
    auto.typewrite(line.strip())
    auto.press('enter')
    
for i in range(repeat):
    print(f"{i + 1}. {message}")