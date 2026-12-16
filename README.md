# Universal IoT System for Sensor Data Acquisition, Processing, and Monitoring

![Node.js](https://img.shields.io/badge/Node.js-APIs-339933?logo=nodedotjs&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-Mobile%20app-61DAFB?logo=react&logoColor=black)
![ESP32](https://img.shields.io/badge/ESP32-Master%20%2F%20Slave-E7352C)
![MongoDB](https://img.shields.io/badge/MongoDB-NoSQL-47A248?logo=mongodb&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-SQL-4169E1?logo=postgresql&logoColor=white)
![LoRa](https://img.shields.io/badge/LoRa-SX1276-1B4F72)

End-to-end IoT system for sensor data acquisition, processing, and monitoring, developed as part of a master's dissertation in Electronics and Computing Engineering.

The project is a proof of concept composed of three main components: a **software platform** (backend APIs and mobile application), a **plug-and-play hardware device** based on two ESP32 microcontrollers (Master/Slave), and the **integration** between them. The goal is to simplify IoT solution development by allowing users to focus on their applications rather than on the underlying device-to-platform integration.

## Table of Contents
- [Architecture](#architecture)
- [Components](#components)
  - [Platform](#platform)
  - [Mobile application](#mobile-application)
  - [Hardware Device](#hardware-device)
- [Technology stack](#technology-stack)
- [Communication protocols](#communication-protocols)
- [Multi-language firmware Support](#multi-language-firmware-support)
- [Firmware update](#firmware-update)
- [Radio test results](#radio-test-results)
- [Repository structure](#repository-structure)
- [Getting started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment variables](#environment-variables)
  - [Running all services](#running-all-services)
- [Security](#security)
- [Limitations and future work](#limitations-and-future-work)
- [License](#license)

## Architecture

```mermaid
flowchart LR
    subgraph Clients["Clients"]
        direction TB

        subgraph Device["Device (ESP32)"]
            S[Slave MCU] <-->|SPI / UART / I2C| M[Master MCU]
            S --- HW[Sensors / Actuators]
        end

        App["Mobile App<br/>React Native"]
    end

    subgraph Backend["Backend Services"]
        direction LR

        subgraph APIs["APIs"]
            direction TB
            U[User Management API]
            D[Device Management API]
            T[Data Transmission API]
            F[Firmware Update API]
            N[Notification API]
        end

        subgraph Databases["Databases"]
            direction TB
            PG1[(PostgreSQL)]
            PG2[(PostgreSQL)]
            MG1[(MongoDB)]
            MG2[(MongoDB)]
            MG3[(MongoDB)]
        end

        U --- PG1
        D --- PG2
        T --- MG1
        F --- MG2
        N --- MG3
    end

    M <-->|CoAP| D
    M <-->|CoAP| T
    M <-->|HTTP| F

    App <-->|HTTP| U
    App <-->|HTTP| D
    App <-->|HTTP / WebSocket| T
    App <-->|HTTP| F
    App <-->|HTTP / WebSocket| N
```

The device connects to the backend platform over Wi-Fi. The **Master MCU** acts as a communication gateway between the **Slave MCU** and the backend APIs, while the **Slave MCU** executes the user-developed application firmware.

## Components

### Platform

The backend consists of five Node.js services, each organized around a specific functional domain. Each service exposes its own API, maintains a dedicated database, and is designed to operate independently.

| API | Responsibility | Protocols | Database |
| --- | --- | --- | --- |
| **User Management**   | User registration, authentication (JWT), and user profile management | HTTP | PostgreSQL |
| **Device Management** | Device registration, device-to-user association, online status | HTTP (mobile app), CoAP (devices) | PostgreSQL |
| **Data Transmission** | Real-time data exchange between devices and users | HTTP, WebSocket, CoAP | MongoDB |
| **Firmware Update**   | Firmware upload, packaging, and delivery to the Slave MCU | HTTP | MongoDB |
| **Notifications**     | Real-time delivery of system events to users | HTTP, WebSocket | MongoDB |

Databases were selected based on the nature of the data handled by each service. PostgreSQL manages structured, relational entities (such as users and devices), whereas MongoDB handles unstructured or high-volume time-series and payload data.

### Mobile application

The platform's user interface, built with **React Native**, includes:

- **Authentication** — User authentication and account registration.
- **Dashboard** — Account management and device pairing/association.
- **Data monitoring** — Real-time visualization of sensor telemetry and remote device control.
- **Firmware upload** — Uploading pre-compiled firmware binaries for OTA updates to the Slave MCU.
- **Notifications** — Asynchronous notifications about firmware update success or failure.

### Hardware Device

A plug-and-play device built around two **ESP32** microcontrollers operating in a Master/Slave configuration:

| MCU | Role |
| --- | --- |
| **Master** | Handles communication with the platform and acts as a gateway for the Slave MCU. Its responsibilities include payload validation, token management, access control, error handling, data caching, and OTA firmware updates. It runs proprietary, pre-installed C++ firmware built on the Arduino framework. |
| **Slave** | Executes user-developed application firmware. It provides Wi-Fi, Bluetooth, UART, SPI, and I2C interfaces, as well as long-range communication via LoRa (SX1276). |

By offloading networking and platform-related operations to a dedicated microcontroller, the architecture reduces processing and memory overhead on the Slave MCU, leaving more resources available for user applications.

The ESP32 was selected for its extensive peripheral support, processing capabilities, multi-framework support, cost-effectiveness, and active developer ecosystem.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Backend | Node.js, TypeScript, REST APIs, WebSocket, CoAP |
| Databases | MongoDB, PostgreSQL |
| Mobile app | React Native, TypeScript |
| Firmware | C++ (Arduino), C (ESP-IDF), JavaScript (Espruino), Python (MicroPython) |
| Hardware | 2 × ESP32, SX1276 (LoRa), sensors and actuators |
| Authentication | JWT (access and refresh tokens) |

## Communication protocols

The system uses different communication protocols and wireless technologies according to the requirements of each communication link.

| Protocol | Where it is used |
| --- | --- |
| **HTTP** | Request-response communication between the mobile application, backend APIs and Master MCU. |
| **WebSocket** | Real-time data streaming and event notifications between the mobile application and the platform. |
| **CoAP** | Lightweight communication between the Master MCU and the Device Management and Data Transmission APIs. |
| **LoRa** | Long-range communication between the Slave MCU and external peripherals |

## Multi-language firmware Support

The platform and device support firmware developed using different programming languages and development frameworks, providing flexibility across multiple development environments.

The Firmware Update API processes uploaded firmware artifacts according to their target environment and packages the required files into a single OTA update package.

| Tool | Language | Binary set (example) |
| --- | --- | --- |
| Arduino | C++ (Arduino variant) | `bootloader.bin`, `partitions.bin`, `firmware.bin`, `data.txt` |
| ESP-IDF | C | `bootloader.bin`, `partitions.bin`, `firmware.bin`, `data.txt` |
| Espruino | JavaScript | `bootloader.bin`, `partitions.bin`, `firmware.bin`, `data.txt` |
| MicroPython | Python | `bootloader.bin`, `data.txt` |

## Firmware update

1. The user uploads the pre-compiled firmware files through the mobile application.
2. The Firmware Update API groups the uploaded files into a single binary package (`spiffs.bin`).
3. The Master MCU receives the package and writes the firmware to the Slave MCU according to the memory addresses defined in the partition file.
4. The original files, the generated `spiffs.bin` package, and the process metadata are stored in the database.
5. The update result is reported to the mobile application through a WebSocket notification.

## Radio test results

Range tests were carried out across five different locations using a bandwidth of 125 kHz and a Spreading Factor (SF) of 7. A separate reliability test was conducted over approximately 12 days to measure packet delivery performance.

| Module | Technology | Observed range | Reliability |
| --- | --- | --- | --- |
| **SX1276** | LoRa | up to **6.20 km** (~70% of frames; ~90% at 4.20 km) | ~99% (0.97% of frames lost) |
| **SX1278** | LoRa | up to **4.20 km** (degraded at 6.20 km) | > 99% (0.65% of frames lost) |
| **HC-12** | GFSK | lost communication from 1.74 km onwards | not tested (excluded) |

The **SX1276** was the chosen module: although the SX1278 showed slightly better reliability and lower cost, the SX1276 delivered more consistent range and a wider supported frequency range (137–1020 MHz versus 137–525 MHz).

## Repository structure

```text
.
├── APIs/                        # Node.js backend services
│   ├── .Docs/
│   ├── .Run-All-APIs/
│   ├── Data-Exchange/
│   ├── Devices/
│   ├── Notifications/
│   ├── Slave-Upload/
│   └── Users/
├── Mobile-IoT-Platform/         # React Native mobile application
└── Dev-Module/
    ├── MasterDevice/            # ESP32 Master (C++ / Arduino)
    ├── SlaveDevice/             # ESP32 Slave examples
    └── Tools/
        └── Flash_Download_Tool_v3.8.5/             
```

## Getting started

### Prerequisites

- Node.js
- MongoDB and PostgreSQL
- React Native environment
- Arduino IDE / ESP-IDF (for the ESP32 firmware)

### Installation

```bash
git clone https://github.com/zPeixoto/Universal-IoT-System.git
cd Universal-IoT-System
```

Each backend service and the mobile application is maintained as a separate project with its own dependencies:

```bash
# example, per service
cd APIs/Users && npm install
cd ../../Mobile-IoT-Platform && npm install
```

### Environment variables

Configure the required environment variables for each service in its own `.env` file. Do not commit files containing secrets.

Example variables:

```dotenv
PORT=
DATABASE_URL=
JWT_SECRET=
JWT_REFRESH_SECRET=
MONGO_URI=
COAP_PORT=
```

### Running all services

```bash
cd APIs/.Run-All-APIs
npm install
npm run start
```

## Security

- User authentication and access control with **JWT** (access token and refresh token).
- The Master MCU acts as a gateway between the Slave MCU and the platform, validating message payloads and managing authentication tokens.
- Transport-layer encryption was outside the scope of this proof of concept. **TLS** for HTTP/WebSocket communication and **DTLS** for CoAP were identified as future security improvements.

## Limitations and future work

- Migrating the Master MCU to **FreeRTOS**, splitting tasks between connectivity and the user's solution (possibly reducing the device to a single ESP32).
- Strengthening communications security through TLS/DTLS.
- **Reverse proxy** (e.g. Nginx) to unify access to the backend services.
- Adding custom alerts, online device indicators and message history to the mobile interface.
- Block-based programming environment in the mobile application.

## License

No license is provided. This repository is published for academic reference only. For permission to reuse the code, please contact the author.
