# Phase 5 — Google Login Setup (বাংলা)

## Client implementation

- Root provider-এ GoogleOAuthProvider কেবল তখনই mount হয় যখন NEXT_PUBLIC_GOOGLE_CLIENT_ID সেট করা থাকে।
- Login page-এ Google Identity Services button দেখানো হয়।
- Google থেকে পাওয়া credential-কে backend-এর POST /auth/google endpoint-এ { idToken } হিসেবে পাঠানো হয়।
- Backend ID token verify করে access token ও HttpOnly refresh cookie issue করে।
- Client এরপর একই /auth/me flow ব্যবহার করে authoritative user/role নেয়।
- Google login এবং email/password login একই Zustand memory-only auth store ও safe returnTo redirect ব্যবহার করে।
- Google token client-side decode/verify করা হয় না; role বা email client-side credential থেকে নির্ধারণ করা হয় না।

## Environment

.env.example থেকে .env.local তৈরি করে নিচের মানগুলো দিন:

- NEXT_PUBLIC_API_BASE_URL: backend API base URL, /api/v1 সহ।
- NEXT_PUBLIC_APP_URL: browser-এ খোলা client origin।
- NEXT_PUBLIC_GOOGLE_CLIENT_ID: Google Cloud Console-এর OAuth 2.0 Web application client ID।
- NEXT_PUBLIC_SUPPORT_EMAIL: optional support email।

Server environment-এ GOOGLE_CLIENT_ID-এ একই Web client ID দিতে হবে। Client ID public configuration; Google client secret কখনো NEXT_PUBLIC_* variable-এ রাখবেন না।

## Google Cloud Console

1. Google Cloud project-এ Google Identity / OAuth consent configuration সম্পন্ন করুন।
2. OAuth Client ID type হিসেবে Web application নির্বাচন করুন।
3. Authorized JavaScript origins-এ local এবং production frontend origin যোগ করুন (যেমন http://localhost:3000 এবং আপনার deployed client origin)।
4. Client ID-টি client NEXT_PUBLIC_GOOGLE_CLIENT_ID এবং server GOOGLE_CLIENT_ID—দুই জায়গায় একই রাখুন।
5. Consent screen-এর publishing/test-user settings অনুযায়ী test account authorize করুন।

এই integration Google popup/credential flow ব্যবহার করে; আলাদা OAuth redirect callback route প্রয়োজন হয় না।

## Backend contract and security

- Endpoint: POST /api/v1/auth/google
- Request: { "idToken": "<Google ID token>" }
- Success response: normal auth envelope-এর data.accessToken; refresh token HttpOnly cookie-তে।
- Backend GOOGLE_CLIENT_ID audience দিয়ে signature, expiry, issuer এবং verified email পরীক্ষা করে।
- Backend account linking, blocked-account check এবং refresh-token session creation সম্পন্ন করে।
- Backend-এর CORS allowed origin এবং CSRF Origin validation-এ deployed frontend origin allow থাকতে হবে।
- Browser request-এ withCredentials চালু থাকতে হবে; বিদ্যমান Axios client সেটি করে।

## Local verification checklist

1. .env.local-এ API URL ও Google Client ID দিন, তারপর dev server restart করুন।
2. Google Cloud Console-এ ব্যবহৃত origin হুবহু authorized JavaScript origins-এ আছে কি না দেখুন।
3. Backend GOOGLE_CLIENT_ID একই client ID কি না নিশ্চিত করুন।
4. Login page থেকে Google sign-in করে Network tab-এ /auth/google request দেখুন।
5. Successful response-এর পরে /auth/me user ফেরত দেয় কি না এবং refresh cookie browser-এ সেট হয় কি না যাচাই করুন।
6. Invalid token / wrong audience-এ backend error toast দেখায় কি না পরীক্ষা করুন।
7. Popup বন্ধ করলে cancellation feedback আসে কি না পরীক্ষা করুন।
8. Browser refresh-এর পরে Phase 4 session bootstrap cookie দিয়ে session restore করে কি না পরীক্ষা করুন।

Google OAuth popup-এ browser policy এবং production domain configuration-এর ওপর নির্ভর করে আলাদা browser smoke test প্রয়োজন।
