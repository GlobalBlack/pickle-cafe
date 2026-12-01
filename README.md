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
