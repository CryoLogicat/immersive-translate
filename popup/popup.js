// Default configuration
const DEFAULT_CONFIG = {
  apiEndpoint: "https://api.openai.com/v1/chat/completions",
  apiKey: "",
  apiModel: "gpt-3.5-turbo",
  apiTemplate: JSON.stringify({
    model: "{model}",
    messages: [
      {
        role: "user",
        content: "Translate the following text to Chinese. Only return the translation, no explanation: {text}"
      }
    ]
  }, null, 2)
};

// Preset API configurations
const API_PRESETS = {
  openai: {
    apiEndpoint: "https://api.openai.com/v1/chat/completions",
    apiModel: "gpt-3.5-turbo"
  },
  deepseek: {
    apiEndpoint: "https://api.deepseek.com/v1/chat/completions",
    apiModel: "deepseek-chat"
  },
  moonshot: {
    apiEndpoint: "https://api.moonshot.cn/v1/chat/completions",
    apiModel: "moonshot-v1-8k"
  },
  baichuan: {
    apiEndpoint: "https://api.baichuan-ai.com/v1/chat/completions",
    apiModel: "Baichuan2-Turbo"
  },
  yi: {
    apiEndpoint: "https://api.lingyiwanwu.com/v1/chat/completions",
    apiModel: "yi-34b-chat-0205"
  }
};

// DOM elements
const form = document.getElementById("settingsForm");
const presetApiSelect = document.getElementById("presetApi");
const apiEndpointInput = document.getElementById("apiEndpoint");
const apiKeyInput = document.getElementById("apiKey");
const apiModelInput = document.getElementById("apiModel");
const apiTemplateInput = document.getElementById("apiTemplate");
const resetBtn = document.getElementById("resetBtn");
const notification = document.getElementById("notification");

/**
 * Load settings from storage
 */
async function loadSettings() {
  try {
    const config = await chrome.storage.sync.get(DEFAULT_CONFIG);
    apiEndpointInput.value = config.apiEndpoint || DEFAULT_CONFIG.apiEndpoint;
    apiKeyInput.value = config.apiKey || "";
    apiModelInput.value = config.apiModel || DEFAULT_CONFIG.apiModel;
    apiTemplateInput.value = config.apiTemplate || DEFAULT_CONFIG.apiTemplate;
  } catch (error) {
    console.error("Failed to load settings:", error);
    showNotification("加载设置失败", "error");
  }
}

/**
 * Save settings to storage
 */
async function saveSettings(e) {
  e.preventDefault();

  // Validate template JSON
  try {
    JSON.parse(apiTemplateInput.value);
  } catch (error) {
    showNotification("请求模板不是有效的 JSON 格式", "error");
    return;
  }

  const config = {
    apiEndpoint: apiEndpointInput.value.trim(),
    apiKey: apiKeyInput.value.trim(),
    apiModel: apiModelInput.value.trim(),
    apiTemplate: apiTemplateInput.value
  };

  try {
    await chrome.storage.sync.set(config);
    showNotification("设置已保存！", "success");
  } catch (error) {
    console.error("Failed to save settings:", error);
    showNotification("保存设置失败", "error");
  }
}

/**
 * Reset to default settings
 */
async function resetSettings() {
  if (confirm("确定要重置为默认设置吗？")) {
    apiEndpointInput.value = DEFAULT_CONFIG.apiEndpoint;
    apiModelInput.value = DEFAULT_CONFIG.apiModel;
    apiTemplateInput.value = DEFAULT_CONFIG.apiTemplate;
    apiKeyInput.value = "";

    try {
      await chrome.storage.sync.set(DEFAULT_CONFIG);
      showNotification("已重置为默认设置", "success");
    } catch (error) {
      console.error("Failed to reset settings:", error);
      showNotification("重置失败", "error");
    }
  }
}

/**
 * Show notification message
 */
function showNotification(message, type = "success") {
  notification.textContent = message;
  notification.className = `notification ${type}`;
  notification.classList.remove("hidden");

  setTimeout(() => {
    notification.classList.add("hidden");
  }, 3000);
}

/**
 * Handle preset API selection
 */
function handlePresetChange() {
  const preset = presetApiSelect.value;
  if (preset && API_PRESETS[preset]) {
    const config = API_PRESETS[preset];
    apiEndpointInput.value = config.apiEndpoint;
    apiModelInput.value = config.apiModel;
    showNotification(`已应用 ${preset} 配置`, "success");
  }
}

// Event listeners
form.addEventListener("submit", saveSettings);
resetBtn.addEventListener("click", resetSettings);
presetApiSelect.addEventListener("change", handlePresetChange);

// Initialize
document.addEventListener("DOMContentLoaded", loadSettings);
