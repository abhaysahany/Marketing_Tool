---
description: Mandatory form input and select placeholder standards for all Marketing Tool forms
---

# Form & Input Placeholder Standards

1. **Every `<input>` and `<textarea>`** created in this project MUST include a clear, descriptive `placeholder` attribute (e.g., `placeholder="e.g. LinkedIn Founder Outreach"`).
2. **Every `<select>` dropdown** MUST include a placeholder option as its first item:
   ```jsx
   <option value="" disabled>
     Select ...
   </option>
   ```
   When creating a new record, default the select state to `""` (or ensure the placeholder option is present) so users always see a clear prompt.
3. Keep input border radius (`var(--radius-input)` = `5px`), height (`40px`), and focus ring (`var(--primary)`) consistent across all forms.
