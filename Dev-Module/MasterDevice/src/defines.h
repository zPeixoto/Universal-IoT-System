#define RESET_BUTTON 14
#define ERROR_LED 26
#define WARNING_LED 25

#define DNS_PORT 53
#define CoAP_CON_PORT 5683
#define CoAP_DATA_PORT 5684

#define RXD2 16
#define TXD2 17

#define SERIAL_SIZE_RX 1024
#define SERIAL_SIZE_TX 1024

#define DNS_URL "www.connectivitycheck.gstatic.com"


//SPI Flash constants
#define SPISPEED 40000000
#define CPU 32
#define UPLOAD_ENABLE 33
#define CSPIN 5
#define MISO 19 // DI
#define MOSI 23 // DO
#define SCK 18

#define STAT_WIP 1
#define STAT_WEL 2

#define CMD_PAGE_PROGRAM        0x02 // Page Program -> 02h
 
#define CMD_READ_DATA           0x03 // Read Data -> 03h
#define CMD_READ_HIGH_SPEED     0x0B // Fast Read -> 0Bh 
 
#define CMD_WRITE_DISABLE       0x04 // Write Disable -> 04h 
#define CMD_WRITE_ENABLE        0x06 // Write Enable -> 06h 

#define CMD_WRITE_STATUS_REG1   0x01 // Write Status Register-1 -> 01h
#define CMD_WRITE_STATUS_REG2   0x31 // Write Status Register-1 -> 31h
#define CMD_WRITE_STATUS_REG3   0x11 // Write Status Register-1 -> 11h
#define CMD_READ_STATUS_REG1    0x05 // Read Status Register-1 -> 05h 
#define CMD_READ_STATUS_REG2    0x35 // Read Status Register-2 -> 35h
#define CMD_READ_STATUS_REG3    0x15 // Read Status Register-2 -> 15h
 
#define CMD_SECTOR_ERASE        0x20 // Sector Erase (4KB) -> 20h
#define CMD_BLOCK32K_ERASE      0x52 // Block Erase (32KB) -> 52h
#define CMD_BLOCK64K_ERASE      0xD8 // Block Erase (64KB) -> D8h
 
#define CMD_READ_ID             0x9F // JEDEC ID -> 9Fh
#define CMD_READ_UNIQUE_ID      0x4B // Read Unique ID -> 4Bh
#define CMD_READ_DEVICE_ID      0x90 // Manufacturer/Device ID -> 90h 
#define CMD_RELEASE_POWER_DOWN  0xAB // Release Power-down / ID -> ABh

#define CMD_RESET_DEVICE        0x99 // Reset Device -> 99h 
#define CMD_POWER_DOWN          0xB9 // Power-down -> B9h
#define CMD_CHIP_ERASE          0x60 // Chip Erase -> C7h/60h

#define BUFFERSIZE 4096