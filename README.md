# 거리 측정 (apimap)

출발지와 도착지를 입력하면 총거리를 계산하고 지도에 경로를 보여 주는 웹앱입니다.

## 기능
- OpenStreetMap Nominatim API로 출발지/도착지 장소 조회 (목록에서 실제 장소 선택)
- OSRM 공개 서버로 자동차 도로 기준 총거리 계산 (실패 시 직선거리)
- Leaflet 지도에 경로 표시, "지도에서 보기" 링크로 openstreetmap.org 길찾기 열기

## 구조
- `index.html` – 마크업
- `styles.css` – 스타일
- `app.js` – 로직

정적 사이트이며 서버, Redis, 환경변수, API 키가 필요 없습니다.

## 로컬 실행
```
npx serve .
```

## Vercel 배포
GitHub 저장소를 Vercel에서 import하고 Framework Preset을 "Other"로 둔 채 배포합니다. 빌드 설정은 필요 없습니다.

## 참고
Nominatim/OSRM 공개 서버는 이용 정책과 호출 제한이 있어 대량 트래픽 서비스에는 적합하지 않습니다.
지도 데이터 © OpenStreetMap contributors.
