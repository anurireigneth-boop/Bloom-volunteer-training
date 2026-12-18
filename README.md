# Nneka volunteer training

A web page where people who want to volunteer with Nneka can **read the volunteer guide** or **take the quiz**.

- 30 questions, pass mark **24**, **2 attempts** per person (counted by email *and* phone number)
- Full name, phone number and email are required on every attempt
- The quiz is marked on Google's side, so the answers are not visible in the page
- Every submission is saved to a Google Sheet and **emailed to the organiser** (anurireigneth@gmail.com)

## Files

| File | What it is |
|---|---|
| `index.html` | The whole web page: home, guide and quiz |
| `apps-script/Code.gs` | The Google Apps Script that marks the quiz, saves results and sends the email |

## How results reach you

**It works straight away.** When someone finishes the quiz, the page marks it and emails the result to **anurireigneth@gmail.com** through FormSubmit (formsubmit.co), a free service.

- **The very first time**, FormSubmit sends you a *"Confirm your email"* message. Click the button in it once; after that every result arrives automatically (the first volunteer's result is sent once you confirm).
- In this simple mode the 2-attempt limit is remembered on the volunteer's own phone or computer, and the answer key is inside the page.

For a stricter setup (attempts checked on the server, answers hidden, every result also saved in a Google Sheet), follow the optional steps below.

## Optional: stricter setup with Google Apps Script (about 10 minutes, once)

1. **Make the Sheet.** Go to sheets.google.com while signed in as anurireigneth@gmail.com and create a blank sheet named `Nneka volunteer results`.
2. **Add the script.** In the Sheet, open **Extensions › Apps Script**. Delete what's there, paste everything from `apps-script/Code.gs`, and press **Save**.
3. **Deploy it.** Click **Deploy › New deployment**, choose type **Web app**, set
   - *Execute as:* **Me**
   - *Who has access:* **Anyone**

   then click **Deploy** and allow the permissions Google asks for (it needs to edit your Sheet and send email as you).
4. **Copy the Web app URL** (it ends in `/exec`).
5. **Connect the page.** In `index.html`, find `const ENDPOINT = '';` and paste the URL between the quotes, then save and push to GitHub. (You can then delete the `KEY` line from `index.html` so the answers are no longer in the page.)

Each time someone submits, you get an email like *"Nneka volunteer quiz: Ada Okafor PASSED (27/30)"*, and a new row appears in the **Attempts** tab.

## Deploy on Vercel

Import this repo on vercel.com, leave Framework Preset on **Other**, and deploy. No build step.

## Changing the quiz

The questions are in `index.html` (the `Q` list). The correct answers are in `apps-script/Code.gs` (`ANSWERS`), in the same order. If you change a question, update both, then in Apps Script use **Deploy › Manage deployments › Edit › New version**.
