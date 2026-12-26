# Deleting an account on request (for someone who cannot sign in)

Most people delete their own account on `/account`: one button removes their active-mode data, every saved document
and their sign-in, and checks each part. This page is for the rest: someone who lost access to their Google account, or
a parent reporting an account made by a child under 13. The promise on `/privacy` is: email the contact address, and we
delete everything and reply within the number of days written there.

Who does it: someone with access to the Firebase project and to the Cloudflare account (`wrangler` signed in). About
10 minutes. Nothing here needs a password from the person asking.

## 1. Check it is their account (2 minutes)
- **Best:** the email came *from* the address on the account. Reply to it asking them to confirm ("Reply YES to delete
  the Relish account for this address"). A reply from that mailbox is the proof.
- **They can't use that address:** ask for something only the account holder would know and that you can see in the
  console without opening their data: roughly when they made the account, and whether they used active mode or crews.
  If it still isn't clear, say so kindly and stop; deleting someone else's account cannot be undone.
- **Under 13 report:** delete without waiting for a confirmation (the account should not exist), and reply to the sender.

## 2. Find the account (1 minute)
Firebase console > Security > Authentication (older console: Build > Authentication) > **Users** > search the email.
Copy the **User UID** (letters and digits). Every step below uses it. Not found: they have no account; tell them so.

## 3. Delete their saved progress (3 minutes)
Firebase console > Databases & Storage > Firestore (older: Build > Firestore Database) > **Data** >
`users` > the document named by the UID.
1. Open its `state` collection. Delete each document there (up to seven: `articles`, `plate`, `games`, `you`, `sim`,
   `settings`, `guide`): the document's menu > *Delete document*.
2. Back on `users/<UID>`: menu > *Delete document*.
3. **Check:** refresh. `users/<UID>` must be gone, and `users/<UID>/state` must show nothing.

## 4. Delete their active-mode data (2 minutes)
From the repository folder, print the exact commands for this UID:
```
node scripts/accounts/delete-request-sql.mjs <UID>
```
Run the first command it prints (deletes their rows; a crew they owned passes to another member, or goes if empty),
then the second: **every number must be 0**. The SQL is tested against the real schema in `npm run test:active`.

## 5. Delete the sign-in (1 minute)
Authentication > Users > the row's menu > *Delete account*. **Check:** search the email again: no result.

## 6. Reply (1 minute)
"Your Relish account and everything saved to it have been deleted: your saved progress, your active-mode data and your
sign-in. Anything still in your own browser stays until you clear it. If you sign in again later, a new, empty account
is created." Keep a one-line note of the date and that it was done, not their data.

## If a step fails
Do the steps in order; the sign-in goes last, because steps 3 and 4 need the UID it shows you. If step 4's check is not
all zeros, run the first command again, then the check. If a Firestore document will not delete, try again later in the
day before deleting the sign-in.
