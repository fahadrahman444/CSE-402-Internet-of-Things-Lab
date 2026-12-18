
#include <Arduino.h>
#include "driver/i2s_std.h"

#define MIC_BCLK 4
#define MIC_WS   5
#define MIC_DOUT 6

#define SAMPLE_RATE 16000
#define RECORD_SECONDS 5
#define TOTAL_SAMPLES (SAMPLE_RATE * RECORD_SECONDS)

i2s_chan_handle_t mic_rx = NULL;

int16_t audioBuffer[TOTAL_SAMPLES];

void setupMic() {

  i2s_chan_config_t chan =
    I2S_CHANNEL_DEFAULT_CONFIG(I2S_NUM_0, I2S_ROLE_MASTER);

  ESP_ERROR_CHECK(i2s_new_channel(&chan, NULL, &mic_rx));

  i2s_std_config_t config = {};

  config.clk_cfg =
    I2S_STD_CLK_DEFAULT_CONFIG(SAMPLE_RATE);

  config.slot_cfg =
    I2S_STD_PHILIPS_SLOT_DEFAULT_CONFIG(
      I2S_DATA_BIT_WIDTH_32BIT,
      I2S_SLOT_MODE_MONO
    );

  config.slot_cfg.slot_mask = I2S_STD_SLOT_LEFT;

  config.gpio_cfg.mclk = I2S_GPIO_UNUSED;
  config.gpio_cfg.bclk = (gpio_num_t)MIC_BCLK;
  config.gpio_cfg.ws = (gpio_num_t)MIC_WS;
  config.gpio_cfg.dout = I2S_GPIO_UNUSED;
  config.gpio_cfg.din = (gpio_num_t)MIC_DOUT;

  ESP_ERROR_CHECK(
    i2s_channel_init_std_mode(mic_rx, &config)
  );

  ESP_ERROR_CHECK(i2s_channel_enable(mic_rx));

  Serial.println("Microphone initialized");
}

bool recordAudio() {

  int32_t raw[256];
  size_t samples = 0;

  while (samples < TOTAL_SAMPLES) {

    size_t bytesRead = 0;

    esp_err_t result = i2s_channel_read(
      mic_rx,
      raw,
      sizeof(raw),
      &bytesRead,
      1000
    );

    if (result != ESP_OK || bytesRead == 0) {
      return false;
    }

    size_t count = bytesRead / sizeof(int32_t);

    for (size_t i = 0;
         i < count && samples < TOTAL_SAMPLES;
         i++) {

      audioBuffer[samples++] =
        (int16_t)(raw[i] >> 13);
    }
  }

  return true;
}

void sendAudio() {

  Serial.write((const uint8_t*)"AUD0", 4);

  uint32_t count = TOTAL_SAMPLES;

  Serial.write((uint8_t*)&count, 4);

  Serial.write(
    (uint8_t*)audioBuffer,
    TOTAL_SAMPLES * sizeof(int16_t)
  );

  Serial.flush();
}

void setup() {

  Serial.begin(921600);
  delay(2000);

  setupMic();

  Serial.println("READY");
  Serial.println("Send R to record");
}

void loop() {

  if (Serial.available()) {

    char command = Serial.read();

    if (command == 'R' || command == 'r') {

      Serial.println("Recording...");

      if (recordAudio()) {
        sendAudio();
      } else {
        Serial.println("Recording failed");
      }
    }
  }
}
