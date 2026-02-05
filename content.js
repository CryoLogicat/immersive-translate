// Store active translation elements
let activeTranslations = [];

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Content script received message:", message);

  // Handle ping to check if content script is loaded
  if (message.action === "ping") {
    sendResponse({ status: "ok" });
    return true;
  }

  if (message.action === "showTranslation") {
    showTranslation(message.text, message.translation, message.error);
  }
  return true;
});

/**
 * Display translation result inline with the page content
 */
function showTranslation(originalText, translatedText, isError = false) {
  console.log("Showing translation:", { originalText, translatedText, isError });

  // Remove existing translations
  removeTranslations();

  // Get selection and range
  const selection = window.getSelection();
  if (selection.rangeCount === 0) {
    console.log("No selection found");
    return;
  }

  const range = selection.getRangeAt(0);
  console.log("Selection range:", range);

  try {
    // Create translation span
    const translationSpan = document.createElement("span");
    translationSpan.className = `immersive-translated ${isError ? "error" : ""}`;

    if (isError) {
      translationSpan.textContent = ` [错误: ${translatedText}]`;
    } else {
      translationSpan.textContent = ` (${translatedText})`;
    }

    // Create close button
    const closeBtn = document.createElement("span");
    closeBtn.className = "immersive-close-btn";
    closeBtn.innerHTML = " ×";
    closeBtn.title = "移除翻译";
    closeBtn.onclick = (e) => {
      e.stopPropagation();
      e.preventDefault();
      removeTranslations();
    };

    // Create wrapper
    const wrapper = document.createElement("span");
    wrapper.className = "immersive-wrapper";
    wrapper.appendChild(translationSpan);
    wrapper.appendChild(closeBtn);

    // Clone the range before we modify it
    const tempRange = range.cloneRange();

    // Insert after the selection
    tempRange.collapse(false); // Collapse to end

    // Try to insert the translation
    try {
      tempRange.insertNode(wrapper);
    } catch (e) {
      // If insertNode fails, try appending to parent
      console.log("insertNode failed, trying alternative:", e);
      const endContainer = range.endContainer;
      if (endContainer.nodeType === Node.TEXT_NODE) {
        const parent = endContainer.parentElement;
        if (range.endOffset < endContainer.length) {
          endContainer.splitText(range.endOffset);
          parent.insertBefore(wrapper, endContainer.nextSibling);
        } else {
          parent.appendChild(wrapper);
        }
      } else {
        endContainer.appendChild(wrapper);
      }
    }

    // Store references for removal
    activeTranslations.push(wrapper);
    activeTranslations.push({
      type: 'range',
      range: range.cloneRange(),
      originalText: originalText
    });

    console.log("Translation inserted successfully");

    // Clear selection after a short delay
    setTimeout(() => {
      selection.removeAllRanges();
    }, 100);

  } catch (error) {
    console.error("Error showing translation:", error);
  }
}

/**
 * Remove all translation elements and restore original
 */
function removeTranslations() {
  console.log("Removing translations");

  activeTranslations.forEach(item => {
    if (item.nodeType) {
      // It's a DOM node
      if (item.parentNode) {
        item.parentNode.removeChild(item);
      }
    }
  });
  activeTranslations = [];
}

// Keyboard shortcut to remove translations
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    removeTranslations();
  }
});

// Log when content script is loaded
console.log("Immersive Translate content script loaded");
