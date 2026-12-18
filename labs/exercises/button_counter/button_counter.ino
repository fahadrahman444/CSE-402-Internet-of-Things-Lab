/*
  Arduino Uno R3 - Push Button Counter
  - Push button connected between Pin 7 and GND (Away from Pin 0 RX and Pin 1 TX)
  - Increments on press (1 to 10), then decrements (10 to 0)
  - Prints: "presses:x"
  - Serial speed: 9600 baud
*/

const int buttonPin = 7;       // Using Pin 7 to avoid RX/TX pins (0 and 1)

int counter = 0;               // Press count variable
int stepDirection = 1;         // +1 = count up, -1 = count down
int lastButtonState = HIGH;    // Previous state of button

void setup() {
  Serial.begin(9600);

  // Enable internal pull-up resistor on Pin 7
  pinMode(buttonPin, INPUT_PULLUP);

  Serial.println("Arduino Uno Ready!");
}

void loop() {
  int currentButtonState = digitalRead(buttonPin);

  // Check if button was pressed (HIGH -> LOW)
  if (lastButtonState == HIGH && currentButtonState == LOW) {
    counter += stepDirection;

    // Turn around at 10 (decrement)
    if (counter >= 10) {
      counter = 10;
      stepDirection = -1;
    }
    // Turn around at 0 (increment)
    else if (counter <= 0) {
      counter = 0;
      stepDirection = 1;
    }

    Serial.print("presses:");
    Serial.println(counter);

    delay(200); // Debounce delay
  }

  lastButtonState = currentButtonState;
}
