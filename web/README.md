# Landing page

Static Next.js site that presents the agent project. Content lives in `src/content/site.ts`.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # content validation
npm run build
```

## Deploy on Vercel

1. Go to vercel.com, sign in with GitHub, click **Add New > Project**, import `ashree2118/ai`.
2. Set **Root Directory** to `web`. Framework preset: Next.js. No environment variables needed.
3. Deploy. Add the resulting URL to the repo's About box and your resume.

The page makes no API calls and holds no secrets.
