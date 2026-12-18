/*
  Blink
  Turns an LED on for one second, then off for one second, repeatedly.
*/

// LED_BUILTIN refers to the onboard LED pin (Pin 13 on most Arduino boards)
const int ledPin = LED_BUILTIN;

void setup() {
  // Initialize the digital pin as an output.
  pinMode(ledPin, OUTPUT);
}

void loop() {
  digitalWrite(ledPin, HIGH);   // Turn the LED on (HIGH is the voltage level)
  delay(1000);                  // Wait for 1000 milliseconds (1 second)
  digitalWrite(ledPin, LOW);    // Turn the LED off by making the voltage LOW
  delay(1000);                  // Wait for a second
}
