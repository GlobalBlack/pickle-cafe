# pickle-cafe

피클 카페 — 박종성 님의 하루 대시보드 (모바일용 단일 페이지).

https://globalblack.github.io/pickle-cafe/

## 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 화면(디자인·달력·탭). 데이터를 직접 담지 않고 `data.json`을 읽어 그립니다. |
| `data.json` | 화면에 뿌릴 데이터(브리핑·할 일·블로그·일정·날짜별 '오늘 한 일'·메모). |
| `room.jpg` | 상단 히어로 이미지. |
| `sticker-done.png` | 스쿼트 완료 스티커(불끈 피클). |
| `sticker-miss.png` | 스쿼트 미완료 스티커(흐린 피클 외곽선, 투명 배경). |

- 달력에서 날짜를 누르면 그날의 '오늘 한 일' 기록이 아래에 열립니다. 기록이 있는 날은 점으로 표시됩니다(빨강=게시 완료, 주황=전달·확인 전, 회색=미작성).
- 할 일 체크 상태는 브라우저(localStorage)에 저장됩니다.
- 다가오는 일정의 D-day는 오늘 날짜를 기준으로 화면에서 계산합니다.
- `💪 스쿼트` 탭(또는 전체 보기)의 '스쿼트 100회 챌린지'에서 오늘 버튼이나 날짜 칸을 누르면 그날 스티커가 붙습니다. 상태는 `localStorage`의 `pickleCafeSquatDays`(날짜 문자열 배열)에 저장되고, `data.json`의 `squats` 배열이 있으면 초기값으로 함께 읽습니다.

## 데이터 갱신

매일 아침 `data.json`만 새로 만들면 화면이 그대로 따라옵니다(HTML 수정 불필요).

```json
{
  "updated": "2026-12-01 07:57",
  "briefing": { "date": "2026-12-01", "weather": "...", "summary": "...", "time": "..." },
  "routines": [{ "title": "...", "sub": "...", "tag": "매일 07:53" }],
  "todos":    [{ "id": "t1", "text": "...", "status": "대기", "note": "..." }],
  "blog":     [{ "media": "티스토리 (About Pickle)", "posts": "90", "views": "7730", "subs": "26", "note": "..." }],
  "events":   [{ "start": "2026-12-04", "end": "2026-12-04", "time": "10:00", "title": "안과 진료", "kind": "진료", "note": "..." }],
  "diary":    [{ "date": "2026-11-30", "weekday": "월", "title": "[오늘 한 일] ...", "body": "...", "status": "전달 완료", "statusDetail": "5번 홈트 추가본", "written": true }],
  "notes":    [{ "title": "...", "sub": "...", "tag": "완료" }],
  "squats":   ["2026-12-01", "2026-12-02"]
}
```

- `squats`는 선택 항목입니다(없어도 동작). 스쿼트 완료 날짜 배열이며 화면의 localStorage 기록과 합쳐집니다.

- `diary[].body`는 빈 줄로 문단을 나누고, `1. 제목` 줄은 소제목, `- ` 줄은 목록으로 보여 줍니다.
- `status`는 `게시 완료` / `전달 완료` / `미작성` 계열로 색이 정해집니다.
- `written: false`이거나 `status`가 `미작성`이면 그날은 "기록 없음"으로 표시됩니다.

## SNS 일정·성과 현황판 (`sns_board`)

'블로그 · SNS' 카드 안의 **`[📊 SNS 일정 · 성과 펼치기]`** 토글을 누르면 열리는 패널입니다(기본은 접힘). 모든 내용은 `data.json`의 `sns_board`에서 오고, `index.html`에 문구를 직접 넣지 않습니다.

```json
"sns_board": {
  "updated": "2026-12-06 08:40",
  "roles":  [{ "icon": "📸", "name": "인스타", "tag": "공통 팀장", "desc": "주 1~2회 · 대표작은 3사 동시" }],
  "trend":  {
    "labels": ["12/02", "12/03", "12/04", "12/05"],
    "threads": [1362, 1518, 2155, 2373],
    "tistory": [115, 23, 1371, 411],
    "facts":  ["스레드 반응(30일) 28 → 29 → 40 → 47"],
    "note":   "12-05 티스토리는 14:17 집계값이에요.",
    "markers": [{ "label": "12/03", "series": "threads|tistory", "platform": "스레드",
                  "title": "글 제목", "meta": "조회 512 · 방문 17", "url": "https://..." }]
  },
  "today":    { "label": "오늘", "date": "12/06", "weekday": "일", "badge": "",
                "items": [{ "time": "07:37", "state": "done|plan", "text": "..." }] },
  "tomorrow": { "label": "내일", "date": "12/07", "weekday": "월", "badge": "", "items": [] },
  "later":    [{ "date": "12/08 (화)", "time": "21:00", "text": "..." }],
  "picks":    [{ "icon": "✍️", "bg": "var(--lav-bg)", "fg": "var(--lav-tx)",
                 "title": "...", "sub": "인기글 2위 · 누적 조회 11,275", "url": "https://..." }],
  "tiers":    [{ "tier": "S", "label": "대박 반응", "theme": "s",
                 "items": [{ "platform": "티스토리", "icon": "✍️", "bg": "var(--lav-bg)", "fg": "var(--lav-tx)",
                             "date": "12/04", "title": "대만 여행기 2편", "sub": "인기글 2위 · 일 최고 조회 1,371", "url": "https://..." }] }]
}
```

- 그래프: 펼칠 때 SVG `stroke-dashoffset`으로 선이 그려지고, 게시일 마커는 누르거나 hover하면 그날 글 제목·지표·링크가 패널의 상세 칸에 보입니다.
- 효과음: 펼칠 때 Web Audio로 '띠링~'을 만듭니다(외부 mp3 없음). 패널 상단 `🔊/🔇` 버튼 상태는 `localStorage`의 `pickleCafeSnsMute`에 저장됩니다.
- `markers[].label`은 `trend.labels`의 값과 같아야 점이 찍힙니다. `series`는 `threads` 또는 `tistory`.
- `today.date`가 그날 날짜와 다르면 패널 아래에 "다시 정리가 필요해요" 안내가 자동으로 붙습니다.
- **랭킹 티어표(`tiers`)**: 패널 맨 아래 '🏆 반응 좋은 글 · 랭킹 티어표'는 왼쪽에 색 배지(`S` 빨강·골드 / `A` 주황·앰버 / `B` 하늘·라벤더)와 티어 이름(`label`), 오른쪽에 그 티어의 글 카드가 놓이는 클래식 티어표입니다. 카드를 누르면 원문이 새 탭으로 열리고, 짧은 '톡' 소리와 눌림 애니메이션이 붙습니다(무음 버튼을 따릅니다). `theme`은 `s`/`a`/`b` 중 하나이고, `items[]`는 `picks`와 같은 모양에 `platform`·`date`가 더해집니다. `tiers`가 없으면 예전 `picks` 목록으로 대신 그립니다.
- `sns_board`는 시트에 없는 손관리 영역이라 매일 아침 동기화(`sync_data.py`)에서 지우지 않고 그대로 넘깁니다(`tiers` 포함). 오늘·내일 일정과 지표는 스레드·티스토리 점검 때(매일 14:30 무렵)와 페이스북 저녁 루틴에서 갱신합니다.

