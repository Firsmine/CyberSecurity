import time
import pyautogui as auto

while True:
  print("\nWARNING SPAMMER!")
  
  if input(f"\nAre you sure wanna use it? (y/n): ").lower() != "y":
    print("\nProgram Ended.\n")
    break
  
  message = input("Message: ")
  try:
    repeat = int(input("repeat: "))
  except ValueError:
    print(">>> Please enter a valid number.")
    continue
  
  print('\nOpen your chat application!')
  print('\nWARNING SPAM IN')
  for i in range(3, 0, -1):
    print(i)
    time.sleep(1)

  for i in range(repeat):
    auto.typewrite(message)
    auto.press('enter')
    time.sleep(0.1)
    
  if input(f"\nTry with another message? (y/n): ").lower() != "y":
    print("\nProgram Ended.\n")
    break