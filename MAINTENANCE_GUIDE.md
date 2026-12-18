# 연구 아카이브 & AI 연구 코디네이터 운영·유지관리 가이드

이 문서는 수업 이후에도 연구실 웹사이트를 안전하게 운영하고 기능을 확장하기 위한 실무 안내서입니다.

---

## 1. 사용자별 접근 권한 관리 (미공개 연구자료 보호)
- **총괄 관리자 (`admin`)**: `src/config/admin.js`의 `ADMIN_EMAIL` 계정(`psyida78@gmail.com`). 모든 공개/미공개 연구자료, 미팅 기록, AI 분석, 사용자 권한 관리를 수행합니다.
- **공동연구자 (`researcher`)**: 사이트의 `권한·보안·운영` 탭에서 관리자가 이메일을 등록해 부여합니다. 미공개 연구자료 열람·작성, 미팅 기록, AI 분석 및 후속 업무 관리를 사용할 수 있습니다.
- **일반 방문자 (`viewer` / 비로그인)**: `visibility: "public"`으로 지정된 연구 자료만 열람할 수 있습니다.
- **실제 보안**: 화면 숨김뿐 아니라 Firestore 보안 규칙(`allow read: if resource.data.visibility != "private" || isResearchMember();`)이 데이터베이스 수준에서 미공개 자료 유출을 차단합니다.
- **연구원 졸업·이동 시**: `권한·보안·운영` 탭에서 해당 이메일의 휴지통(삭제) 아이콘을 클릭하면 즉시 접근 권한이 회수됩니다.

---

## 2. API 키 보안 관리 원칙
1. **Gemini API 키(`GEMINI_API_KEY`)는 절대 `src/` 폴더 코드에 적지 마세요.**
   - 브라우저용 React 코드는 누구나 소스 보기로 열람할 수 있습니다.
   - 본 프로젝트는 Vercel 서버리스 함수(`api/analyze.js`)가 서버 환경변수 `process.env.GEMINI_API_KEY`를 읽어 Gemini를 대신 호출하도록 설계되어 있습니다.
2. **이중 인증 보호**:
   - `api/analyze.js`는 요청 헤더의 Firebase 로그인 토큰을 검증하고, 해당 계정이 관리자 또는 등록된 공동연구자인지 확인한 뒤에만 Gemini API를 호출합니다.
3. **키 유출 의심 시 대응 (1분 조치)**:
   - Google AI Studio(`https://aistudio.google.com/apikey`)에서 기존 키를 삭제하고 새 키 발급
   - Vercel 프로젝트 → `Settings` → `Environment Variables`에서 `GEMINI_API_KEY` 값 수정
   - Vercel `Deployments` 탭에서 최신 배포 우측 메뉴 → `Redeploy` 클릭

---

## 3. 교육 후 기능 추가 및 배포 사이클
새로운 화면이나 기능을 추가할 때는 항상 아래 순서를 따르세요.
1. 로컬 작업 폴더(`c:\Users\user\Desktop\1218`)에서 코드를 수정하거나 AI 도우미에게 요청합니다.
2. 터미널에서 `npm run build`를 실행해 빌드 오류가 0건인지 확인합니다.
3. GitHub에 변경 사항을 올립니다:
   ```powershell
   git add .
   git commit -m "기능 설명 메시지"
   git push origin main
   ```
4. 약 30초~1분 뒤 Vercel이 자동으로 새 버전을 빌드·배포합니다.

---

## 4. 무료 요금제(Spark / Vercel Hobby) 유지 점검
- **Firebase Spark(무료)**: 하루 읽기 5만 건 / 쓰기 2만 건 이내 무료. 원문 PDF 파일은 직접 올리지 않고 Google Drive 링크로만 연결하면 무료 한도를 훨씬 넘지 않습니다.
- **Gemini API 무료 티어**: Google AI Studio에서 사용량과 한도를 월 1회 확인하세요.
- **데이터 이중 백업**: 중요한 논문 원본과 회의록은 Google Drive 연구실 공유 폴더에도 함께 보관하는 것을 권장합니다.
