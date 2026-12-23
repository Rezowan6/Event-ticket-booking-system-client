import 'axios';

declare module 'axios' {
  interface InternalAxiosRequestConfig {
    _retry?: boolean;
    _sentTokenVersion?: number;
  }
}
