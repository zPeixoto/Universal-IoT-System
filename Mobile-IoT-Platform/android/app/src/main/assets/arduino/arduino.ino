#define RXD2 16
#define TXD2 17

void setup() {
  Serial.begin(115200);
  Serial2.begin(115200, SERIAL_8N1, RXD2, TXD2);
}

void loop() {
  Serial.println("Firmware Arduirno");
  Serial2.println("Firmware Arduirno");
  delay(1000);
}
