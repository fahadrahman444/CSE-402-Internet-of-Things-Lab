# CSE-402: Internet of Things Lab

A structured collection of lab exercises, lab reports, and the final semester project (**AirGuard IoT**) for **CSE 402: Internet of Things Lab** at the **University of Information Technology and Sciences (UITS)**.

---

## 📋 Course & Academic Information

* **Institution:** University of Information Technology and Sciences (UITS)
* **Department:** Department of Computer Science & Engineering (CSE)
* **Course Code:** CSE 402
* **Course Title:** Internet of Things Lab
* **Semester:** 7th Semester (Autumn 2026)
* **Course Lecturer:** S. M. Zafrul Islam, Lecturer, Department of CSE, UITS
* **Author:** **MD. Fahad Rahman** (ID: `0432320005101071`, 54th Batch, Section: 6B1)

---

## 📂 Repository Structure

```text
CSE-402-Internet-of-Things-Lab/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml                 # Automated test & GitHub Pages deployment for AirGuard IoT
├── labs/
│   ├── exercises/
│   │   ├── blink/
│   │   │   └── blink.ino                    # Lab 01: Built-in LED blink sketch
│   │   ├── button_counter/
│   │   │   └── button_counter.ino           # Lab 02: Push-button up/down counter with serial output
│   │   └── lab-test/
│   │       └── lab-test.ino                 # Lab Test: ESP32-S3 I2S microphone audio sampling & peak detection
│   └── reports/
│       ├── Lab_Report_01_Fahad_71_B1.pdf    # Lab Report 01
│       ├── Lab_Report_02_Fahad_71_B1.pdf    # Lab Report 02
│       ├── Lab_Report_03_Fahad_71_B1.pdf    # Lab Report 03
│       └── Lab_Report_04_Fahad_71_B1.pdf    # Lab Report 04
├── project/
│   └── AirGuard-IOT/                        # Final Semester Project: AirGuard IoT
│       ├── docs/                            # Proposal PDF, Final Lab Report PDF, Markdown proposal & assets
│       ├── firmware/                        # Arduino Mega 2560 & ESP32-S3 firmware sketches
│       ├── hardware/                        # Pinout diagrams & Bill of Materials (BOM)
│       ├── references/                      # CSE402 skill mapping & proposal template
│       ├── supabase/                        # Postgres telemetry schema & RLS migrations
│       ├── test/                            # 10-point automated verification test suite
│       ├── web/                             # Real-time SCADA web dashboard (HTML/Tailwind/Chart.js/MQTT)
│       ├── generate_final_report.js         # Automated final lab report PDF generator
│       ├── generate_pdf.js                  # Automated project proposal PDF generator
│       ├── package.json
│       └── README.md
├── .gitignore
└── README.md
```

---

## 🧪 Lab Exercises & Reports

### Lab Exercises (`labs/exercises/`)
| Exercise | Target Board | Description | Source |
| :--- | :--- | :--- | :--- |
| **Blink** | Arduino Uno / Mega | Toggles `LED_BUILTIN` (Pin 13) at 1-second intervals. | [blink.ino](labs/exercises/blink/blink.ino) |
| **Button Counter** | Arduino Uno R3 | Debounced push-button on Pin 7 (`INPUT_PULLUP`) counting `0 → 10 → 0` over 9600 baud Serial. | [button_counter.ino](labs/exercises/button_counter/button_counter.ino) |
| **I2S Microphone Test** | ESP32-S3 | Captures 5 seconds of 16 kHz I2S audio (`MIC_BCLK=4`, `MIC_WS=5`, `MIC_DOUT=6`) and reports peak amplitude. | [lab-test.ino](labs/exercises/lab-test/lab-test.ino) |

### Lab Reports (`labs/reports/`)
* [Lab Report 01](labs/reports/Lab_Report_01_Fahad_71_B1.pdf)
* [Lab Report 02](labs/reports/Lab_Report_02_Fahad_71_B1.pdf)
* [Lab Report 03](labs/reports/Lab_Report_03_Fahad_71_B1.pdf)
* [Lab Report 04](labs/reports/Lab_Report_04_Fahad_71_B1.pdf)

---

## 🚀 Final Project: AirGuard IoT

**AirGuard IoT** is an end-to-end edge-to-cloud air quality, carbon monoxide, and combustible gas monitoring station built with an **Arduino Mega 2560** sensor coprocessor and an **ESP32-S3** dual-core Wi-Fi gateway using a **Dual-Sink Hybrid Cloud Architecture** (HiveMQ MQTT hot path + Supabase Postgres cold path) and a real-time web dashboard.

* **Project Documentation:** [project/AirGuard-IOT/README.md](project/AirGuard-IOT/README.md)
* **Project Proposal (PDF):** [AirGuard_IoT_Project_Proposal.pdf](project/AirGuard-IOT/docs/AirGuard_IoT_Project_Proposal.pdf)
* **Final Lab Report & Skill Mapping (PDF):** [AirGuard_IoT_Final_Lab_Report_Autumn_2026.pdf](project/AirGuard-IOT/docs/AirGuard_IoT_Final_Lab_Report_Autumn_2026.pdf)
* **Hardware Wiring & Pinout:** [hardware/pinout.md](project/AirGuard-IOT/hardware/pinout.md)
* **Firmware Guide:** [firmware/README.md](project/AirGuard-IOT/firmware/README.md)

---

## 🛠️ Technologies & Tools

* **Microcontrollers:** Arduino Uno R3, Arduino Mega 2560, ESP32-S3
* **Sensors:** MQ-9 (CO / Combustible Gas), MQ-135 (Air Quality / CO₂ / NH₃), I2S MEMS Microphone
* **Protocols & Cloud:** UART Serial, MQTT (HiveMQ WSS/TCP), HTTPS REST (Supabase Postgres), Open-Meteo API
* **Web & Testing:** HTML5, Tailwind CSS, Chart.js, Node.js (`node --test`), GitHub Actions & GitHub Pages

---

> 📚 This repository is maintained for educational and academic purposes under **CSE 402: Internet of Things Lab** at UITS.
