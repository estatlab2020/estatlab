# estatlab

## Save registrations to Google Sheets

1. Replace `PASTE_YOUR_GOOGLE_SHEET_ID_HERE` in `google-apps-script/Code.gs` with your Sheet ID.
2. Open [script.google.com](https://script.google.com), create a project, and paste in `google-apps-script/Code.gs`.
3. Save the project.
4. In Apps Script, choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and access to **Anyone**, then deploy and authorize access to the Sheet.
5. Copy the Web App URL ending in `/exec` into a root `.env.local` file:

   ```text
   VITE_GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/your-deployment-id/exec
   ```

6. Restart the Vite server. New registrations will be appended to the `Registrations` tab (created automatically).

The Web App URL is public because it is used by the browser. The script validates submitted fields and writes only the registration details to the configured Sheet. Restrict Sheet access to trusted editors.
