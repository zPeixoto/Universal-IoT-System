#include <Arduino.h>

#define RXD2 16
#define TXD2 17

unsigned long previousTime;

void setup() {
  //Serial2.setTxBufferSize(1024);
  Serial2.setRxBufferSize(1024);
  Serial2.begin(2000000, SERIAL_8N1, RXD2, TXD2);
  Serial.begin(115200);
}

void loop() {
  while(Serial2.available() != 0){
    Serial.print((char) Serial2.read());
  }

  if(millis() > previousTime + 2000){
    Serial2.println("Estou só a testar!!!");
    previousTime = millis();
  }
  delay(100);
}

//  Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!!Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!!Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!!Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!!Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!!Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!!Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!! Estou só a testar!!!
