# SparkBeta Videos

Landing site and admin panel for videos.sparkbetatech.com.

- Site: home, gallery, video watch pages (`/work/...`), blog.
- Admin (`/admin`): page sections (reorder, hide, edit text), portfolio (video links), blog editor with SEO checks, leads inbox, settings.
- Stack: Next.js 15, Tailwind 4, MongoDB Atlas. Videos are YouTube, Vimeo or Google Drive links played in the site's own player; uploaded images are saved on the server (UPLOAD_DIR). Lead alerts by email (Resend), WhatsApp (CallMeBot) and Google Sheets.

## Run it

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the values.
3. Make the admin password line: `npm run hash-password -- "a-long-password"` and paste the output into `.env`.
4. `npm run build && npm start`

The first visit to `/admin` fills an empty database with the starter sections, sample videos and posts. Replace the sample videos and their numbers before launch.
