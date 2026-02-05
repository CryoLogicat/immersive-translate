// Create context menu on install
chrome.runtime.onInstalled.addListener(() => {
  console.log("Immersive Translate installed");
  chrome.contextMenus.create({
    id: "translate-text",
    title: "翻译选中文本",
    contexts: ["selection"]
  });
});

/**
 * Inject content script into tab if not already injected
 */
async function ensureContentScriptInjected(tabId) {
  try {
    // Try to ping the content script
    await chrome.tabs.sendMessage(tabId, { action: "ping" });
    console.log("Content script already loaded");
    return true;
  } catch (error) {
    // Content script not loaded, inject it
    console.log("Injecting content script...");
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: ["content.js"]
      });

      // Also inject the CSS
      await chrome.scripting.insertCSS({
        target: { tabId: tabId },
        files: ["content.css"]
      });

      console.log("Content script injected successfully");
      return true;
    } catch (injectError) {
      console.error("Failed to inject content script:", injectError);
      return false;
    }
  }
}

// Handle context menu click
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  console.log("Context menu clicked:", info.menuItemId, "selected text:", info.selectionText);

  if (info.menuItemId === "translate-text") {
    const selectedText = info.selectionText;

    if (!selectedText || selectedText.trim() === "") {
      console.log("No text selected");
      return;
    }

    try {
      // Ensure content script is loaded
      const injected = await ensureContentScriptInjected(tab.id);
      if (!injected) {
        console.error("Failed to inject content script");
        return;
      }

      console.log("Fetching API config...");
      // Get API configuration from storage
      const config = await chrome.storage.sync.get({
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
      });

      console.log("Config:", { hasKey: !!config.apiKey, endpoint: config.apiEndpoint });

      if (!config.apiKey) {
        console.log("No API key configured");
        // Notify user to configure API
        chrome.tabs.sendMessage(tab.id, {
          action: "showTranslation",
          text: selectedText,
          translation: "请先在插件设置中配置 API Key",
          error: true
        }).catch(err => console.log("Send message error (no API key):", err));
        return;
      }

      // Prepare request based on template
      let requestTemplate;
      try {
        requestTemplate = JSON.parse(config.apiTemplate);
      } catch (e) {
        console.error("Invalid API template:", e);
        requestTemplate = {
          model: config.apiModel,
          messages: [
            {
              role: "user",
              content: `Translate the following text to Chinese. Only return the translation: ${selectedText}`
            }
          ]
        };
      }

      // Replace placeholders
      const requestJson = JSON.stringify(requestTemplate)
        .replace(/{text}/g, selectedText)
        .replace(/{api_key}/g, config.apiKey)
        .replace(/{model}/g, config.apiModel);

      const requestBody = JSON.parse(requestJson);

      console.log("Calling API...");
      // Call translation API
      const response = await fetch(config.apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${config.apiKey}`
        },
        body: JSON.stringify(requestBody)
      });

      console.log("API response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API request failed: ${response.status} - ${errorText || response.statusText}`);
      }

      const data = await response.json();
      console.log("API response data:", data);

      // Extract translation from response
      let translation = "";
      if (data.choices && data.choices[0] && data.choices[0].message) {
        translation = data.choices[0].message.content;
      } else if (data.translation) {
        translation = data.translation;
      } else if (data.text) {
        translation = data.text;
      } else {
        translation = JSON.stringify(data);
      }

      console.log("Sending translation to content script:", translation);

      // Send translation to content script
      chrome.tabs.sendMessage(tab.id, {
        action: "showTranslation",
        text: selectedText,
        translation: translation.trim()
      }).catch(err => console.log("Send message error:", err));

    } catch (error) {
      console.error("Translation error:", error);
      // Try to send error message to content script
      chrome.tabs.sendMessage(tab.id, {
        action: "showTranslation",
        text: selectedText,
        translation: `翻译出错: ${error.message}`,
        error: true
      }).catch(err => console.log("Send message error (translation failed):", err));
    }
  }
});
