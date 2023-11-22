#include <Arduino.h>
#include <WiFi.h>
#include <ESPmDNS.h>
#include <WiFiUdp.h>
#include <ArduinoOTA.h>
#include <SPIFFS.h>
#include <ArduinoJson.h>
#include <WiFiUdp.h>
#include <coap-simple.h>
#include <regex>
#include <AsyncTCP.h>
#include <ESPAsyncWebServer.h>
#include <esp_task_wdt.h>
#include <HTTPClient.h>
#include <DNSServer.h>
#include <SPI.h>
#include "defines.h"
#include <FS.h>

//WiFi connection info
char ssid[25];
char password[25];

const char ssidServer[] = "Master_G2HCQX1WWO";

// Instance for coapclient
WiFiUDP udp;
Coap coap(udp, 1024);

// Instance for DNSServer
DNSServer dnsServer;

// IP e Porta do Servidor
IPAddress ip(192, 168, 1, 69);

// Create AsyncWebServer object on port 80
AsyncWebServer server(80);

IPAddress local_IP(192, 168, 11, 254); // Set your Static IP address
IPAddress gateway(192, 168, 11, 254);  // Set your Gateway IP address
IPAddress subnet(255, 255, 255, 0);

// Allocate the JSON document
StaticJsonDocument<1024> packageCoAP_doc;
StaticJsonDocument<1024> packageHTTP_doc;
StaticJsonDocument<1024> packageSerial_doc;
StaticJsonDocument<4096> spiffs0_doc;
StaticJsonDocument<1024> info_doc;

byte function = 0;
// 1º Byte menos significativo -> 0: Dispositivo sem conexão efetuada com o servidor CoAP 
//                             -> 1: Dispositivo com conexão efetuada com o servidor CoAP

byte err = 0;
// 0x01 -> 0: Sem erros na autenticação com servidor
//      -> 1: Erro na autenticação com servidor

byte war = 0;
// 0x01 -> 0: Sem erros na desserialização do objeto
//      -> 1: Erro na desserialização do objeto

char inputSerial[1024];
char package[1024];

HTTPClient http;

unsigned long previousTime;
unsigned long previousTimeinLoop;
boolean stringComplete = false;

unsigned char flash_wait_for_write = 0;
unsigned long start_time, total_time;

fs::SPIFFSFS SPIFFS0;
fs::SPIFFSFS SPIFFS1;

void resetMode(JsonDocument& _doc);
void infoHandler(char* infoText, unsigned short int firstDelay, unsigned short int secondDelay);
void errorHandler(char* errorText, unsigned short int firstDelay, unsigned short int secondDelay);
void readSpiffsData(fs::SPIFFSFS& SPIFFS, const char *path, JsonDocument& _doc);
bool writeSpiffsData(fs::SPIFFSFS& SPIFFS, const char *path, const JsonDocument& _doc);
bool start_WIFI_MODE_STA(const char *ssid, const char *password);
void start_WIFI_MODE_APSTA(const char *ssid, const char *password = "");
void callback_serverObserver(CoapPacket &packet, IPAddress ip, int port);
void notFound(AsyncWebServerRequest *request);
void requestHTTP(char* serverPath, AsyncWebServerRequest *request);
void startCoAP();
void handleBody_connection(AsyncWebServerRequest *request, uint8_t *data, size_t len, size_t index, size_t total);
void handle_unexpected_events(byte err = 0x00, byte war= 0x00);

void resetMode(JsonDocument& _doc){
    Serial.println("Modo Reset Iníciado");
    digitalWrite(WARNING_LED, 1);
    digitalWrite(ERROR_LED, 1);

    start_WIFI_MODE_APSTA(ssidServer);
    
    _doc["ssid"] = "";
    _doc["password"] = "";
    _doc["refreshDeviceToken"] = "";
    _doc["deviceSessionToken"] = "";
    _doc["deviceAssociationToken"] = "";
    writeSpiffsData(SPIFFS0, "/storage.txt", _doc);

    Serial.println(spiffs0_doc["ssid"].as<String>());
    Serial.println(spiffs0_doc["password"].as<String>());
    Serial.println(spiffs0_doc["deviceID"].as<String>());
    Serial.println(spiffs0_doc["devicePass"].as<String>());
    Serial.println(spiffs0_doc["refreshDeviceToken"].as<String>());
    Serial.println(spiffs0_doc["deviceSessionToken"].as<String>());
    Serial.println(spiffs0_doc["deviceAssociationToken"].as<String>());

    // // VERFICAR A PARTIR DAQUI    
    // // CoAP SERVER|CLIENT
    // startCoAP();  
    
    // HTTP SERVER
    server.on("/connection", HTTP_POST, [](AsyncWebServerRequest *request){}, NULL, handleBody_connection).setFilter(ON_AP_FILTER);
    server.on("/generate_204", HTTP_GET, [](AsyncWebServerRequest *request){
      request->send(204, "text/plain");
    }).setFilter(ON_AP_FILTER);
    server.onNotFound(notFound);
    server.begin();

    digitalWrite(WARNING_LED, 0);
    digitalWrite(ERROR_LED, 0);
}

void infoHandler(char* infoText, unsigned short int firstDelay, unsigned short int secondDelay){
  war=0x00;

  // unsigned short int  -> 0 to 65,535 (2 bytes)
  while(1){ 
    if(digitalRead(RESET_BUTTON) == 1){
      digitalWrite(WARNING_LED, 1);
      delay(firstDelay);
      digitalWrite(WARNING_LED, 0);
      delay(secondDelay);
      Serial.println(infoText);
      if(millis() >= previousTime + 5000){
        resetMode(spiffs0_doc);
        return;
      }
    }else{
      previousTime = millis();
      digitalWrite(WARNING_LED, 1);
      delay(firstDelay);
      digitalWrite(WARNING_LED, 0);
      delay(secondDelay);
      Serial.println(infoText);
    }
  }
}

void errorHandler(char* errorText, unsigned short int firstDelay, unsigned short int secondDelay){
  err=0x00; 
  server.end();
  // unsigned short int  -> 0 to 65,535 (2 bytes)
  while(1){
    digitalWrite(ERROR_LED, 1);
    delay(firstDelay);
    digitalWrite(ERROR_LED, 0);
    delay(secondDelay);
    Serial.println(errorText);
  }
}

// Testada e a funcionar!
void readSpiffsData(fs::SPIFFSFS& SPIFFS, const char *path, JsonDocument& _doc){
  File file = SPIFFS.open(path, "r");

  if(!file){
    handle_unexpected_events(4);
  }

  // Serial.println("File Content:");

  // int i = 0;
  // while (file.available()>0){
  //   littleFS_txt[i] = file.read();
  //   i++;
  //   //Serial.print(spiffs[(i-1)]);   
  // }
  
  DeserializationError error = deserializeJson(_doc, file);

  if (error) {
    handle_unexpected_events(3);
  }

  file.close();
}

// Testada e a funcionar!
bool writeSpiffsData(fs::SPIFFSFS& SPIFFS, const char *path, const JsonDocument& _doc){
  //Open the file
  File file = SPIFFS.open(path, "w");

  if(!file){
    Serial.println("Erro ao abrir o arquivo para escrita");
    return false;
  }
  
  serializeJson(_doc, file);

  // Close the file
  file.close();
  Serial.println("Write successful");
  return true;
}

// Testada e a funcionar!
bool deserializeJSON(JsonDocument& _doc, char *p){
  DeserializationError error = deserializeJson(_doc, p);

  if (error) {
    return false;
  }

  return true;
}

bool begin_WIFI_MODE_STA(const char *ssid, const char *password){
  WiFi.begin(ssid, password);

  // Connection info to WiFi network
  Serial.print(F("Connecting to "));
  Serial.println(ssid);

  previousTime = millis();
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(F("."));
    if(millis() >= previousTime + 10000){ // Se o tempo de espera for de 10s, o programa não envia a resposta HTTP ao cliente.
      Serial.println(F("WiFi not connected"));
      //WiFi.disconnect();
      return false;
    }
    vTaskDelay(100 / portTICK_PERIOD_MS);
    esp_task_wdt_reset(); // Sem esta função é disparado o erro: task_wdt: Task watchdog got triggered. The following tasks did not reset the watchdog 
  }

  Serial.println(F(""));
  Serial.println(F("WiFi connected"));

  // Print the IP address of client
  Serial.println(WiFi.localIP());
  
  return true;
}

bool start_WIFI_MODE_STA(const char *ssid, const char *password){
  WiFi.mode(WIFI_MODE_STA);
  begin_WIFI_MODE_STA(ssid, password);

  previousTime = millis();
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(F("."));
    if(previousTime + 10000 < millis()){ // Se o tempo de espera for de 20s, o programa não envia a resposta HTTP ao cliente.
      Serial.println(F("WiFi not connected"));
      WiFi.disconnect();
      vTaskDelay(100 / portTICK_PERIOD_MS);
      return false;
    }
    vTaskDelay(100 / portTICK_PERIOD_MS);
    esp_task_wdt_reset();
  }

  return true;
}

void start_WIFI_MODE_APSTA(const char *ssid, const char *password){
  WiFi.mode(WIFI_MODE_APSTA);
  WiFi.softAP(ssid, password);
  WiFi.softAPConfig(local_IP, gateway, subnet);

  IPAddress IP = WiFi.softAPIP();
  Serial.print("AP IP address: ");
  Serial.println(IP);

  WiFi.begin();
}

unsigned char flash_get_status(void) {
  unsigned char c;

  digitalWrite(CSPIN, LOW);

  //Read S7-S0
  SPI.transfer(CMD_READ_STATUS_REG1);
  c = SPI.transfer(0x00);

  digitalWrite(CSPIN, HIGH);

  return c;
}

void write_pause(void){
  if (flash_wait_for_write) {
    do {
    } while (flash_get_status() & STAT_WIP);

    flash_wait_for_write = 0;
  }
}

void flash_read_id(uint16_t id[]){
  write_pause();

  //set control register
  SPI.beginTransaction(SPISettings(SPISPEED, MSBFIRST, SPI_MODE0));
  digitalWrite(CSPIN, LOW);
  SPI.transfer(0x9F);
  id[0] = SPI.transfer(0);
  id[1] = SPI.transfer(0);
  id[2] = SPI.transfer(0);
  digitalWrite(CSPIN, HIGH);
  SPI.endTransaction();
}

bool flash_detected() {
  uint16_t id[3] = {0};
  bool detected = false;
  start_time = millis();

  Serial.println("Awiting target to be inserted");

  do {
    flash_read_id(id);
    if (id[0] != 0x00 && id[0] != 0xFF) {
      Serial.println("\nFlash detected!");
      Serial.print("Flsh ID: ");
      Serial.print(id[0], HEX); Serial.print(" "); Serial.print(id[1], HEX);  Serial.print(" ");  Serial.println(id[2], HEX);
      detected = true;
    }
    // Equivalente ao setInterval do nodejs
    if (millis() - start_time >= 2000) {
      Serial.print(".");
      start_time = millis();
    }
    delay(100);
  } while (!detected);

  return detected;
}

void flash_page_program(unsigned char *wbuf, unsigned long address){
  write_pause();

  // Send Write Enable command
  digitalWrite(CSPIN, LOW);
  SPI.transfer(CMD_WRITE_ENABLE);
  digitalWrite(CSPIN, HIGH);

  SPI.beginTransaction(SPISettings(SPISPEED, MSBFIRST, SPI_MODE0));
  digitalWrite(CSPIN, LOW);
  SPI.transfer(CMD_PAGE_PROGRAM);
  // Send the 3 byte address
  SPI.transfer((address >> 16) & 0xFF);
  SPI.transfer((address >> 8) & 0xFF);
  SPI.transfer(address & 0xFF);

  // Now write 256 bytes to the page
  for (uint16_t i = 0; i < 256; i++) {
    SPI.transfer(*wbuf++);
  }

  digitalWrite(CSPIN, HIGH);
  SPI.endTransaction();

  // Indicate that next I/O must wait for this write to finish
  flash_wait_for_write = 1;
}

void flash_erase_sector_at_address(unsigned long address){
  write_pause();

  // Send Write Enable command
  digitalWrite(CSPIN, LOW);
  SPI.transfer(CMD_WRITE_ENABLE);
  digitalWrite(CSPIN, HIGH);

  digitalWrite(CSPIN, LOW);
  SPI.transfer(CMD_SECTOR_ERASE);

  SPI.transfer((address >> 16) & 0xff);
  SPI.transfer((address >> 8) & 0xff);
  SPI.transfer(address & 0xff);
  digitalWrite(CSPIN, HIGH);

  // Indicate that next I/O must wait for this write to finish
  flash_wait_for_write = 1;
}

void flash_binary(const char *path, unsigned long address) {
  int sector_size = 4096;
  int page_step = 256; //each page has 256 bytes
  unsigned long offset = 0;
  uint8_t *rbuf = (uint8_t *) malloc(BUFFERSIZE);
  uint8_t *verify = (uint8_t *) malloc(BUFFERSIZE);
  if (rbuf == NULL) Serial.println("Buffer is NULL");
  if (verify == NULL) Serial.println("Buffer is NULL");

  for (int k = 0; k < 4096; k++) rbuf[k] = k;

  Serial.printf("\n\nOpening file %s from SPIFFS1", path);
  File file = SPIFFS1.open(path);

  if (!file || file.isDirectory()) {
    Serial.println("- failed to open file for reading");
    return;
  }
  else {
    Serial.print("\nFile opened. Proceding to writing binaries");
  }

  unsigned long fileSize = file.size();
  int chunkSize = 4096;
  unsigned long numberOfChunks = (fileSize / chunkSize) + 1;
  unsigned long remainingChunks = fileSize;

  //move pointer to begging of file
  file.seek(0);

  //proceed to writing the file into flash one chunk at a time
  for (unsigned long i = 1; i <= numberOfChunks; i++) {

    if (remainingChunks - chunkSize < 0) { // 284 000 - 4096 -> FALSE
      chunkSize = remainingChunks;
    }

    if (i == numberOfChunks) 
      file.read(rbuf, fileSize % 4096); // ATUA NO ULTIMO CICLO DO FOR
    else
      file.read(rbuf, 4096);

    remainingChunks = remainingChunks - chunkSize;

    //erase the sector before writing to it
    flash_erase_sector_at_address(address);

    uint8_t *rbuf_address = rbuf; //APAGAR?

    for (unsigned long q = address, offset = 0; q < address + sector_size; q += page_step, offset += 256) {
      rbuf_address = rbuf + offset;
      flash_page_program(rbuf_address, q);
    }
    
    //jump to the next sector
    address += sector_size;
  }

  //close file
  file.close();
}

void listDir(fs::FS &fs, const char * dirname, uint8_t levels) {
  Serial.printf("Listing directory: %s\r\n", dirname);

  File root = fs.open(dirname);
  if (!root) {
    Serial.println("- failed to open directory");
    return;
  }
  if (!root.isDirectory()) {
    Serial.println(" - not a directory");
    return;
  }

  File file = root.openNextFile();
  while (file) {
    if (file.isDirectory()) {
      Serial.print("  DIR : ");
      Serial.println(file.name());
      if (levels) {
        listDir(fs, file.name(), levels - 1);
      }
    } else {
      Serial.print("  FILE: ");
      Serial.print(file.name());
      Serial.print("\tSIZE: ");
      Serial.println(file.size());
    }
    file = root.openNextFile();
  }
}

enum FirmwareLanguage {
  arduino,
  micropython,
  espressif,
  espruino
};

FirmwareLanguage firmwareLanguageFromString(const char* str) {
  if (strcmp(str, "arduino") == 0) {
    return arduino;
  } else if (strcmp(str, "micropython") == 0) {
    return micropython;
  } else if (strcmp(str, "espruino") == 0) {
    return espruino;
  } else if (strcmp(str, "espressif") == 0) {
    return espruino;
  } else {
    return FirmwareLanguage(-1);
  }
}

void flashMemory(){
  if(!SPIFFS1.begin(true, "/spiffs1", 10U, "spiffs1")){
    handle_unexpected_events(2);
  }

  //disable target
  digitalWrite(CPU, LOW);
  digitalWrite(UPLOAD_ENABLE, HIGH);
  delay(10);

  readSpiffsData(SPIFFS1, "/info.txt", info_doc);
  
  if (flash_detected()) {
    Serial.println("\nEnabling target");
    delay(1000);

    start_time = millis();
    total_time = millis();

    Serial.println("\nFlash programming started. DO NOT REMOVE THE TARGET!");
    delay(1000);

    switch(firmwareLanguageFromString(info_doc["firmwareLanguage"].as<const char*>())){
      case arduino:
        flash_binary("/bootloader.bin", 0x1000);
        Serial.printf("\nBootloader written in %u ms", millis() - start_time);

        start_time = millis();
        flash_binary("/partitions_singleapp.bin", 0x8000);
        Serial.printf("\nPartitions written in %u ms", millis() - start_time);

        start_time = millis();
        flash_binary("/firmware.bin", 0x10000);
        break;
      case micropython:
        flash_binary("/firmware.bin", 0x1000);
        Serial.printf("\nBootloader written in %u ms", millis() - start_time);
        break;
      case espruino:
        flash_binary("/bootloader.bin", 0x1000);
        Serial.printf("\nBootloader written in %u ms", millis() - start_time);

        start_time = millis();
        flash_binary("/partitions_singleapp.bin", 0x8000);
        Serial.printf("\nPartitions written in %u ms", millis() - start_time);

        start_time = millis();
        flash_binary("/firmware.bin", 0x10000);
        break;
      default:
        Serial.println("Linguagem Inválida");
        break;
    }

    Serial.printf("\nFirmware written in %u ms", millis() - start_time);

    Serial.printf("\n Total time: %u ms", millis() - total_time);

    Serial.println("\nEnabling target");
  }

  digitalWrite(UPLOAD_ENABLE, LOW);
  digitalWrite(CPU, HIGH);
  SPIFFS1.end();
  delay(1000);
}


// CoAP
void callback_response(CoapPacket &packet, IPAddress ip, int port){
  //Serial.println("[Coap Response got]");
  
  char p[packet.payloadlen + 1];
  memcpy(p, packet.payload, packet.payloadlen); 
  p[packet.payloadlen] = NULL;
  Serial.println(p);

  if(!deserializeJSON(packageCoAP_doc, p)){
    war=0x01;
    return;
  }

  if(packageCoAP_doc["url"] == "/connection_device" && packageCoAP_doc["responseCode"] == 0x00){ // Autenticação efetuado com sucesso -> 0x00
    spiffs0_doc["deviceSessionToken"] = packageCoAP_doc["sessionToken"];
    spiffs0_doc["refreshDeviceToken"] = packageCoAP_doc["refreshDeviceToken"]["id"];
    
    if(!writeSpiffsData(SPIFFS0, "/storage.txt", spiffs0_doc)){
      war=0x02;
      return;
    }

    function = function | 0x01; // Dispositivo com conexão efetuada com o servidor CoAP     

  }else if(packageCoAP_doc["url"] == "/connection_device" && packageCoAP_doc["responseCode"] == 0x01){
    Serial.println("Token validado!");
    function = function | 0x01;
  } else if(packageCoAP_doc["url"] == "/connection_device" && packageCoAP_doc["responseCode"] == 0x129){ // Token Inválido
    sprintf(package, "{'id':'%s','password':'%s'}", spiffs0_doc["deviceID"].as<const char*>(), spiffs0_doc["devicePass"].as<const char*>());
    coap.observe(ip, CoAP_CON_PORT, "connection_device", package, strlen(package));
  } else if(packageCoAP_doc["url"] == "/connection_device" && packageCoAP_doc["responseCode"] == 0x131){ // Incorret Username
    handle_unexpected_events(0, 1);
  } else if(packageCoAP_doc["url"] == "/connection_device" && packageCoAP_doc["responseCode"] == 0x132){ // Incorret Password
    handle_unexpected_events(0, 1);
  }else{
    Serial.println("[INVALID CoAP RESPONSE] Reposta recebida do servidor CoAP inválida");
  }
}

void callback_serverObserver(CoapPacket &packet, IPAddress ip, int port) {
  Serial.println("[connection_device Route]");
  
  // send response
  char p[packet.payloadlen + 1];
  memcpy(p, packet.payload, packet.payloadlen);
  p[packet.payloadlen] = NULL;
  
  Serial.println(p);

  if(!deserializeJSON(packageCoAP_doc, p)){
    war=0x01;
    return;
  }
  
  coap.sendResponse(ip, port, packet.messageid, NULL, 0, COAP_EMPTY_MESSAGE, COAP_NONE, NULL, 0);
}

void callback_dataExchange_MasterToSlave(CoapPacket &packet, IPAddress ip, int port) {
  Serial.println("[connection_device Route]");
  
  // send response
  char p[packet.payloadlen + 1];
  memcpy(p, packet.payload, packet.payloadlen);
  p[packet.payloadlen] = NULL;

  if(!deserializeJSON(packageSerial_doc, p)){
    war=0x01;
    return;
  }
  
  Serial.println(packageSerial_doc["content"].as<String>());
  Serial2.println(packageSerial_doc["content"].as<String>());
  coap.sendResponse(ip, port, packet.messageid, NULL, 0, COAP_EMPTY_MESSAGE, COAP_NONE, NULL, 0);
}

void notFound(AsyncWebServerRequest *request) {
  request->send(404, "text/plain", "{\"message\":\"Route not found\"}");
}

void requestHTTP(char* serverPath, AsyncWebServerRequest *request){
  IPAddress clientIP = request->client()->remoteIP();
  Serial.println(clientIP.toString() + ":3030");

  http.begin("http://" + clientIP.toString() + ":3030");
  http.addHeader("Content-Type", "application/json");
  int httpResponseCode = http.POST("{\"message\":\"Connection not successful. Unable to connect to the wifi network.\"}");
  http.end();
}

void startCoAP(){
  // CoAP SERVER|CLIENT
  coap.server(callback_serverObserver, "");   // add server url endpoints.
  coap.server(callback_dataExchange_MasterToSlave, "data_exchange_user-to-device");
  coap.response(callback_response);           // Setup Response Callback
  coap.start();                               // start coap client
}

// Não posso "bloquear" esta função
void handleBody_connection(AsyncWebServerRequest *request, uint8_t *data, size_t len, size_t index, size_t total){
  char p[len];
  
  memcpy(p, data, len);
  Serial.println(p);

  if(!deserializeJSON(packageHTTP_doc, p)){
    war=0x01;
    request->send(400, "application/json", "{\"message\":\"Ocorreu um erro na desserialização do objeto. Tente novamente mais tarde. Se o problema persistir, entre em contacto com os serviços técnicos.\"}");
    Serial.println("[DESERIALIZING] Association with device not successful. An error occurred while deserializing the object, check the request body parameters.");
    return;
  }

  if(!packageHTTP_doc.containsKey("ssid") || !packageHTTP_doc.containsKey("password") || !packageHTTP_doc.containsKey("deviceAssociationToken") || packageHTTP_doc["ssid"] == "" || packageHTTP_doc["deviceAssociationToken"] == ""){
    request->send(400, "application/json", "{\"message\":\"Parâmetros de configuração inválidos ou em falta. Tente novamente mais tarde. Se o problema persistir, entre em contacto com os serviços técnicos.\"}");
    Serial.println("[PARAMS CONFIG] One or more of the parameters sent by the user are invalid or missing");
    return;
  }

  spiffs0_doc["ssid"] = packageHTTP_doc["ssid"];
  spiffs0_doc["password"] = packageHTTP_doc["password"];
  spiffs0_doc["deviceAssociationToken"] = packageHTTP_doc["deviceAssociationToken"];

  if(begin_WIFI_MODE_STA(packageHTTP_doc["ssid"], packageHTTP_doc["password"])){
    sprintf(package, "{'id':'%s','password':'%s', 'deviceAssociationToken': '%s'}", spiffs0_doc["deviceID"].as<const char*>(), spiffs0_doc["devicePass"].as<const char*>(), spiffs0_doc["deviceAssociationToken"].as<const char*>());
    coap.observe(ip, CoAP_CON_PORT, "connection_device", package, strlen(package));

    previousTime = millis();
    while((function & 0x01) != 1){
      Serial.print(F("."));

      if(err == 0x01){
        request->send(500, "application/json", "{\"message\":\"A autenticação com o servidor não foi bem-sucedida. Tente novamente mais tarde. Se o problema persistir, entre em contacto com os serviços técnicos.\"}");
        Serial.println("[CoAP AUTH] Connection not successful. Authentication with the CoAP server failed (incorrect username or password).");
        return;
      }else if(war == 0x01){
        request->send(500, "application/json", "{\"message\":\"Ocorreu um erro de desserialização com o servidor. Tente novamente mais tarde. Se o problema persistir, entre em contacto com os serviços técnicos.\"}");
        Serial.println("[CoAP DESERIALIZING] Connection not successful. An error occurred while deserializing the object, check the request body parameters.");        
        return;
      }else if(war == 0x02){
        request->send(500, "application/json", "{\"message\":\"Ocorreu um erro na gravação dos dados na memória. Tente novamente mais tarde. Se o problema persistir, entre em contacto com os serviços técnicos.\"}");
        Serial.println("[CoAP MEMORY FLASH] Connection not successful. There was an error writing to the extra flash.");        
        return;
      }else if(previousTime + 10000 < millis()){ 
        WiFi.disconnect(); // Desconecta-se da rede WiFi
        request->send(400, "application/json", "{\"message\":\"A conexão com o servidor CoAP não foi bem-sucedida (timeout). Se o problema persistir, entre em contacto com os serviços técnicos.\"}");
        Serial.println("Connection not successful. The connection to the wifi network was successful, but connection with CoAP server not successful (timeout connection)");
        return;
      }

      coap.loop();
      vTaskDelay(100 / portTICK_PERIOD_MS);
      esp_task_wdt_reset(); // prevent wdt to kill the process
    }

    request->send(201, "application/json", "{\"message\":\"Dispositivo registado na sua conta com sucesso!\"}");
    Serial.println("Successful connection with wifi network and CoAP server");
  }else{
    request->send(400, "application/json", "{\"message\":\"Não foi possivel conectar com a rede WiFi. Para configurar uma nova rede, faça o reset ao dispositivo.\"}");
    Serial.println("[WIFI CON Failed] Connection not successful. Unable to connect to the wifi network.");
  }
}

void start_OTA(){
    ArduinoOTA.onStart([]() {
      String type;
      if (ArduinoOTA.getCommand() == U_FLASH)
        type = "sketch";
      else // U_SPIFFS
        type = "filesystem";

      // NOTE: if updating SPIFFS this would be the place to unmount SPIFFS using SPIFFS.end()
      Serial.println("Start updating " + type);
    })
    .onEnd([]() {
      flashMemory();         
      Serial.println("\nEnd");
    })
    .onProgress([](unsigned int progress, unsigned int total) {
      Serial.printf("Progress: %u%%\r", (progress / (total / 100)));
    })
    .onError([](ota_error_t error) {
      Serial.printf("Error[%u]: ", error);
      if (error == OTA_AUTH_ERROR) Serial.println("Auth Failed");
      else if (error == OTA_BEGIN_ERROR) Serial.println("Begin Failed");
      else if (error == OTA_CONNECT_ERROR) Serial.println("Connect Failed");
      else if (error == OTA_RECEIVE_ERROR) Serial.println("Receive Failed");
      else if (error == OTA_END_ERROR) Serial.println("End Failed");
    });

  ArduinoOTA.setPartitionLabel("spiffs1");
  ArduinoOTA.begin();
}

void handle_unexpected_events(byte err, byte war){
  switch (err){
    case 1:
      errorHandler("[ERROR CoAP SERVER] Password de autenticação incorreta", 2000, 500);
      break;
    case 2:
      errorHandler("[ERROR SPIFFS] Ocorreu um erro durante a montagem do SPIFFS", 1000, 1000); 
      break;
    case 3:
      errorHandler("[DESERIALIZE JSON] Ocorreu um erro na deserialização do objeto", 1000, 1000);
      break;
    case 4:
      errorHandler("[READ SPIFFS] Ocorreu um erro ao abrir o arquivo spiffs", 1000, 1000);
      break;
    case 5:
      errorHandler("[WRITE SPIFFS] Ocorreu um erro ao abrir o arquivo spiffs", 1000, 1000);
      break;
  }

  switch (war){
    case 1:
      infoHandler("[CoAP CON FAILED] Não foi possivel conectar ao servidor CoAP", 2000, 500);
      break;
    case 2:
      infoHandler("[WIFI CON FAILED] Não foi possivel conectar com a rede WiFi. Para configurar uma nova rede, faça reset ao dispositivo.", 1000, 1000);
      break;
    case 3:
      infoHandler("[WIFI CREDENTIALS NOT FOUND] Nenhuma rede WiFi guardada na memória interna. Dispositivo deve ser colocado em modo reset.", 1000, 1000);
      break;
  }
}

void serialEventRun() {
  int i = 0;
  int size = Serial2.available();
  //Serial.println(size);
  while(Serial2.available()){
    // // add it to the inputString:
    inputSerial[i++] = (char)Serial2.read();

    if(inputSerial[i-2] == '\r' && inputSerial[i-1] == '\n'){
      inputSerial[i-2] = '\0';
      stringComplete = true;
    }else if(i == size){
      inputSerial[size] = '\0';
      stringComplete = true;
    }
  }
}

void setup() {
  pinMode(ERROR_LED, OUTPUT);
  pinMode(WARNING_LED, OUTPUT);
  pinMode(RESET_BUTTON, INPUT);

  pinMode(CPU, OUTPUT);
  pinMode(UPLOAD_ENABLE, OUTPUT);
  pinMode(CSPIN, OUTPUT);
  pinMode(MISO, INPUT);
  pinMode(MOSI, OUTPUT);
  pinMode(SCK, OUTPUT);

  digitalWrite(ERROR_LED, LOW);
  digitalWrite(WARNING_LED, LOW);

  digitalWrite(CSPIN, LOW);
  digitalWrite(MISO, LOW);
  digitalWrite(MOSI, LOW);
  digitalWrite(SCK, LOW);
  digitalWrite(CPU, HIGH);
  digitalWrite(UPLOAD_ENABLE, LOW);

  Serial.begin(115200);  // Start serial port
  SPI.begin(SCK, MISO, MOSI, CSPIN); // sck, miso, mosi, ss (ss can be any GPIO)

  if(!SPIFFS0.begin(true, "/spiffs0", 10U, "spiffs0")){
    handle_unexpected_events(2);
  }

  if(!SPIFFS1.begin(true, "/spiffs1", 10U, "spiffs1")){
    handle_unexpected_events(2);
  }
  
  Serial.print("Tamanho total da partição SPIFFS0: ");
  Serial.println(SPIFFS0.totalBytes());
  Serial.print("Tamanho total da partição SPIFFS1: ");
  Serial.println(SPIFFS1.totalBytes());
  
  Serial.print("Espaço usado na partição SPIFFS0: ");
  Serial.println(SPIFFS0.usedBytes());
  Serial.print("Espaço usado na partição SPIFFS1: ");
  Serial.println(SPIFFS1.usedBytes());

  Serial.println("Arquivos na Partição: SPIFFS 0");
  listDir(SPIFFS0, "/", 0);

  Serial.println();

  Serial.println("Arquivos na Partição: SPIFFS 1");
  listDir(SPIFFS1, "/", 0);
  SPIFFS1.end();

  readSpiffsData(SPIFFS0, "/storage.txt", spiffs0_doc);

  Serial.println(spiffs0_doc["ssid"].as<String>());
  Serial.println(spiffs0_doc["password"].as<String>());
  Serial.println(spiffs0_doc["deviceID"].as<String>());
  Serial.println(spiffs0_doc["devicePass"].as<String>());
  Serial.println(spiffs0_doc["refreshDeviceToken"].as<String>());
  Serial.println(spiffs0_doc["deviceSessionToken"].as<String>());
  Serial.println(spiffs0_doc["deviceAssociationToken"].as<String>());
  
  WiFi.mode(WIFI_STA); // Obrigatório (sem esta instrução o coap não é iniciado)
  startCoAP();         // CoAP SERVER|CLIENT
  start_OTA();

  dnsServer.setTTL(300);
  dnsServer.setErrorReplyCode(DNSReplyCode::ServerFailure);
  dnsServer.start(DNS_PORT, DNS_URL, local_IP);

  // Autenticação do dispositivo
  if(spiffs0_doc["ssid"] != ""){
    if(start_WIFI_MODE_STA(spiffs0_doc["ssid"], spiffs0_doc["password"])){
      if(spiffs0_doc["deviceSessionToken"] != ""){  // Com token de autenticação
        sprintf(package, "{'sessionToken':'%s'}", spiffs0_doc["deviceSessionToken"].as<const char*>());
        Serial.println(package);
        coap.observe(ip, CoAP_CON_PORT, "connection_device", package, strlen(package));
      }else{  // Sem token de autenticação
        sprintf(package, "{'id':'%s','password':'%s'}", spiffs0_doc["deviceID"].as<const char*>(), spiffs0_doc["devicePass"].as<const char*>());
        coap.observe(ip, CoAP_CON_PORT, "connection_device", package, strlen(package));
      }

      previousTime = millis();
      Serial.print(F("Connecting to CoAP Server..."));
      while((function & 0x01) != 1){
        Serial.print(F("."));
        if(previousTime + 10000 < millis()){ // aumentar para 15 segundos? 
          handle_unexpected_events(0, 1);
        }
        coap.loop();
        delay(100);
      }
    }else{
      handle_unexpected_events(0, 2);
    }
  }else{
    handle_unexpected_events(0, 3);
  }

  // Inicia o serial2 no fim do setup para o serial buffer não encher.
  Serial2.setRxBufferSize(SERIAL_SIZE_RX); // Tem que ser declarado antes do Serial2.begin
  Serial2.setTxBufferSize(SERIAL_SIZE_TX);
  Serial2.begin(115200, SERIAL_8N1, RXD2, TXD2); 
  // Caso o baud seja maior que 500000, o esp master entrará num loop infinito sempre que o esp slave receber o firmware do espruino.
  // Caso o baud seja maior que 115200, o esp master não irá conseguir fazer update ao esp slave (só no caso do firmware do esp slave ser o binário do espruino)
}

void loop() {
  if((function & 0x01) == 1){
    ArduinoOTA.handle();
    coap.loop();
    delay(50);
  }else if((function & 0x00) == 0){
    dnsServer.processNextRequest();
    delay(50);
  }
  
  // EVENT SERIAL SLAVE -> MASTER
  if (stringComplete) {
    sprintf(package, "{'deviceId':'%s','content':'%s'}", spiffs0_doc["deviceID"].as<const char*>(), inputSerial);
  
    Serial.println(package);
    coap.post(ip, CoAP_DATA_PORT, "data_exchange_device-to-user", package, strlen(package));

    inputSerial[0] = '\0';
    stringComplete = false;
  }
  
  previousTimeinLoop = millis();

  while(digitalRead(RESET_BUTTON) == 1){
    if(millis() >= previousTimeinLoop + 5000){
      resetMode(spiffs0_doc);
    }
    delay(10);
  }

  delay(50);
}
