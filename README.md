# 🎲 구슬 룰렛 (Marble Roulette)

물리 엔진 기반의 공정한 추첨 시스템입니다.

## 주요 기능

### 핵심 기능
- ✅ **물리 시뮬레이션**: planck.js (Box2D) 기반의 실시간 물리 엔진
- ✅ **가중치 시스템**: 참가자별 당첨 확률 조정 가능
- ✅ **점프 기능**: "N개 남을 때까지 건너뛰기" - 점수 기반으로 상위 N명 선정
- ✅ **OBS 오버레이**: `/overlay` 경로로 방송 오버레이 지원
- ✅ **투명 배경**: `?transparent=1` 쿼리 파라미터로 투명 배경 활성화
- ✅ **히스토리**: 최근 20개 결과 자동 저장
- ✅ **이미지 저장**: 결과를 PNG로 다운로드

### 성능 최적화
- 데스크톱: 최대 300개 구슬
- 모바일: 최대 150개 구슬

## 로컬 실행

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev

# 프로덕션 빌드
npm run build
```

## Vercel 배포

```bash
# Git 커밋
git add .
git commit -m "Deploy marble roulette"
git push

# Vercel 배포
npm install -g vercel
vercel
```

## 라이선스

MIT
