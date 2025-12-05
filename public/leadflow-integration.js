/**
 * LeadFlow Universal Form Integration
 * Automatically captures form submissions and sends them to LeadFlow
 * 
 * Usage: Add this script to your website with your API key and webhook URL
 * <script src="https://yourdomain.com/leadflow-integration.js" 
 *         data-api-key="YOUR_API_KEY" 
 *         data-webhook-url="YOUR_WEBHOOK_URL"></script>
 */

(function() {
  'use strict';
  
  // Get configuration from script tag attributes
  const script = document.currentScript || 
    document.querySelector('script[data-api-key][data-webhook-url]');
  
  if (!script) {
    console.warn('LeadFlow: Script tag not found or missing attributes');
    return;
  }
  
  const API_KEY = script.getAttribute('data-api-key');
  const WEBHOOK_URL = script.getAttribute('data-webhook-url');
  
  if (!API_KEY || !WEBHOOK_URL) {
    console.warn('LeadFlow: Missing API key or webhook URL');
    return;
  }
  
  // Common field name variations
  const FIELD_MAPPINGS = {
    name: ['name', 'Name', 'full-name', 'fullname', 'full_name', 'contact-name', 'your-name', 'fname', 'first-name'],
    phone: ['phone', 'Phone', 'phone-number', 'phone_number', 'tel', 'telephone', 'mobile', 'cell'],
    email: ['email', 'Email', 'e-mail', 'email-address', 'email_address', 'mail']
  };
  
  // Extract field value from form data
  function getFieldValue(formData, fieldNames) {
    for (const name of fieldNames) {
      const value = formData.get(name);
      if (value && value.trim()) {
        return value.trim();
      }
    }
    return null;
  }
  
  // Send lead to LeadFlow
  async function sendToLeadFlow(name, phone, email, source = 'Website Form') {
    try {
      const payload = new URLSearchParams({
        name: name,
        phone: phone,
        email: email || '',
        source: source
      });
      
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'x-api-key': API_KEY,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: payload.toString()
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        console.error('LeadFlow: Failed to submit lead', error);
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('LeadFlow: Error submitting lead', error);
      return false;
    }
  }
  
  // Handle form submission
  function handleFormSubmit(e) {
    const form = e.target;
    
    // Skip if form doesn't have required fields
    if (form.tagName !== 'FORM') return;
    
    // Skip forms marked to be excluded from LeadFlow
    if (form.hasAttribute('data-leadflow-skip')) {
      return;
    }
    
    const formData = new FormData(form);
    
    // Try to extract name and phone (required fields)
    const name = getFieldValue(formData, FIELD_MAPPINGS.name);
    const phone = getFieldValue(formData, FIELD_MAPPINGS.phone);
    const email = getFieldValue(formData, FIELD_MAPPINGS.email);
    
    // Only process if we have name and phone
    if (name && phone) {
      // Don't prevent default - let form submit normally
      // Just send data to LeadFlow in background
      sendToLeadFlow(name, phone, email).catch(() => {
        // Silently fail - don't interrupt user experience
      });
    }
  }
  
  // Listen for form submissions
  document.addEventListener('submit', handleFormSubmit, true);
  
  // Also handle forms that might submit via AJAX (for SPA frameworks)
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      mutation.addedNodes.forEach(function(node) {
        if (node.nodeType === 1) { // Element node
          if (node.tagName === 'FORM') {
            node.addEventListener('submit', handleFormSubmit);
          }
          // Check for forms inside added nodes
          const forms = node.querySelectorAll && node.querySelectorAll('form');
          if (forms) {
            forms.forEach(function(form) {
              form.addEventListener('submit', handleFormSubmit);
            });
          }
        }
      });
    });
  });
  
  // Initialize observer when document.body is available
  function initializeObserver() {
    if (!document.body) {
      return false;
    }
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    console.log('LeadFlow: Integration loaded successfully');
    return true;
  }
  
  // Try to initialize immediately
  if (initializeObserver()) {
    // Successfully initialized - nothing more to do
  } else {
    // If document.body is not available yet, wait for DOM to be ready
    if (document.readyState === 'loading') {
      // DOM is still loading, wait for DOMContentLoaded
      document.addEventListener('DOMContentLoaded', initializeObserver, { once: true });
    } else {
      // DOM might be ready but body not created yet, try again on next tick
      setTimeout(function() {
        if (!initializeObserver()) {
          console.warn('LeadFlow: Could not initialize observer - document.body not available');
        }
      }, 0);
    }
  }
})();

