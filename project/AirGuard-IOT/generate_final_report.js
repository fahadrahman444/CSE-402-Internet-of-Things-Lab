const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = __dirname;
const LOGO_PATH = path.join(ROOT, 'docs', 'assets', 'uits_logo.png');
const MEGA_INO_PATH = path.join(ROOT, 'firmware', 'arduino_mega_airguard', 'arduino_mega_airguard.ino');
const ESP32_INO_PATH = path.join(ROOT, 'firmware', 'esp32_uart_airguard', 'esp32_uart_airguard.ino');
const SQL_PATH = path.join(ROOT, 'supabase', 'migrations', '20261112000000_create_telemetry.sql');

const OUTPUT_PDF = path.join(ROOT, 'docs', 'AirGuard_IoT_Final_Lab_Report_Autumn_2026.pdf');
const TEMP_HTML = path.join(ROOT, '_temp_final_report.html');

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function findBrowser() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Neither Chrome nor Edge was found for headless PDF generation.');
}

function buildHtml() {
  const logoBase64 = fs.readFileSync(LOGO_PATH).toString('base64');
  const megaCode = escapeHtml(fs.readFileSync(MEGA_INO_PATH, 'utf-8').trim());
  const esp32Code = escapeHtml(fs.readFileSync(ESP32_INO_PATH, 'utf-8').trim());
  const sqlCode = escapeHtml(fs.readFileSync(SQL_PATH, 'utf-8').trim());

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>AirGuard IoT — Project Report & Skill Mapping (CSE402)</title>
<style>
  @page {
    size: A4;
    margin: 22mm 22mm 22mm 22mm;
  }

  * {
    box-sizing: border-box;
  }

  body {
    font-family: Calibri, "Segoe UI", Arial, sans-serif;
    font-size: 11pt;
    line-height: 1.48;
    color: #111827;
    margin: 0;
    padding: 0;
  }

  /* ==================== COVER PAGE (Matches Sample Report) ==================== */
  .cover-page {
    page-break-after: always;
    padding-top: 6mm;
  }
  .cover-logo-wrap {
    text-align: center;
    margin-bottom: 10mm;
  }
  .cover-logo-wrap img {
    width: 320px;
    height: auto;
  }
  .cover-center {
    text-align: center;
    margin-bottom: 14mm;
  }
  .cover-report-title {
    font-size: 15pt;
    font-weight: 700;
    color: #000000;
    letter-spacing: 0.4px;
    margin-bottom: 6px;
  }
  .cover-course-name {
    font-size: 14pt;
    font-weight: 400;
    color: #000000;
    margin-bottom: 10px;
  }
  .cover-project-title {
    font-size: 13pt;
    line-height: 1.45;
    color: #000000;
    margin: 0 auto;
    max-width: 94%;
  }
  .cover-project-title strong {
    font-weight: 700;
  }

  .cover-block {
    margin-top: 10mm;
    margin-bottom: 10mm;
    text-align: left;
  }
  .cover-block-heading {
    font-size: 13pt;
    font-weight: 700;
    text-decoration: underline;
    color: #000000;
    margin-bottom: 8px;
  }
  .cover-block p {
    margin: 4px 0;
    font-size: 11.5pt;
    text-align: left;
    color: #000000;
  }
  .cover-batch-block {
    margin-top: 12mm;
    font-size: 12pt;
    color: #000000;
  }
  .cover-batch-block p {
    margin: 4px 0;
    text-align: left;
  }
  .cover-date-row {
    margin-top: 8mm;
    text-align: right;
    font-size: 11.5pt;
    font-weight: 700;
    color: #000000;
  }

  /* ==================== TABLE OF CONTENTS (Matches Sample Report) ==================== */
  .toc-page {
    page-break-after: always;
    padding-top: 10mm;
  }
  .toc-heading {
    font-size: 15pt;
    font-weight: 700;
    color: #000000;
    border-bottom: 1.2px solid #000000;
    padding-bottom: 4px;
    margin-bottom: 18px;
    text-transform: uppercase;
  }
  .toc-table {
    width: 100%;
    border-collapse: collapse;
  }
  .toc-table td {
    padding: 8px 2px;
    font-size: 11.5pt;
    color: #111827;
    border: none;
  }
  .toc-num {
    width: 46px;
    font-weight: 700;
    color: #000000;
    text-align: left;
  }
  .toc-label {
    text-align: right;
    font-weight: 400;
    color: #111827;
  }
  .toc-divider td {
    padding-top: 14px;
    border-top: 1px solid #cbd5e1;
    font-weight: 700;
  }

  /* ==================== BODY HEADINGS & TEXT (Matches Sample Report) ==================== */
  h1.section-title {
    font-size: 13pt;
    font-weight: 700;
    color: #000000;
    border-bottom: 1px solid #000000;
    padding-bottom: 2px;
    margin: 18px 0 10px 0;
    page-break-after: avoid;
    text-transform: uppercase;
  }
  h2.sub-title {
    font-size: 11.5pt;
    font-weight: 700;
    color: #000000;
    margin: 12px 0 6px 0;
    page-break-after: avoid;
  }
  p {
    margin: 0 0 9px 0;
    text-align: justify;
  }
  ul, ol {
    margin: 4px 0 10px 0;
    padding-left: 22px;
  }
  li {
    margin-bottom: 5px;
    text-align: justify;
  }

  /* ==================== TABLES (Matches Sample Report Navy Style) ==================== */
  table.report-table {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0 14px 0;
    font-size: 9.8pt;
  }
  table.report-table th {
    background: #1f3864;
    color: #ffffff;
    font-weight: 700;
    text-align: center;
    padding: 7px 8px;
    border: 1px solid #8eaadb;
  }
  table.report-table td {
    padding: 6px 8px;
    border: 1px solid #8eaadb;
    vertical-align: top;
    color: #000000;
  }
  table.report-table tr:nth-child(odd) td {
    background: #d9e2f3;
  }
  table.report-table tr:nth-child(even) td {
    background: #ffffff;
  }
  table.report-table tr {
    page-break-inside: avoid;
  }
  .center {
    text-align: center !important;
  }
  .pass-text {
    color: #548235;
    font-weight: 700;
  }

  /* ==================== CODE BLOCKS (Matches Sample Report) ==================== */
  pre.code-block {
    background: #f2f2f2;
    padding: 10px 12px;
    font-family: Consolas, "Courier New", monospace;
    font-size: 8pt;
    line-height: 1.38;
    white-space: pre-wrap;
    word-break: break-word;
    margin: 8px 0 14px 0;
    color: #1f2937;
    border: none;
  }
  code {
    font-family: Consolas, "Courier New", monospace;
    font-size: 9.5pt;
    background: #f3f4f6;
    padding: 1px 3px;
  }

  /* ==================== DIAGRAMS ==================== */
  .diagram-box {
    border: 1px solid #cbd5e1;
    background: #ffffff;
    padding: 10px;
    margin: 10px 0 14px 0;
    text-align: center;
    page-break-inside: avoid;
  }
  .diagram-caption {
    font-size: 9.2pt;
    color: #374151;
    font-weight: 600;
    margin-top: 6px;
  }

  /* ==================== PART B: SKILL MAPPING & JUSTIFICATION FORM ==================== */
  .part-b-start {
    page-break-before: always;
  }
  .form-header {
    text-align: center;
    margin-bottom: 12px;
  }
  .form-header .uni {
    font-size: 13.5pt;
    font-weight: 700;
    color: #1f3864;
  }
  .form-header .dept {
    font-size: 11pt;
    font-weight: 700;
    color: #000000;
    margin-top: 2px;
  }
  .form-header .course {
    font-size: 10.5pt;
    color: #000000;
    margin-top: 2px;
  }
  .form-header .form-title {
    font-size: 14pt;
    font-weight: 700;
    color: #000000;
    margin-top: 6px;
  }
  .form-header .form-subtitle {
    font-size: 10pt;
    font-weight: 700;
    color: #000000;
    margin-top: 4px;
  }

  table.meta-table {
    width: 100%;
    border-collapse: collapse;
    margin: 10px 0 16px 0;
    font-size: 10pt;
  }
  table.meta-table td {
    padding: 6px 9px;
    border: 1px solid #bfbfbf;
    vertical-align: top;
  }
  table.meta-table td.meta-label {
    width: 26%;
    font-weight: 700;
    background: #eef4fb;
    color: #000000;
  }

  table.skill-table {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 14px 0;
    font-size: 9.5pt;
  }
  table.skill-table th {
    background: #2f75b5;
    color: #ffffff;
    font-weight: 700;
    text-align: left;
    padding: 6px 8px;
    border: 1px solid #9bc2e6;
  }
  table.skill-table td {
    padding: 6px 8px;
    border: 1px solid #bfbfbf;
    vertical-align: top;
    color: #000000;
  }
  table.skill-table td.left-tint {
    background: #eef4fb;
    font-weight: 700;
  }
  table.skill-table tr {
    page-break-inside: avoid;
  }

  table.copo-matrix {
    width: 100%;
    border-collapse: collapse;
    margin: 8px 0 14px 0;
    font-size: 9pt;
  }
  table.copo-matrix th, table.copo-matrix td {
    border: 1px solid #000000;
    text-align: center;
    padding: 5px 4px;
  }
  table.copo-matrix th {
    background: #f2f2f2;
    font-weight: 700;
    color: #000000;
  }
  table.copo-matrix td.co-col {
    font-weight: 700;
  }
</style>
</head>
<body>

<!-- ==================== COVER PAGE (Matches Medicine Reminder Box Sample) ==================== -->
<div class="cover-page">
  <div class="cover-logo-wrap">
    <img src="data:image/png;base64,${logoBase64}" alt="UITS Logo">
  </div>

  <div class="cover-center">
    <div class="cover-report-title">PROJECT REPORT</div>
    <div class="cover-course-name">INTERNET OF THINGS LAB-CSE402</div>
    <div class="cover-project-title">
      <strong>Project Title:</strong> AirGuard IoT: Smart Air Quality &amp; Gas Leakage Monitoring System
    </div>
  </div>

  <div class="cover-block">
    <div class="cover-block-heading">Submitted To</div>
    <p><strong>S. M. Zafrul Islam</strong></p>
    <p>Lecturer of University of Information Technology and Sciences</p>
  </div>

  <div class="cover-block">
    <div class="cover-block-heading">Submitted By</div>
    <p>MD. Fahad Rahman (0432320005101071)</p>
    <p>Zannatul Nayem (0432320005101063)</p>
    <p>Shafayet Hossain Shafin (0432320005101088)</p>
    <p>Semester: Autumn 2026</p>
  </div>

  <div class="cover-batch-block">
    <p>Batch: 54</p>
    <p>Section: 7B</p>
  </div>

  <div class="cover-date-row">
    Date of Submission: 18/12/2026
  </div>
</div>

<!-- ==================== TABLE OF CONTENTS (Matches Sample) ==================== -->
<div class="toc-page">
  <div class="toc-heading">TABLE OF CONTENTS</div>
  <table class="toc-table">
    <tr><td class="toc-num">1</td><td class="toc-label">Abstract</td></tr>
    <tr><td class="toc-num">2</td><td class="toc-label">Introduction</td></tr>
    <tr><td class="toc-num">3</td><td class="toc-label">Objectives</td></tr>
    <tr><td class="toc-num">4</td><td class="toc-label">Components Used</td></tr>
    <tr><td class="toc-num">5</td><td class="toc-label">Circuit Diagram</td></tr>
    <tr><td class="toc-num">6</td><td class="toc-label">System Architecture &amp; Working Principle</td></tr>
    <tr><td class="toc-num">7</td><td class="toc-label">Source Code</td></tr>
    <tr><td class="toc-num">8</td><td class="toc-label">Code Explanation</td></tr>
    <tr><td class="toc-num">9</td><td class="toc-label">Results &amp; Output</td></tr>
    <tr><td class="toc-num">10</td><td class="toc-label">Applications</td></tr>
    <tr><td class="toc-num">11</td><td class="toc-label">Limitations &amp; Future Work</td></tr>
    <tr><td class="toc-num">12</td><td class="toc-label">Conclusion</td></tr>
    <tr><td class="toc-num">13</td><td class="toc-label">References</td></tr>
    <tr class="toc-divider"><td class="toc-num">Part B</td><td class="toc-label">Skill Mapping and Justification Form (Autumn 2026)</td></tr>
  </table>
</div>

<!-- ==================== 1. ABSTRACT ==================== -->
<h1 class="section-title">1. ABSTRACT</h1>
<p>
  This project presents the design and implementation of <strong>AirGuard IoT</strong>, an IoT-based Smart Air Quality, Carbon Monoxide (CO), and Gas Leakage Monitoring System tailored for enclosed university laboratories, server rooms, and residential spaces. The hardware bench combines an <strong>Arduino Mega 2560</strong> (5V 10-bit ADC acquisition coprocessor) with an <strong>ESP32-S3</strong> microcontroller (Dual-Core 240 MHz Wi-Fi gateway) over a 9600-baud hardware UART link protected by a 1k&Omega;/2k&Omega; resistive voltage divider. An <strong>MQ-9</strong> gas sensor detects Carbon Monoxide and combustible gases (CH<sub>4</sub>, LPG), while an <strong>MQ-135</strong> sensor tracks general air quality (CO<sub>2</sub>, NH<sub>3</sub>, benzene, and hazardous smoke).
</p>
<p>
  The ESP32-S3 maps 10-bit sensor readings (0–1023) to 12-bit dashboard scales (0–4095), drives local multi-modal safety actuators (Green/Yellow/Red LEDs and an active buzzer), and executes a <strong>Dual-Sink Hybrid Cloud</strong> pipeline: a <em>Hot Path</em> publishing live JSON telemetry every 2 seconds to HiveMQ MQTT (<code>broker.hivemq.com:1883</code>, topic <code>airguard/telemetry</code>) and a <em>Cold Path</em> committing durable records every 15 seconds via HTTPS REST to a <strong>Supabase Postgres</strong> database. A responsive web application (<code>web/index.html</code>) displays live Chart.js oscilloscope traces, historical ledgers, live Dhaka weather correlation via the Open-Meteo API, browser/OneSignal alerts, and 1-click compliance PDF certificates.
</p>

<!-- ==================== 2. INTRODUCTION ==================== -->
<h1 class="section-title">2. INTRODUCTION</h1>
<p>
  Indoor air quality degradation and undetected gas leaks represent critical health and fire hazards in densely populated cities such as Dhaka. Within enclosed institutional environments—including UITS computer science hardware laboratories, server rooms, and residential kitchens—odorless Carbon Monoxide (CO) accumulation, liquefied petroleum gas (LPG) or methane leaks, and elevated smoke or ammonia vapors can cause severe respiratory emergencies or fire outbreaks before occupants are alerted.
</p>
<p>
  Conventional standalone gas detectors suffer from three major limitations: they monitor only a single gas parameter without broader air-quality context, they lack wireless telemetry or persistent historical logging for trend analysis, and they provide no remote notifications to faculty, lab officers, or homeowners when dangerous conditions develop after hours.
</p>
<p>
  <strong>AirGuard IoT</strong> addresses these challenges by uniting deterministic 5V analog acquisition on the Arduino Mega 2560 with high-speed Wi-Fi cloud ingestion on the ESP32-S3. By decoupling sub-second live streaming (MQTT) from durable database archiving (Supabase Postgres), the system delivers instant situational awareness on any web browser while preserving autonomous local LED and buzzer alarms even when internet connectivity is unavailable.
</p>

<!-- ==================== 3. OBJECTIVES ==================== -->
<h1 class="section-title">3. OBJECTIVES</h1>
<p>The primary objectives of this project are:</p>
<ul>
  <li>To design an automated, multi-parameter air quality and gas leakage monitoring system using MQ-135 and MQ-9 sensors.</li>
  <li>To safely interface a 5V Arduino Mega 2560 acquisition coprocessor with a 3.3V ESP32-S3 IoT gateway via hardware UART1 (9600 baud) using a 1k&Omega;/2k&Omega; voltage divider.</li>
  <li>To implement a Dual-Sink Hybrid Cloud pipeline that streams real-time telemetry every 2 seconds over MQTT (Hot Path) and persists historical logs every 15 seconds to Supabase Postgres over HTTPS REST (Cold Path).</li>
  <li>To provide immediate on-site visual alerts (Green, Yellow, Red LEDs) and an audible alarm (active buzzer) independent of Wi-Fi availability.</li>
  <li>To develop a real-time web application with Chart.js oscilloscopes, historical audit tables, Dhaka Open-Meteo weather dispersion correlation, and 1-click PDF inspection reports.</li>
</ul>

<!-- ==================== 4. COMPONENTS USED ==================== -->
<h1 class="section-title">4. COMPONENTS USED</h1>
<p>The following hardware and software components were used in the development of this project:</p>
<table class="report-table">
  <thead>
    <tr>
      <th style="width:5%">#</th>
      <th style="width:22%">Component</th>
      <th style="width:29%">Specification / Model</th>
      <th style="width:44%">Purpose</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td class="center">1</td>
      <td><strong>Arduino Mega 2560</strong></td>
      <td>ATmega2560 @ 16 MHz, 5V Logic</td>
      <td>Dedicated 5V analog acquisition coprocessor; samples MQ-9 (A0) and MQ-135 (A1) via 10-bit ADC and streams CSV over UART1.</td>
    </tr>
    <tr>
      <td class="center">2</td>
      <td><strong>ESP32-S3 Microcontroller</strong></td>
      <td>ESP32-S3-DevKitC-1 / WROOM-1 (240 MHz, 3.3V)</td>
      <td>IoT edge gateway; parses UART frames, scales to 12-bit, drives local alarms, publishes MQTT (2s) and Supabase REST (15s).</td>
    </tr>
    <tr>
      <td class="center">3</td>
      <td><strong>MQ-9 Gas Sensor</strong></td>
      <td>5V Analog Semiconductor Sensor</td>
      <td>Detects Carbon Monoxide (CO), Methane (CH<sub>4</sub>), and LPG concentrations via Mega Pin A0.</td>
    </tr>
    <tr>
      <td class="center">4</td>
      <td><strong>MQ-135 Sensor</strong></td>
      <td>5V Analog Air Quality Sensor</td>
      <td>Detects CO<sub>2</sub>, NH<sub>3</sub>, benzene, alcohol, and hazardous smoke via Mega Pin A1.</td>
    </tr>
    <tr>
      <td class="center">5</td>
      <td><strong>Resistors (Divider &amp; LEDs)</strong></td>
      <td>1k&Omega;, 2k&Omega;, and 220&Omega; Resistors</td>
      <td>1k&Omega;/2k&Omega; voltage divider protects ESP32-S3 GPIO 16 RX (5V &rarr; 3.33V); 220&Omega; resistors limit LED current.</td>
    </tr>
    <tr>
      <td class="center">6</td>
      <td><strong>LEDs &amp; Active Buzzer</strong></td>
      <td>Green, Yellow, Red 5mm LEDs + Active Buzzer</td>
      <td>Visual status indicators (GPIO 9, 10, 11) and audible emergency alert (GPIO 8).</td>
    </tr>
    <tr>
      <td class="center">7</td>
      <td><strong>Power &amp; Prototyping</strong></td>
      <td>5V USB-C / 2A Supply, Breadboard, Jumper Wires</td>
      <td>Regulated 5V power rail, component interconnections, and common equipotential ground.</td>
    </tr>
    <tr>
      <td class="center">8</td>
      <td><strong>Cloud &amp; Web Stack</strong></td>
      <td>HiveMQ MQTT, Supabase Postgres, Open-Meteo, Chart.js</td>
      <td>Real-time WebSocket streaming, durable PostgreSQL storage with RLS, Dhaka weather sync, and web dashboard.</td>
    </tr>
  </tbody>
</table>
<p><strong>Note:</strong> ESP32-S3 pins <code>GPIO 4</code>, <code>GPIO 5</code>, and <code>GPIO 6</code> are reserved for Phase 2 integration of a Sharp GP2Y1010AU0F Optical Dust Sensor and a ME2-O2 Electrochemical Oxygen Sensor.</p>

<!-- ==================== 5. CIRCUIT DIAGRAM ==================== -->
<h1 class="section-title">5. CIRCUIT DIAGRAM</h1>
<div class="diagram-box">
  <svg width="100%" viewBox="0 0 740 285" xmlns="http://www.w3.org/2000/svg" style="max-width:650px;height:auto;">
    <rect x="0" y="0" width="740" height="285" fill="#f8fafc" rx="6"/>
    <!-- MQ-9 -->
    <rect x="20" y="25" width="145" height="65" rx="5" fill="#fef2f2" stroke="#dc2626" stroke-width="1.8"/>
    <text x="92" y="48" text-anchor="middle" font-size="12" font-weight="bold" fill="#991b1b">MQ-9 Sensor</text>
    <text x="92" y="65" text-anchor="middle" font-size="9.5" fill="#475569">CO / CH4 / LPG (5V)</text>
    <text x="92" y="80" text-anchor="middle" font-size="9" font-weight="bold" fill="#dc2626">AO Out</text>

    <!-- MQ-135 -->
    <rect x="20" y="120" width="145" height="65" rx="5" fill="#eff6ff" stroke="#2563eb" stroke-width="1.8"/>
    <text x="92" y="143" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e40af">MQ-135 Sensor</text>
    <text x="92" y="160" text-anchor="middle" font-size="9.5" fill="#475569">AQI / CO2 / NH3 (5V)</text>
    <text x="92" y="175" text-anchor="middle" font-size="9" font-weight="bold" fill="#2563eb">AO Out</text>

    <!-- Arduino Mega -->
    <rect x="215" y="25" width="165" height="190" rx="6" fill="#ecfeff" stroke="#0891b2" stroke-width="2"/>
    <text x="297" y="50" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#0e7490">Arduino Mega 2560</text>
    <text x="297" y="66" text-anchor="middle" font-size="9.5" fill="#475569">5V Acquisition MCU</text>
    <text x="228" y="95" font-size="9.5" font-weight="bold" fill="#0f172a">A0 (10-bit ADC)</text>
    <text x="228" y="155" font-size="9.5" font-weight="bold" fill="#0f172a">A1 (10-bit ADC)</text>
    <text x="368" y="105" text-anchor="end" font-size="9.5" font-weight="bold" fill="#0e7490">TX1 (Pin 18)</text>
    <text x="368" y="195" text-anchor="end" font-size="9.5" font-weight="bold" fill="#334155">GND</text>

    <!-- Connections Sensors to Mega -->
    <line x1="165" y1="58" x2="215" y2="91" stroke="#dc2626" stroke-width="2"/>
    <line x1="165" y1="152" x2="215" y2="152" stroke="#2563eb" stroke-width="2"/>

    <!-- Voltage Divider -->
    <rect x="415" y="85" width="66" height="26" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <text x="448" y="102" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#92400e">R1 = 1k&#937;</text>
    <line x1="380" y1="101" x2="415" y2="101" stroke="#0e7490" stroke-width="2"/>
    <line x1="481" y1="98" x2="545" y2="98" stroke="#0e7490" stroke-width="2"/>
    <circle cx="505" cy="98" r="3.5" fill="#0f172a"/>
    <line x1="505" y1="98" x2="505" y2="122" stroke="#0f172a" stroke-width="1.8"/>
    <rect x="478" y="122" width="54" height="36" rx="3" fill="#fef3c7" stroke="#d97706" stroke-width="1.5"/>
    <text x="505" y="144" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#92400e">R2 = 2k&#937;</text>
    <line x1="505" y1="158" x2="505" y2="192" stroke="#334155" stroke-width="1.8"/>
    <circle cx="505" cy="192" r="3.5" fill="#334155"/>
    <text x="448" y="75" text-anchor="middle" font-size="8.5" fill="#64748b">5V TX1 &rarr; 3.33V RX</text>

    <!-- Common Ground -->
    <line x1="380" y1="192" x2="545" y2="192" stroke="#334155" stroke-width="2.2"/>
    <text x="448" y="208" text-anchor="middle" font-size="9" font-weight="bold" fill="#334155">Common Equipotential GND</text>

    <!-- ESP32-S3 -->
    <rect x="545" y="25" width="175" height="235" rx="6" fill="#f0fdf4" stroke="#15803d" stroke-width="2"/>
    <text x="632" y="50" text-anchor="middle" font-size="12.5" font-weight="bold" fill="#166534">ESP32-S3 Gateway</text>
    <text x="632" y="66" text-anchor="middle" font-size="9.5" fill="#475569">Dual-Core 240 MHz | Wi-Fi</text>
    <text x="556" y="101" font-size="9.5" font-weight="bold" fill="#0f172a">GPIO 16 (UART RX)</text>
    <text x="556" y="195" font-size="9.5" font-weight="bold" fill="#334155">GND</text>
    <line x1="555" y1="130" x2="710" y2="130" stroke="#bbf7d0" stroke-width="1"/>
    <text x="632" y="148" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#166534">Local Alarm Actuators</text>
    <text x="562" y="166" font-size="9" fill="#1e293b">&#8226; GPIO 8: Active Buzzer</text>
    <text x="562" y="180" font-size="9" fill="#15803d">&#8226; GPIO 9: Green LED (220&#937;)</text>
    <text x="562" y="220" font-size="9" fill="#b45309">&#8226; GPIO 10: Yellow LED (220&#937;)</text>
    <text x="562" y="235" font-size="9" fill="#dc2626">&#8226; GPIO 11: Red LED (220&#937;)</text>
    <text x="632" y="252" text-anchor="middle" font-size="8.5" font-weight="bold" fill="#1d4ed8">Wi-Fi &rarr; HiveMQ + Supabase</text>
  </svg>
  <div class="diagram-caption">Figure 1: AirGuard IoT Dual-MCU Bench Schematic with 5V-to-3.3V UART Voltage Divider</div>
</div>
<p>Key observations from the circuit diagram:</p>
<ul>
  <li>Because the Arduino Mega 2560 transmits 5V TTL signals on <code>TX1</code> (Pin 18) while the ESP32-S3 is 3.3V-tolerant, a 1k&Omega;/2k&Omega; resistive voltage divider steps the signal down to <i>V</i><sub>RX</sub> = 5V &times; (2k&Omega; / (1k&Omega; + 2k&Omega;)) = 3.33V.</li>
  <li>A common equipotential ground connects the sensors, Arduino Mega 2560, voltage divider, and ESP32-S3 to ensure noise-free UART framing.</li>
  <li>Each status LED (Green on GPIO 9, Yellow on GPIO 10, Red on GPIO 11) is driven through a 220&Omega; current-limiting resistor, while the active buzzer is driven via GPIO 8.</li>
</ul>

<!-- ==================== 6. SYSTEM ARCHITECTURE & WORKING PRINCIPLE ==================== -->
<h1 class="section-title">6. SYSTEM ARCHITECTURE &amp; WORKING PRINCIPLE</h1>
<h2 class="sub-title">System Architecture</h2>
<div class="diagram-box">
  <svg width="100%" viewBox="0 0 740 210" xmlns="http://www.w3.org/2000/svg" style="max-width:650px;height:auto;">
    <defs>
      <marker id="arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
        <polygon points="0 0, 7 3.5, 0 7" fill="#1f3864"/>
      </marker>
    </defs>
    <rect x="0" y="0" width="740" height="210" fill="#f8fafc" rx="6"/>
    <rect x="15" y="30" width="125" height="150" rx="5" fill="#ffffff" stroke="#1f3864" stroke-width="1.6"/>
    <rect x="15" y="30" width="125" height="24" rx="4" fill="#1f3864"/>
    <text x="77" y="46" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#fff">1. Sensing Layer</text>
    <text x="77" y="78" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#991b1b">MQ-9 (CO/Gas)</text>
    <text x="77" y="100" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#1e40af">MQ-135 (AQI)</text>
    <text x="77" y="125" text-anchor="middle" font-size="8.5" fill="#64748b">5V Analog Out</text>
    <text x="77" y="155" text-anchor="middle" font-size="8" fill="#64748b">[Phase 2: Dust, O2]</text>

    <line x1="140" y1="105" x2="163" y2="105" stroke="#1f3864" stroke-width="2" marker-end="url(#arr)"/>

    <rect x="165" y="30" width="130" height="150" rx="5" fill="#ffffff" stroke="#0891b2" stroke-width="1.6"/>
    <rect x="165" y="30" width="130" height="24" rx="4" fill="#0891b2"/>
    <text x="230" y="46" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#fff">2. Coprocessor</text>
    <text x="230" y="78" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#0e7490">Arduino Mega 2560</text>
    <text x="230" y="100" text-anchor="middle" font-size="8.8" fill="#334155">10-bit ADC (0-1023)</text>
    <text x="230" y="120" text-anchor="middle" font-size="8.8" fill="#334155">CSV Frame @ 2000ms</text>
    <text x="230" y="142" text-anchor="middle" font-size="8.5" fill="#475569">UART1 @ 9600 Baud</text>

    <line x1="295" y1="105" x2="318" y2="105" stroke="#1f3864" stroke-width="2" marker-end="url(#arr)"/>

    <rect x="320" y="30" width="135" height="150" rx="5" fill="#ffffff" stroke="#15803d" stroke-width="1.6"/>
    <rect x="320" y="30" width="135" height="24" rx="4" fill="#15803d"/>
    <text x="387" y="46" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#fff">3. Edge Gateway</text>
    <text x="387" y="78" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#166534">ESP32-S3 (240 MHz)</text>
    <text x="387" y="100" text-anchor="middle" font-size="8.8" fill="#334155">12-bit Scale (0-4095)</text>
    <text x="387" y="120" text-anchor="middle" font-size="8.8" fill="#334155">Local LEDs &amp; Buzzer</text>
    <text x="387" y="142" text-anchor="middle" font-size="8.5" fill="#475569">Dual-Sink Dispatcher</text>

    <line x1="455" y1="75" x2="478" y2="75" stroke="#1f3864" stroke-width="2" marker-end="url(#arr)"/>
    <line x1="455" y1="140" x2="478" y2="140" stroke="#1f3864" stroke-width="2" marker-end="url(#arr)"/>

    <rect x="480" y="30" width="120" height="70" rx="5" fill="#eff6ff" stroke="#1d4ed8" stroke-width="1.5"/>
    <text x="540" y="52" text-anchor="middle" font-size="9" font-weight="bold" fill="#1d4ed8">Hot Path (2s)</text>
    <text x="540" y="68" text-anchor="middle" font-size="8.5" fill="#1e293b">HiveMQ MQTT</text>
    <text x="540" y="83" text-anchor="middle" font-size="8" fill="#475569">airguard/telemetry</text>

    <rect x="480" y="110" width="120" height="70" rx="5" fill="#f0fdfa" stroke="#0f766e" stroke-width="1.5"/>
    <text x="540" y="132" text-anchor="middle" font-size="9" font-weight="bold" fill="#0f766e">Cold Path (15s)</text>
    <text x="540" y="148" text-anchor="middle" font-size="8.5" fill="#1e293b">Supabase Postgres</text>
    <text x="540" y="163" text-anchor="middle" font-size="8" fill="#475569">HTTPS REST + RLS</text>

    <line x1="600" y1="65" x2="618" y2="95" stroke="#1f3864" stroke-width="1.8" marker-end="url(#arr)"/>
    <line x1="600" y1="145" x2="618" y2="115" stroke="#1f3864" stroke-width="1.8" marker-end="url(#arr)"/>

    <rect x="620" y="30" width="105" height="150" rx="5" fill="#ffffff" stroke="#1f3864" stroke-width="1.6"/>
    <rect x="620" y="30" width="105" height="24" rx="4" fill="#1f3864"/>
    <text x="672" y="46" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#fff">5. Web App</text>
    <text x="672" y="78" text-anchor="middle" font-size="8.8" font-weight="bold" fill="#0f172a">Live Gauges</text>
    <text x="672" y="98" text-anchor="middle" font-size="8.8" fill="#334155">Oscilloscopes</text>
    <text x="672" y="118" text-anchor="middle" font-size="8.8" fill="#334155">Open-Meteo</text>
    <text x="672" y="138" text-anchor="middle" font-size="8.8" fill="#334155">Audit Ledger</text>
    <text x="672" y="158" text-anchor="middle" font-size="8.8" fill="#1d4ed8">1-Click PDF</text>
  </svg>
  <div class="diagram-caption">Figure 2: End-to-End Dual-Sink Hybrid Cloud Architecture of AirGuard IoT</div>
</div>

<h2 class="sub-title">Working Principle</h2>
<ol>
  <li><strong>Acquisition:</strong> Every 2000 ms, the Arduino Mega 2560 samples <code>MQ9_PIN (A0)</code> and <code>MQ135_PIN (A1)</code>, converts counts to voltage (<i>V</i> = raw &times; 5.0 / 1023.0), and transmits a CSV line <code>&lt;raw9&gt;,&lt;volt9&gt;,&lt;raw135&gt;,&lt;volt135&gt;</code> over <code>Serial1</code>.</li>
  <li><strong>Parsing &amp; Scaling:</strong> The ESP32-S3 reads <code>Serial1</code> on GPIO 16, parses the 4 CSV fields, and scales 10-bit values (0–1023) to 12-bit equivalents (0–4095).</li>
  <li><strong>Local Alarm Evaluation:</strong> <code>updateAlarms()</code> evaluates Warning and Danger thresholds and drives the Green/Yellow/Red LEDs and active buzzer.</li>
  <li><strong>Dual-Sink Dispatch:</strong> On every valid packet (2s), JSON telemetry is published to HiveMQ MQTT (<code>airguard/telemetry</code>). Every 15 seconds, <code>postToSupabase()</code> sends an HTTPS POST to Supabase Postgres.</li>
</ol>

<h2 class="sub-title">Safety Threshold Schedule</h2>
<table class="report-table">
  <thead>
    <tr>
      <th>Alert State</th>
      <th>MQ-135 (AQI Scaled)</th>
      <th>MQ-9 (CO/Gas Scaled)</th>
      <th>Local Hardware Output</th>
      <th>Web Dashboard Response</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Normal / Safe</strong></td>
      <td class="center">&lt; 1200</td>
      <td class="center">&lt; 1000</td>
      <td>Green LED ON (GPIO 9), Buzzer OFF</td>
      <td>Green Status Pill, Nominal Trace</td>
    </tr>
    <tr>
      <td><strong>Warning / Elevated</strong></td>
      <td class="center">1200 – 1999</td>
      <td class="center">1000 – 1599</td>
      <td>Yellow LED ON (GPIO 10), Buzzer OFF</td>
      <td>Amber Warning Banner</td>
    </tr>
    <tr>
      <td><strong>Critical Danger</strong></td>
      <td class="center">&ge; 2000</td>
      <td class="center">&ge; 1600</td>
      <td>Red LED ON (GPIO 11), Buzzer ON (GPIO 8)</td>
      <td>Red Alert Banner, Web Audio + OneSignal Push</td>
    </tr>
  </tbody>
</table>

<!-- ==================== 7. SOURCE CODE ==================== -->
<h1 class="section-title">7. SOURCE CODE</h1>
<p>The firmware is written in Arduino C++ using the Arduino IDE, alongside a PostgreSQL schema migration for Supabase. The complete source code is provided below:</p>

<h2 class="sub-title">7.1 Arduino Mega 2560 Coprocessor Firmware (arduino_mega_airguard.ino)</h2>
<pre class="code-block">${megaCode}</pre>

<h2 class="sub-title">7.2 ESP32-S3 UART Bridge &amp; Dual-Sink Gateway (esp32_uart_airguard.ino)</h2>
<pre class="code-block">${esp32Code}</pre>

<h2 class="sub-title">7.3 Supabase Postgres Telemetry Schema (20261112000000_create_telemetry.sql)</h2>
<pre class="code-block">${sqlCode}</pre>

<!-- ==================== 8. CODE EXPLANATION ==================== -->
<h1 class="section-title">8. CODE EXPLANATION</h1>
<ul>
  <li><strong>Non-Blocking Sensor Cadence (Arduino Mega):</strong> Using <code>millis() - lastSendTimestamp &gt;= 2000</code> avoids blocking delays, sampling <code>A0</code> and <code>A1</code> deterministically and transmitting comma-separated values over hardware <code>Serial1</code> while echoing diagnostics to USB <code>Serial</code>.</li>
  <li><strong>Resilient UART Parsing &amp; Scaling (ESP32-S3):</strong> <code>Serial1.readStringUntil('\n')</code> extracts each frame and validates three comma delimiters before parsing. Validated 10-bit values are mapped to 0–4095 so the web dashboard maintains consistent scale across both dual-MCU and standalone ESP32-S3 modes.</li>
  <li><strong>Decoupled Dual-Sink Cloud Architecture:</strong> High-frequency MQTT publishing (<code>mqttClient.publish("airguard/telemetry", ...)</code>) delivers sub-2-second live updates to connected browsers via WebSockets, whereas <code>postToSupabase()</code> throttles HTTPS REST inserts to once every 15,000 ms to conserve database bandwidth and storage.</li>
  <li><strong>Autonomous Fail-Safe Operation:</strong> <code>setupWiFi()</code> attempts 20 connection cycles and gracefully falls back to offline mode if Wi-Fi is unavailable, ensuring <code>updateAlarms()</code> continues protecting occupants via local LEDs and the active buzzer.</li>
  <li><strong>Database Security (RLS):</strong> The PostgreSQL migration enables Row Level Security on <code>telemetry</code>, permitting anonymous <code>INSERT</code> from the ESP32-S3 and anonymous <code>SELECT</code> from the web dashboard while blocking unauthorized updates or deletions.</li>
</ul>

<!-- ==================== 9. RESULTS & OUTPUT ==================== -->
<h1 class="section-title">9. RESULTS &amp; OUTPUT</h1>
<p>
  AirGuard IoT was successfully implemented and tested on both the hardware bench and the automated Node.js verification suite (<code>npm test</code> running <code>test/dashboard_verification.test.js</code>, which passed <strong>10 out of 10 tests</strong>). The observed results are summarized below:
</p>
<table class="report-table">
  <thead>
    <tr>
      <th style="width:25%">Test Condition</th>
      <th style="width:57%">Expected / Observed Output</th>
      <th style="width:18%">Observed Result</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>UART1 Mega &rarr; ESP32-S3</strong></td>
      <td>9600-baud CSV frames received cleanly via 1k&Omega;/2k&Omega; divider; 10-bit counts scaled accurately to 0–4095.</td>
      <td class="center pass-text">Pass</td>
    </tr>
    <tr>
      <td><strong>Dual-Sink Cloud Ingestion</strong></td>
      <td>MQTT messages delivered every 2s to HiveMQ; Supabase Postgres rows persisted every 15s via HTTPS POST (201).</td>
      <td class="center pass-text">Pass</td>
    </tr>
    <tr>
      <td><strong>Local Alarm State Machine</strong></td>
      <td>Green LED active in clean air; Yellow LED on warning (&ge;1200 AQI / &ge;1000 CO); Red LED + Buzzer on danger (&ge;2000 / &ge;1600).</td>
      <td class="center pass-text">Pass</td>
    </tr>
    <tr>
      <td><strong>Offline Fail-Safe</strong></td>
      <td>When Wi-Fi is disconnected, ESP32-S3 continues local UART parsing and LED/buzzer alarming without crashing.</td>
      <td class="center pass-text">Pass</td>
    </tr>
    <tr>
      <td><strong>Automated Suite (Tests 1–5)</strong></td>
      <td>Core file presence, required CDNs (Tailwind, Chart.js, Supabase, Paho MQTT), 35+ DOM IDs, protocol sync, and threshold logic verified.</td>
      <td class="center pass-text">Pass (5/5)</td>
    </tr>
    <tr>
      <td><strong>Automated Suite (Tests 6–10)</strong></td>
      <td>Dew point math, optical dust formula, CSV/JSON export serialization, oscilloscope grid init, and Open-Meteo integration verified.</td>
      <td class="center pass-text">Pass (5/5)</td>
    </tr>
  </tbody>
</table>

<!-- ==================== 10. APPLICATIONS ==================== -->
<h1 class="section-title">10. APPLICATIONS</h1>
<ul>
  <li><strong>University Laboratories &amp; Server Rooms:</strong> Continuous monitoring of soldering fumes, smoke, and overheating equipment in UITS CSE hardware and networking labs.</li>
  <li><strong>Residential &amp; Kitchen Safety:</strong> Early detection of LPG/methane leaks and lethal Carbon Monoxide accumulation from poorly ventilated appliances.</li>
  <li><strong>Smart Campus Environmental Telemetry:</strong> Real-time correlation of indoor gas readings with Dhaka ambient weather conditions for campus facility management.</li>
  <li><strong>Educational IoT Reference Platform:</strong> Demonstrates dual-MCU UART interfacing, voltage-level shifting, MQTT/REST hybrid cloud design, and automated testing.</li>
</ul>

<!-- ==================== 11. LIMITATIONS & FUTURE WORK ==================== -->
<h1 class="section-title">11. LIMITATIONS &amp; FUTURE WORK</h1>
<ul>
  <li><strong>Deferred Particulate &amp; Oxygen Sensors:</strong> Sharp GP2Y1010AU0F optical dust sensing and ME2-O2 electrochemical oxygen sensing are reserved on ESP32-S3 GPIO 4/6 and GPIO 5 for Phase 2 procurement.</li>
  <li><strong>Sensor Preheating &amp; Calibration:</strong> MQ-series metal-oxide sensors require a 20-second+ heater warm-up and periodic baseline calibration against reference gas chambers for laboratory-grade PPM precision.</li>
  <li><strong>Cloud Dependency for Remote Alerts:</strong> While local LED/buzzer alarms work offline, remote dashboard updates and OneSignal push notifications require 2.4 GHz Wi-Fi internet access.</li>
  <li><strong>Future Enhancements:</strong> Integrate Phase 2 dust and O<sub>2</sub> modules, transition to standalone ESP32-S3 direct ADC mode on custom PCB, and add SMS/GSM fallback alerts.</li>
</ul>

<!-- ==================== 12. CONCLUSION ==================== -->
<h1 class="section-title">12. CONCLUSION</h1>
<p>
  <strong>AirGuard IoT</strong> successfully demonstrates a practical, reliable, and cost-effective IoT solution for environmental air quality and hazardous gas monitoring. By integrating an Arduino Mega 2560 sensor coprocessor with an ESP32-S3 Dual-Sink cloud gateway, the system delivers both sub-second real-time visualization via HiveMQ MQTT and durable historical auditing in Supabase Postgres, backed by autonomous local audio-visual alarms and a 10/10 passing automated verification suite.
</p>

<!-- ==================== 13. REFERENCES ==================== -->
<h1 class="section-title">13. REFERENCES</h1>
<ol style="font-size:9.8pt;">
  <li>Espressif Systems. (2024). <em>ESP32-S3 Technical Reference Manual</em>. https://www.espressif.com</li>
  <li>Arduino. (2024). <em>Arduino Mega 2560 Rev3 Documentation</em>. https://docs.arduino.cc</li>
  <li>HiveMQ. (2024). <em>MQTT Essentials &amp; Public Broker Documentation</em>. https://www.hivemq.com</li>
  <li>Supabase Inc. (2024). <em>Supabase Postgres REST API &amp; Row Level Security Guide</em>. https://supabase.com/docs</li>
  <li>Open-Meteo. (2024). <em>Free Open-Source Weather API Documentation</em>. https://open-meteo.com/en/docs</li>
  <li>World Health Organization (WHO) &amp; OSHA. (2023). <em>Indoor Air Quality &amp; Carbon Monoxide Exposure Guidelines</em>.</li>
</ol>

<!-- ==================== PART B: SKILL MAPPING AND JUSTIFICATION FORM ==================== -->
<div class="part-b-start">
  <div class="form-header">
    <div class="uni">UNIVERSITY OF INFORMATION TECHNOLOGY &amp; SCIENCES (UITS)</div>
    <div class="dept">Department of Computer Science &amp; Engineering</div>
    <div class="course">CSE402: Internet of Things Lab</div>
    <div class="form-title">Skill Mapping and Justification Form</div>
    <div class="form-subtitle">CO–PO Mapping, Complex Engineering Problem (CEP), Complex Engineering Activities (CEA) and Knowledge Profile (KP) Justification Report</div>
  </div>

  <table class="meta-table">
    <tr>
      <td class="meta-label">Assignment/Project Title:</td>
      <td>"AirGuard IoT: Smart Air Quality &amp; Gas Leakage Monitoring System"</td>
    </tr>
    <tr>
      <td class="meta-label">Course Code:</td>
      <td>CSE402 – Internet of Things Lab</td>
    </tr>
    <tr>
      <td class="meta-label">Submitted To:</td>
      <td>S. M. Zafrul Islam, Lecturer — UITS</td>
    </tr>
    <tr>
      <td class="meta-label">Submitted By:</td>
      <td>MD. Fahad Rahman (0432320005101071), Zannatul Nayem (0432320005101063), Shafayet Hossain Shafin (0432320005101088)</td>
    </tr>
    <tr>
      <td class="meta-label">Batch / Section:</td>
      <td>Batch 54, Section 7B</td>
    </tr>
    <tr>
      <td class="meta-label">Date of Submission:</td>
      <td>18/12/2026</td>
    </tr>
  </table>

  <h2 class="sub-title">1. Course Outcomes (COs) — CSE402 (Autumn 2026)</h2>
  <table class="skill-table">
    <thead>
      <tr>
        <th style="width:7%">No.</th>
        <th style="width:37%">COs</th>
        <th style="width:10%" class="center">Taxonomy</th>
        <th style="width:10%" class="center">CP/WP</th>
        <th style="width:9%" class="center">CA/EA</th>
        <th style="width:9%" class="center">KP/WK</th>
        <th style="width:7%" class="center">AT</th>
        <th style="width:11%">DM&amp;A</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="center"><strong>CO1</strong></td>
        <td><strong>Adapt</strong> modern hardware and software tools to develop and test IoT applications.</td>
        <td class="center">Ph6</td>
        <td class="center">-</td>
        <td class="center">-</td>
        <td class="center">5, 6, 7</td>
        <td class="center">LT, FP</td>
        <td>Demonstration, Lecture, Lab Test</td>
      </tr>
      <tr>
        <td class="center"><strong>CO2</strong></td>
        <td><strong>Design</strong> IoT systems using sensors, actuators, and microcontrollers.</td>
        <td class="center">Cog6</td>
        <td class="center">-</td>
        <td class="center">A1, A3</td>
        <td class="center">5, 6</td>
        <td class="center">Q</td>
        <td>Lecture, Demonstration, Brainstorming, Quiz Exam</td>
      </tr>
      <tr>
        <td class="center"><strong>CO3</strong></td>
        <td><strong>Organize</strong> IoT solutions considering societal needs and engineering practices.</td>
        <td class="center">Aff4</td>
        <td class="center">-</td>
        <td class="center">-</td>
        <td class="center">6, 7</td>
        <td class="center">R</td>
        <td>Lab Report, Final Project Report</td>
      </tr>
      <tr>
        <td class="center"><strong>CO4</strong></td>
        <td><strong>Perform</strong> effectively in teams to develop and execute IoT laboratory projects.</td>
        <td class="center">Ph3</td>
        <td class="center">P1, P3, P5</td>
        <td class="center">-</td>
        <td class="center">-</td>
        <td class="center">PP, V</td>
        <td>Project Update</td>
      </tr>
      <tr>
        <td class="center"><strong>CO5</strong></td>
        <td><strong>Prepare</strong> IoT project using effective technical communication.</td>
        <td class="center">Ph2</td>
        <td class="center">-</td>
        <td class="center">-</td>
        <td class="center">-</td>
        <td class="center">P</td>
        <td>Project Demonstration</td>
      </tr>
    </tbody>
  </table>
  <p style="font-size:8.5pt;color:#374151;margin-top:-6px;">
    <em>*COs- Course Outcome; BT- Bloom's Taxonomy; CP/WP- Complex Engineering Problems; CA/EA- Complex Engineering Activities; AT- Assessment Tools; KP/WK- Knowledge Profile; DM&amp;A: Delivery Methods &amp; Activities.</em>
  </p>

  <h2 class="sub-title">2. Mapping of COs with Program Outcomes (POs)</h2>
  <table class="copo-matrix">
    <thead>
      <tr>
        <th style="width:18%">Course Outcomes (CO)</th>
        <th>PO1</th><th>PO2</th><th>PO3</th><th>PO4</th><th>PO5</th><th>PO6</th>
        <th>PO7</th><th>PO8</th><th>PO9</th><th>PO10</th><th>PO11</th><th>PO12</th>
      </tr>
    </thead>
    <tbody>
      <tr><td class="co-col">CO1</td><td></td><td></td><td></td><td></td><td>&radic;</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td class="co-col">CO2</td><td></td><td></td><td>&radic;</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td class="co-col">CO3</td><td></td><td></td><td></td><td></td><td></td><td>&radic;</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
      <tr><td class="co-col">CO4</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td>&radic;</td><td></td><td></td><td></td></tr>
      <tr><td class="co-col">CO5</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td><td>&radic;</td><td></td><td></td></tr>
    </tbody>
  </table>

  <h2 class="sub-title">Justification of Program Outcome (PO) through Course Outcome (COs)</h2>
  <table class="skill-table">
    <thead>
      <tr>
        <th style="width:8%" class="center">COs No.</th>
        <th style="width:22%">POs</th>
        <th style="width:70%">Justification</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="center"><strong>CO1</strong></td>
        <td><strong>PO5 (Modern Tool Usage)</strong></td>
        <td>Students adapt modern embedded and cloud tools including Arduino IDE, ESP32-S3 dual-core Wi-Fi SoC, Arduino Mega 2560, HiveMQ MQTT broker, Supabase Postgres REST API, Open-Meteo Weather API, Chart.js, TailwindCSS, and the Node.js <code>node:test</code> automated verification suite to build and validate an end-to-end IoT station.</td>
      </tr>
      <tr>
        <td class="center"><strong>CO2</strong></td>
        <td><strong>PO3 (Design/Development of Solutions)</strong></td>
        <td>Students design and implement a complete dual-MCU environmental monitoring solution integrating MQ-9 and MQ-135 sensors, a 1k&Omega;/2k&Omega; UART voltage divider, local LED/buzzer actuators, a Dual-Sink Hybrid Cloud pipeline (2s MQTT Hot Path + 15s Supabase Cold Path), and an interactive web dashboard.</td>
      </tr>
      <tr>
        <td class="center"><strong>CO3</strong></td>
        <td><strong>PO6 (The Engineer and Society)</strong></td>
        <td>The project organizes a practical IoT safety solution addressing Dhaka's severe air pollution, indoor Carbon Monoxide poisoning, and combustible gas leak hazards in UITS laboratories and residential spaces, aligning alert thresholds with international OSHA, WHO, and ASHRAE safety guidelines.</td>
      </tr>
      <tr>
        <td class="center"><strong>CO4</strong></td>
        <td><strong>PO9 (Individual and Team Work)</strong></td>
        <td>The 3-member team executes the project collaboratively with defined ownership: MD. Fahad Rahman (Team Leader: architecture, sensor calibration, firmware), Zannatul Nayem (Wi-Fi, MQTT, Supabase REST pipeline), and Shafayet Hossain Shafin (web dashboard UI, local alarms, automated testing, and documentation).</td>
      </tr>
      <tr>
        <td class="center"><strong>CO5</strong></td>
        <td><strong>PO10 (Communication)</strong></td>
        <td>Effective technical communication is demonstrated through structured GitHub repository documentation (<code>README.md</code>, <code>pinout.md</code>, <code>bill_of_materials.md</code>), inline firmware docstrings, a 1-click Official Inspection PDF Certificate generator on the dashboard, live project demonstration, and this final report.</td>
      </tr>
    </tbody>
  </table>

  <h2 class="sub-title">Justification of Complex Engineering Problem (CEP: P1, P3, P5)</h2>
  <table class="skill-table">
    <thead>
      <tr>
        <th style="width:26%">Attributes</th>
        <th style="width:74%">Justification</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="left-tint">P1: Depth of Knowledge Required</td>
        <td>Solving the multi-gas monitoring problem requires applying engineering design (WK5), modern IoT engineering practice (WK6), and societal safety awareness (WK7) across dual-MCU embedded C++ firmware, 5V-to-3.3V UART level shifting, 10-to-12-bit ADC scaling, MQTT pub/sub, TLS HTTPS REST APIs, and PostgreSQL Row Level Security.</td>
      </tr>
      <tr>
        <td class="left-tint">P3: Depth of Analysis Required</td>
        <td>Requires analytical verification of the 1k&Omega;/2k&Omega; resistive divider (3.33V output from 5V TX1), decoupling high-frequency Hot Path streaming (2s MQTT) from durable Cold Path commits (15s Supabase) to avoid database quota exhaustion, and designing non-blocking state machines with offline fail-safe alarming.</td>
      </tr>
      <tr>
        <td class="left-tint">P5: Extent of Applicable Codes</td>
        <td>Adheres to hardware and software engineering standards including UART <code>SERIAL_8N1</code> @ 9600 baud, MQTT v3.1.1 over TCP/WSS, HTTPS TLS REST API conventions, Supabase RLS security policies, and international indoor air quality / CO exposure thresholds (OSHA, WHO, ASHRAE).</td>
      </tr>
    </tbody>
  </table>

  <h2 class="sub-title">Justification of Complex Engineering Activities (CEA: A1, A3)</h2>
  <table class="skill-table">
    <thead>
      <tr>
        <th style="width:26%">Attributes</th>
        <th style="width:74%">Justification</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="left-tint">A1: Range of Resources</td>
        <td>Coordinates diverse physical, cloud, and software resources: Arduino Mega 2560, ESP32-S3, MQ-9 &amp; MQ-135 sensors, passive resistor network, HiveMQ cloud broker, Supabase Postgres database, Open-Meteo meteorological API, GitHub Pages hosting, and Node.js automated testing.</td>
      </tr>
      <tr>
        <td class="left-tint">A3: Innovation</td>
        <td>Introduces a Dual-Sink Hybrid Cloud architecture (sub-second MQTT live oscilloscopes + durable 15s Supabase ledger) combined with live Dhaka Open-Meteo wind/dispersion correlation and a 1-click Official Inspection PDF Certificate generator in a low-cost academic station.</td>
      </tr>
    </tbody>
  </table>

  <h2 class="sub-title">Justification of Knowledge Profile (KP: WK5, WK6, WK7)</h2>
  <table class="skill-table">
    <thead>
      <tr>
        <th style="width:26%">Knowledge Profile</th>
        <th style="width:74%">Justification</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="left-tint">WK5 – Engineering Design</td>
        <td>Applied in designing the dual-MCU UART hardware bridge, firmware alarm state machines, Supabase relational telemetry schema, and responsive multi-view web dashboard with Phase 2 expansion hooks (GPIO 4/5/6).</td>
      </tr>
      <tr>
        <td class="left-tint">WK6 – Engineering Practice (Technology)</td>
        <td>Demonstrated through hands-on breadboard prototyping, serial diagnostics, cloud API integration, and a 10-point automated verification test suite (<code>test/dashboard_verification.test.js</code>) validating DOM integrity, math formulas, and protocol contracts.</td>
      </tr>
      <tr>
        <td class="left-tint">WK7 – Comprehension of Engineering in Society</td>
        <td>Addresses public health and laboratory safety in Dhaka by providing an affordable, accessible early-warning system against toxic CO poisoning, flammable gas leaks, and severe air pollution.</td>
      </tr>
    </tbody>
  </table>
</div>

</body>
</html>`;
}

function main() {
  const html = buildHtml();
  fs.writeFileSync(TEMP_HTML, html, 'utf-8');

  const browser = findBrowser();
  const fileUrl = 'file:///' + TEMP_HTML.replace(/\\/g, '/');

  execFileSync(browser, [
    '--headless',
    '--disable-gpu',
    '--no-pdf-header-footer',
    `--print-to-pdf=${OUTPUT_PDF}`,
    fileUrl
  ], { stdio: 'inherit' });

  if (fs.existsSync(TEMP_HTML)) {
    fs.unlinkSync(TEMP_HTML);
  }
  console.log('Generated:', OUTPUT_PDF);
}

main();
