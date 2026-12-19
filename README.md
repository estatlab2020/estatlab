# estatlab

## Save registrations to Google Sheets

1. The Apps Script is configured to write to the EstatLab Google Sheet. Ensure the account deploying the script has edit access to it.
2. Open [script.google.com](https://script.google.com), create a project, and paste in `google-apps-script/Code.gs`.
3. Save the project.
4. In Apps Script, choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and access to **Anyone**, then deploy and authorize access to the Sheet.
5. The deployed Apps Script URL is configured in `src/App.jsx`, so production builds can submit registrations without a local `.env.local` file. New registrations will be appended to the `Registrations` tab (created automatically).

The Web App URL is public because it is used by the browser; it does not grant direct access to the Sheet. The script validates submitted fields and writes registration details to the configured Sheet. Restrict Sheet access to trusted editors.
