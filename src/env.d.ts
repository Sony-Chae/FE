/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 백엔드 주소. 없으면 http://localhost:8080 */
  readonly VITE_API_BASE?: string
  /** 카카오 REST API 키 (인가 페이지 주소에 들어가는 공개 값. Client Secret은 절대 넣지 않는다) */
  readonly VITE_KAKAO_CLIENT_ID?: string
  /** 카카오 로그인 콜백 주소. 없으면 http://localhost:5173/oauth/kakao */
  readonly VITE_KAKAO_REDIRECT_URI?: string
}
