/**
 * AI LeadFlow Smart Form Integration
 * Embeds an AI-powered lead scoring form on any website
 */
(function() {
  'use strict';

  // Get workspace ID from script attribute
  const script = document.currentScript || document.querySelector('script[data-workspace-id]');
  const workspaceId = script?.getAttribute('data-workspace-id');

  if (!workspaceId) {
    console.error('AI LeadFlow: workspace-id is required');
    return;
  }

  // Get base URL from script src or use current origin
  const scriptSrc = script?.src || '';
  const lastSlashIndex = scriptSrc.lastIndexOf('/');
  const baseUrl = scriptSrc && lastSlashIndex !== -1 
    ? scriptSrc.substring(0, lastSlashIndex) 
    : window.location.origin;

  // Create form container if it doesn't exist
  const containerId = 'ai-lead-form-container';
  let container = document.getElementById(containerId);
  
  if (!container) {
    container = document.createElement('div');
    container.id = containerId;
    document.body.appendChild(container);
  }

  // Inject form styles
  const styleId = 'ai-lead-form-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      #${containerId} {
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        max-width: 600px;
        margin: 0 auto;
      }
      #${containerId} .ai-form {
        background: white;
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        padding: 24px;
        margin: 20px;
      }
      #${containerId} .ai-form.dark {
        background: #1f2937;
        color: #f9fafb;
      }
      #${containerId} .ai-form-title {
        font-size: 24px;
        font-weight: 700;
        margin-bottom: 8px;
        color: #111827;
      }
      #${containerId} .ai-form.dark .ai-form-title {
        color: #f9fafb;
      }
      #${containerId} .ai-form-subtitle {
        font-size: 14px;
        color: #6b7280;
        margin-bottom: 24px;
      }
      #${containerId} .ai-form.dark .ai-form-subtitle {
        color: #9ca3af;
      }
      #${containerId} .ai-form-group {
        margin-bottom: 20px;
      }
      #${containerId} .ai-form-label {
        display: block;
        font-size: 14px;
        font-weight: 600;
        margin-bottom: 8px;
        color: #374151;
      }
      #${containerId} .ai-form.dark .ai-form-label {
        color: #d1d5db;
      }
      #${containerId} .ai-form-required {
        color: #ef4444;
      }
      #${containerId} .ai-form-input,
      #${containerId} .ai-form-select,
      #${containerId} .ai-form-textarea {
        width: 100%;
        padding: 10px 12px;
        border: 1px solid #d1d5db;
        border-radius: 6px;
        font-size: 14px;
        background: white;
        color: #111827;
        box-sizing: border-box;
      }
      #${containerId} .ai-form.dark .ai-form-input,
      #${containerId} .ai-form.dark .ai-form-select,
      #${containerId} .ai-form.dark .ai-form-textarea {
        background: #374151;
        border-color: #4b5563;
        color: #f9fafb;
      }
      #${containerId} .ai-form-input:focus,
      #${containerId} .ai-form-select:focus,
      #${containerId} .ai-form-textarea:focus {
        outline: none;
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }
      #${containerId} .ai-form-textarea {
        min-height: 100px;
        resize: vertical;
      }
      #${containerId} .ai-form-error {
        color: #ef4444;
        font-size: 12px;
        margin-top: 4px;
      }
      #${containerId} .ai-form-button {
        width: 100%;
        padding: 12px 24px;
        background: #2563eb;
        color: white;
        border: none;
        border-radius: 6px;
        font-size: 16px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.2s;
      }
      #${containerId} .ai-form-button:hover {
        background: #1d4ed8;
      }
      #${containerId} .ai-form-button:disabled {
        background: #9ca3af;
        cursor: not-allowed;
      }
      #${containerId} .ai-form-success {
        text-align: center;
        padding: 40px 20px;
        color: #059669;
      }
      #${containerId} .ai-form-success-icon {
        font-size: 48px;
        margin-bottom: 16px;
      }
      #${containerId} .ai-form-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px 8px;
        background: #f3f4f6;
        border-radius: 4px;
        font-size: 11px;
        color: #6b7280;
        margin-bottom: 16px;
      }
      #${containerId} .ai-form.dark .ai-form-badge {
        background: #374151;
        color: #9ca3af;
      }
    `;
    document.head.appendChild(style);
  }

  // Render form
  function renderForm() {
    container.innerHTML = `
      <div class="ai-form">
        <div class="ai-form-badge">
          <span>✨</span>
          <span>Powered by AI LeadFlow</span>
        </div>
        <h2 class="ai-form-title">Get Started Today</h2>
        <p class="ai-form-subtitle">Tell us about your needs and we'll match you with the perfect solution</p>
        <form id="ai-lead-form" class="ai-form-form">
          <div class="ai-form-group">
            <label class="ai-form-label">
              Name <span class="ai-form-required">*</span>
            </label>
            <input type="text" name="name" class="ai-form-input" required />
            <div class="ai-form-error" id="error-name"></div>
          </div>
          
          <div class="ai-form-group">
            <label class="ai-form-label">
              Phone <span class="ai-form-required">*</span>
            </label>
            <input type="tel" name="phone" class="ai-form-input" placeholder="+91 9876543210" required />
            <div class="ai-form-error" id="error-phone"></div>
          </div>
          
          <div class="ai-form-group">
            <label class="ai-form-label">
              Email <span class="ai-form-required">*</span>
            </label>
            <input type="email" name="email" class="ai-form-input" required />
            <div class="ai-form-error" id="error-email"></div>
          </div>
          
          <div class="ai-form-group">
            <label class="ai-form-label">
              Service Interested <span class="ai-form-required">*</span>
            </label>
            <select name="serviceInterested" class="ai-form-select" required>
              <option value="">Select a service</option>
              <option value="Clinic Booking">Clinic Booking</option>
              <option value="Salon Appt">Salon Appt</option>
              <option value="Coaching">Coaching</option>
              <option value="Real Estate">Real Estate</option>
              <option value="Custom">Custom</option>
            </select>
            <div class="ai-form-error" id="error-serviceInterested"></div>
          </div>
          
          <div class="ai-form-group">
            <label class="ai-form-label">
              Budget Range <span class="ai-form-required">*</span>
            </label>
            <select name="budgetRange" class="ai-form-select" required>
              <option value="">Select your budget range</option>
              <option value="<₹5k">Less than ₹5,000</option>
              <option value="₹5-20k">₹5,000 - ₹20,000</option>
              <option value="₹20-50k">₹20,000 - ₹50,000</option>
              <option value="₹50k+">₹50,000+</option>
              <option value="Don't Know">Don't Know</option>
            </select>
            <div class="ai-form-error" id="error-budgetRange"></div>
          </div>
          
          <div class="ai-form-group">
            <label class="ai-form-label">
              Timeline <span class="ai-form-required">*</span>
            </label>
            <select name="timeline" class="ai-form-select" required>
              <option value="">When do you need this?</option>
              <option value="Today">Today</option>
              <option value="This Week">This Week</option>
              <option value="This Month">This Month</option>
              <option value="3+ Months">3+ Months</option>
            </select>
            <div class="ai-form-error" id="error-timeline"></div>
          </div>
          
          <div class="ai-form-group">
            <label class="ai-form-label">
              Decision Maker <span class="ai-form-required">*</span>
            </label>
            <select name="decisionMaker" class="ai-form-select" required>
              <option value="">Who makes the decision?</option>
              <option value="Yes">Yes, I'm the decision maker</option>
              <option value="No">No, someone else decides</option>
              <option value="Myself + Spouse">Myself + Spouse</option>
            </select>
            <div class="ai-form-error" id="error-decisionMaker"></div>
          </div>
          
          <div class="ai-form-group" id="payment-method-group" style="display: none;">
            <label class="ai-form-label">Preferred Payment Method</label>
            <input type="text" name="preferredPaymentMethod" class="ai-form-input" placeholder="UPI, Credit Card, etc." />
          </div>
          
          <div class="ai-form-group">
            <label class="ai-form-label">
              Tell us more about your needs <span class="ai-form-required">*</span>
            </label>
            <textarea name="freeText" class="ai-form-textarea" required minlength="10" maxlength="500"></textarea>
            <div class="ai-form-error" id="error-freeText"></div>
            <div style="text-align: right; font-size: 12px; color: #6b7280; margin-top: 4px;">
              <span id="char-count">0</span>/500
            </div>
          </div>
          
          <button type="submit" class="ai-form-button" id="submit-btn">
            Submit & Get Matched
          </button>
        </form>
      </div>
    `;

    const form = document.getElementById('ai-lead-form');
    const budgetSelect = form?.querySelector('[name="budgetRange"]');
    const paymentGroup = document.getElementById('payment-method-group');
    const freeText = form?.querySelector('[name="freeText"]');
    const charCount = document.getElementById('char-count');

    // Show payment method for high budget
    budgetSelect?.addEventListener('change', (e) => {
      const value = e.target.value;
      if (paymentGroup) {
        paymentGroup.style.display = (value === '₹20-50k' || value === '₹50k+') ? 'block' : 'none';
      }
    });

    // Character counter
    freeText?.addEventListener('input', (e) => {
      const length = e.target.value.length;
      if (charCount) {
        charCount.textContent = String(length);
      }
    });

    // Form submission
    form?.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const submitBtn = document.getElementById('submit-btn');
      const formData = new FormData(form);
      
      // Clear errors
      document.querySelectorAll('.ai-form-error').forEach(el => {
        el.textContent = '';
      });

      // Disable submit button
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      try {
        // Build data object from form data
        const data = {};
        formData.forEach((value, key) => {
          data[key] = value;
        });

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
        
        const response = await fetch(`${baseUrl}/api/ai-lead-form/${workspaceId}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('Invalid response from server');
        }
        
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || 'Failed to submit form');
        }

        // Show success message
        container.innerHTML = `
          <div class="ai-form">
            <div class="ai-form-success">
              <div class="ai-form-success-icon">✅</div>
              <h2 style="font-size: 20px; font-weight: 600; margin-bottom: 8px;">Thank You!</h2>
              <p style="font-size: 14px; color: #6b7280;">We've received your information and will get back to you shortly.</p>
            </div>
          </div>
        `;
      } catch (error) {
        console.error('Form submission error:', error);
        const errorMsg = error instanceof Error ? error.message : 'Failed to submit form. Please try again.';
        
        // Show error
        const errorDiv = document.createElement('div');
        errorDiv.className = 'ai-form-error';
        errorDiv.style.cssText = 'background: #fee2e2; border: 1px solid #fca5a5; padding: 12px; border-radius: 6px; margin-top: 16px; color: #dc2626;';
        errorDiv.textContent = errorMsg;
        form?.appendChild(errorDiv);

        // Re-enable submit button
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit & Get Matched';
        }
      }
    });
  }

  // Initialize form
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderForm);
  } else {
    renderForm();
  }
})();

