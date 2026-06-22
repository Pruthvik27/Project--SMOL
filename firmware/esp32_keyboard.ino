#include <EEPROM.h>
#include "USB.h"
#include "USBHIDKeyboard.h"

USBHIDKeyboard Keyboard;

const int ROW_PINS[4] = {4, 5, 6, 7};
const int COL_PINS[4] = {8, 9, 10, 11};
const int THUMB_PINS[4] = {12, 13, 14, 15};

int activeLayer = 0;
bool previousMatrixState[4][4] = {false};
bool previousThumbState[4] = {false};

// New: State tracking for Toggle Layers
int toggledLayer = 0;

unsigned long thumb0PressTime = 0;
bool shiftApplied = false;

const int EEPROM_SIZE = 512;
const int MATRIX_START = 0; 
const int THUMB_START = 200; 

void setup() {
  Serial.begin(115200);
  EEPROM.begin(EEPROM_SIZE);
  Keyboard.begin();
  USB.begin();

  for (int i = 0; i < 4; i++) {
    pinMode(ROW_PINS[i], OUTPUT);
    digitalWrite(ROW_PINS[i], HIGH);
    pinMode(COL_PINS[i], INPUT_PULLUP);
    pinMode(THUMB_PINS[i], INPUT_PULLUP);
  }
}

void loop() {

  parseSerial();

  scanThumbs();

  scanMatrix();

  static int lastBroadcastLayer = -1;

  if (activeLayer != lastBroadcastLayer) {

    Serial.println("LAYER:" + String(activeLayer));

    lastBroadcastLayer = activeLayer;
  }

  delay(5);
}

void parseSerial() {
  if (Serial.available() > 0) {
    String input = Serial.readStringUntil('\n');
    input.trim();

    if (input.startsWith("SET:")) {
      int parts[5];
      int startIndex = 4;
      for(int i=0; i<4; i++){
        int colonIndex = input.indexOf(':', startIndex);
        parts[i] = input.substring(startIndex, colonIndex).toInt();
        startIndex = colonIndex + 1;
      }
      uint8_t keyCode = mapStringToKeyCode(input.substring(startIndex));
      int addr = MATRIX_START + (parts[0] * 32) + (parts[1] * 8) + (parts[2] * 2);
      EEPROM.write(addr, parts[3]);
      EEPROM.write(addr + 1, keyCode);
    }
    else if (input.startsWith("DIR:")) {
      int colon1 = input.indexOf(':', 4);
      int thumbIndex = input.substring(4, colon1).toInt();
      int code = input.substring(colon1 + 1).toInt();
      EEPROM.write(THUMB_START + thumbIndex, code);
    }
    else if (input == "COMMIT") {
      EEPROM.commit();
      Serial.println("EEPROM BULK SAVE SUCCESS");
    }
  }
}

void scanThumbs() {
  activeLayer = 0; 
  
  // Pass 1: Handle presses and toggle states
  for (int i = 0; i < 4; i++) {
    bool isPressed = (digitalRead(THUMB_PINS[i]) == LOW);
    uint8_t action = EEPROM.read(THUMB_START + i);

    if (i == 0 && action == 250) { 
      if (isPressed && !previousThumbState[i]) {
        thumb0PressTime = millis();
        Keyboard.press(KEY_LEFT_SHIFT);
      } else if (!isPressed && previousThumbState[i]) {
        Keyboard.release(KEY_LEFT_SHIFT);
        if (millis() - thumb0PressTime < 200) Keyboard.write(KEY_CAPS_LOCK);
      }
    } 
    else {
      // Toggle Logic (Codes 211, 212, 213)
      if (isPressed && !previousThumbState[i]) {
      	int targetLayer = 0;
	      if (action == 211) targetLayer = 1;
  	    if (action == 212) targetLayer = 2;
  	    if (action == 213) targetLayer = 3;

  	    if (targetLayer != 0) {

    		  if (toggledLayer == targetLayer) {
      			toggledLayer = 0;
    		  } else {
      			toggledLayer = targetLayer;
   		    }
        }
	    }
    }
    previousThumbState[i] = isPressed;
  }

  // Pass 2: Set Active Layer (Toggles first, Holds override)
  activeLayer = toggledLayer;

  for (int i = 0; i < 4; i++) {
    if (previousThumbState[i]) {
      uint8_t action = EEPROM.read(THUMB_START + i);
      if (action == 201) activeLayer = 1;
      if (action == 202) activeLayer = 2;
      if (action == 203) activeLayer = 3;
    }
  }
}

void scanMatrix() {
  for (int r = 0; r < 4; r++) {
    digitalWrite(ROW_PINS[r], LOW);
    for (int c = 0; c < 4; c++) {
      bool isPressed = (digitalRead(COL_PINS[c]) == LOW);
      int mappedCol = 3 -c;
      if (isPressed && !previousMatrixState[r][c]) {
        int addr = MATRIX_START + (activeLayer * 32) + (r * 8) + (mappedCol *2);
        applyModifiers(EEPROM.read(addr), true);
        if (EEPROM.read(addr + 1) != 0) Keyboard.press(EEPROM.read(addr + 1));
      } else if (!isPressed && previousMatrixState[r][c]) {
        int addr = MATRIX_START + (activeLayer * 32) + (r * 8) + (mappedCol * 2);
        if (EEPROM.read(addr + 1) != 0) Keyboard.release(EEPROM.read(addr + 1));
        applyModifiers(EEPROM.read(addr), false);
      }
      previousMatrixState[r][c] = isPressed;
    }
    digitalWrite(ROW_PINS[r], HIGH);
  }
}

void applyModifiers(uint8_t modByte, bool pressMod) {
  if (modByte == 0) return;
  if (pressMod) {
    if (modByte & 1) Keyboard.press(KEY_LEFT_CTRL);
    if (modByte & 2) Keyboard.press(KEY_LEFT_SHIFT);
    if (modByte & 4) Keyboard.press(KEY_LEFT_ALT);
    if (modByte & 8) Keyboard.press(KEY_LEFT_GUI); 
  } else {
    if (modByte & 1) Keyboard.release(KEY_LEFT_CTRL);
    if (modByte & 2) Keyboard.release(KEY_LEFT_SHIFT);
    if (modByte & 4) Keyboard.release(KEY_LEFT_ALT);
    if (modByte & 8) Keyboard.release(KEY_LEFT_GUI);
  }
}

uint8_t mapStringToKeyCode(String val) {
  if (val.length() == 1) {
    char c = val.charAt(0);
    if (c >= 'A' && c <= 'Z') return c + 32; 
    return c;
  }
  if (val == "SPACE") return ' ';
  if (val == "ENTER") return KEY_RETURN;
  if (val == "BACKSPACE") return KEY_BACKSPACE;
  if (val == "TAB") return KEY_TAB;
  if (val == "ESC") return KEY_ESC;
  if (val == "HOME") return KEY_HOME;
  if (val == "END") return KEY_END;
  if (val == "UP") return KEY_UP_ARROW;
  if (val == "DOWN") return KEY_DOWN_ARROW;
  if (val == "LEFT") return KEY_LEFT_ARROW;
  if (val == "RIGHT") return KEY_RIGHT_ARROW;
  if (val == "PGUP") return KEY_PAGE_UP;
  if (val == "PGDN") return KEY_PAGE_DOWN;
  if (val == "DEL") return KEY_DELETE;
  if (val == "INSERT") return KEY_INSERT;
  return 0; 
}