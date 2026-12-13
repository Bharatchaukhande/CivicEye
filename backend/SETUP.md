# CivicEye setup (Windows PowerShell)
Stop the backend and back up your PostgreSQL database before resetting. Run once:

```powershell
& 'C:\Program Files\PostgreSQL\18\bin\pg_dump.exe' -h localhost -U postgres -d civiceye_db -F c -f civiceye_backup.dump
& 'C:\Program Files\PostgreSQL\18\bin\psql.exe' -h localhost -U postgres -d civiceye_db -v ON_ERROR_STOP=1 -f reset-demo.sql
```
The reset preserves location/category tables and does not reset ID sequences. It does not delete physical local image files. Never run it on a production database.

From backend folder, set credentials locally (replace placeholders):
```powershell
$env:DB_PASSWORD = 'YOUR_DB_PASSWORD'
$key = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($key)
$env:JWT_SECRET = [Convert]::ToBase64String($key)
$env:CLOUDINARY_CLOUD_NAME = 'YOUR_CLOUD_NAME'
$env:CLOUDINARY_API_KEY = 'YOUR_CLOUDINARY_KEY'
$env:CLOUDINARY_API_SECRET = 'YOUR_CLOUDINARY_SECRET'
$env:GEMINI_API_KEY = 'YOUR_GEMINI_KEY'
$env:GEMINI_MODEL = 'gemini-2.5-flash'
$env:ADMIN_PASSWORD = 'YOUR_UNIQUE_ADMIN_PASSWORD'
$env:DEMO_REP_PASSWORD = 'YOUR_UNIQUE_REP_PASSWORD'
mvn spring-boot:run
```
Use distinct strong passwords (at least 12 characters, max 72 UTF-8 bytes). Existing accounts are not overwritten. Model is configurable; select a supported image-capable model from your AI Studio account if default is unavailable. Keep all secrets out of Git. New JWT secret invalidates old sessions. Sign out/clear local storage before logging in. Admin: admin@civiceye.com; representative: rep@civiceye.com. Nagpur Mahal and Sadar must exist before startup. Citizen signup and approval unchanged.

Frontend: `npm install` then `npm run dev`. Test admin login, representative login, citizen signup and approval, image upload, AI analysis, complaint submission, resolution evidence and profile pictures. AI is optional and sends the first selected image to Google only when requested. Cloudinary is required for new uploads. Old local URLs remain supported. Cloud URL validation checks account and path format, not asset ownership or existence. No live provider or database tests were performed in the editing environment.

## Free maps and India location search
After the existing database schema exists, run `seed-india-states.sql` with psql (same command as reset, changing filename). This inserts the 36 states/UTs, not a full LGD district/locality dataset. Existing Nagpur/Pune records are preserved. Set `$env:GEOCODER_CONTACT = 'YOUR_CONTACT_EMAIL'` before starting backend; this identifies your demo to the public Nominatim service. Optional `GEOCODER_URL` overrides the search endpoint. Search is explicit, India-only, cached in memory, limited to one upstream request per 1.1 seconds per backend instance; selected search results create administrative records on demand. Public signup requires selection without authentication. Only cached provider results can be registered. Administrative naming/coverage varies and is not an authoritative LGD registry. Public service is for modest demo traffic, no autocomplete/bulk use; see https://operations.osmfoundation.org/policies/nominatim/ and https://operations.osmfoundation.org/policies/tiles/. Map tiles require internet and attribution. For production use a suitable hosted or self-hosted provider and verified administrative boundaries. GPS requires permission and localhost or HTTPS. Map pin is independent of selected administrative area; users must ensure they match. Map displays public complaint coordinates only. No live geocoder or database test performed.
