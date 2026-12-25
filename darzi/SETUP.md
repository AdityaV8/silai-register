# Silai Register: setup

## A. Put it online (one device, no database)
1. Unzip the file.
2. In the Cloudflare dashboard open Workers & Pages, create a Pages project with **drag and drop** (Direct Upload), and drop the `darzi` folder.
3. Open the web address it gives you on her phone in Chrome.
4. In the app: ⚙️ > **फ़ोन में ऐप लगाएँ** (or Chrome ⋮ > Add to Home screen).

In this mode the data stays on that phone only. A laptop would have its own separate data, and clearing Chrome's site data erases it. Take a backup from ⚙️ now and then.

## B. Share data between phone and laptop (Supabase, free plan)
1. Create a project at supabase.com.
2. SQL Editor > paste all of `supabase.sql` > Run.
3. Authentication > Users > Add user (her email and a password, marked as confirmed).
4. In the Authentication sign-in settings, turn **off** new user sign-ups.
5. Copy the Project URL and the **publishable** key (Settings > API Keys).
6. Put both into `config.js`, upload the folder again, and log in once on each device.

Never put the secret key in `config.js`.

If you already entered orders in mode A: download a backup first, then restore it after logging in.

## Good to know
- Delivered orders (voice and photo too) are deleted 10 days after delivery, the next time the app is opened. Customer name, number and measurements stay until deleted by hand.
- A free Supabase project pauses after about a week without use. Restart it from the Supabase dashboard.
- Saving needs internet in mode B. If a save fails, the form stays open; press save again.
- After changing any file, upload the whole folder again.

## Screen words
| Hindi | English |
|---|---|
| काम | Work list |
| नया ऑर्डर | New order |
| ग्राहक | Customers |
| कटाई बाकी / सिलाई / तैयार / दे दिया | To cut / Stitching / Ready / Delivered |
| सेव करें | Save |
| बदलें | Edit |
| मिटाएँ | Delete |

The ⚙️ screen can switch the whole app to English.
