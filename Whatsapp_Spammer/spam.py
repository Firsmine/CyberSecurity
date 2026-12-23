import time
import pyautogui as auto

message = "haihaihaii"
repeat = 10

for i in range(repeat):
    auto.typewrite(message)
    auto.press('enter')
    time.sleep(0.1)